//! Local SQLite **read cache**.
//!
//! Architecture rule (master brief §15): Notion is the canonical source of
//! truth; this file is a cache and nothing more. It therefore holds:
//!
//! * no pending mutations,
//! * no write queue,
//! * no conflict resolution,
//! * no secrets — only normalised domain rows.
//!
//! The database lives in Tauri's app-data directory, never inside the repo, so
//! `git` never sees it and a rebuild cannot wipe it.
//!
//! Every read path is **total**: a missing file, an unreadable directory, a
//! corrupt database or a schema from the future all degrade to
//! `cache_available: false` rather than an error, because the app must stay
//! fully usable from Notion alone.

use rusqlite::{Connection, OptionalExtension};
use serde::{Deserialize, Serialize};
use std::{fs, path::PathBuf};
use tauri::{AppHandle, Manager};

/// Bumped when the schema changes. Stored in SQLite's own `user_version`, so a
/// future migration is a match arm rather than a table of its own.
const SCHEMA_VERSION: i64 = 1;

const DB_FILE: &str = "elfekky-os-cache.db";

/* ── Wire types ───────────────────────────────────────────────────────────
   These mirror `src/types/domain.ts` exactly, in camelCase, so the frontend
   receives the same domain models it already consumes. They are deliberately
   NOT a mirror of Notion's JSON. */

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CachedAction {
    pub id: String,
    pub title: String,
    pub area: String,
    pub status: String,
    pub priority: String,
    pub big3: bool,
    pub deep_work: bool,
    pub due: Option<String>,
    pub energy: Option<String>,
    pub project_name: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CachedProject {
    pub id: String,
    pub title: String,
    pub area: String,
    pub status: String,
    pub priority: String,
    pub next_action: String,
    pub waiting_for: String,
    pub cash_collected: Option<f64>,
    pub revenue_potential: Option<f64>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CachedSnapshot {
    pub actions: Vec<CachedAction>,
    pub projects: Vec<CachedProject>,
    /// ISO timestamp of the last successful Notion sync, if one is recorded.
    pub synced_at: Option<String>,
    /// False when there is nothing usable to show — first run, or a cache the
    /// app could not read.
    pub cache_available: bool,
    /// Set when the cache was unreadable, so the UI can say so instead of
    /// pretending the cache was simply empty.
    pub degraded_reason: Option<String>,
}

impl CachedSnapshot {
    fn unavailable(reason: Option<String>) -> Self {
        Self {
            actions: Vec::new(),
            projects: Vec::new(),
            synced_at: None,
            cache_available: false,
            degraded_reason: reason,
        }
    }
}

/* ── Connection + schema ─────────────────────────────────────────────────── */

fn db_path(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("no app-data directory available: {e}"))?;
    fs::create_dir_all(&dir)
        .map_err(|e| format!("could not create the app-data directory: {e}"))?;
    Ok(dir.join(DB_FILE))
}

/// Open the cache and bring the schema up to date.
///
/// `CREATE TABLE IF NOT EXISTS` plus `user_version` keeps this idempotent, so
/// calling it on every command is cheap and means the very first call after an
/// upgrade performs the migration.
fn open(app: &AppHandle) -> Result<Connection, String> {
    let path = db_path(app)?;

    match try_open(&path) {
        Ok(conn) => Ok(conn),
        Err(first) => {
            /* The file exists but is not a usable database — a truncated write,
               a clobbered header, or a schema we cannot migrate. Recreate it
               ONCE rather than leaving the app permanently uncached: this is a
               cache, Notion is the truth, so nothing is lost by rebuilding it.
               A second failure is reported, not looped on. */
            eprintln!("[elfekky-os] cache unusable ({first}); recreating it");
            let _ = fs::remove_file(&path);
            /* WAL sidecars would otherwise re-poison the fresh database. */
            let _ = fs::remove_file(path.with_extension("db-wal"));
            let _ = fs::remove_file(path.with_extension("db-shm"));
            try_open(&path).map_err(|second| {
                format!("the cache could not be opened or rebuilt: {first}; then: {second}")
            })
        }
    }
}

fn try_open(path: &std::path::Path) -> Result<Connection, String> {
    let conn = Connection::open(path).map_err(|e| format!("could not open the cache: {e}"))?;

    // WAL keeps a reader from blocking the writer; the cache is tiny, but this
    // also survives an unclean shutdown better than the default journal.
    let _ = conn.pragma_update(None, "journal_mode", "WAL");
    let _ = conn.pragma_update(None, "synchronous", "NORMAL");

    /* Touch the schema before declaring the handle good: `Connection::open`
       succeeds on a corrupt file and only fails once a page is actually read. */
    migrate(&conn).map_err(|e| format!("cache migration failed: {e}"))?;
    Ok(conn)
}

fn migrate(conn: &Connection) -> rusqlite::Result<()> {
    let version: i64 = conn.query_row("PRAGMA user_version", [], |r| r.get(0))?;

    if version < 1 {
        conn.execute_batch(
            r#"
            CREATE TABLE IF NOT EXISTS cache_actions (
                notion_page_id          TEXT PRIMARY KEY,
                action                  TEXT NOT NULL,
                area                    TEXT NOT NULL,
                status                  TEXT NOT NULL,
                priority                TEXT NOT NULL,
                big3                    INTEGER NOT NULL,
                deep_work               INTEGER NOT NULL,
                project_name            TEXT,
                due                     TEXT,
                energy                  TEXT,
                source_last_edited_time TEXT,
                cached_at               TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS cache_projects (
                notion_page_id          TEXT PRIMARY KEY,
                project                 TEXT NOT NULL,
                area                    TEXT NOT NULL,
                status                  TEXT NOT NULL,
                priority                TEXT NOT NULL,
                next_action             TEXT NOT NULL,
                waiting_for             TEXT NOT NULL,
                revenue_potential       REAL,
                cash_collected          REAL,
                source_last_edited_time TEXT,
                cached_at               TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS sync_state (
                key   TEXT PRIMARY KEY,
                value TEXT NOT NULL
            );
            "#,
        )?;
        conn.pragma_update(None, "user_version", 1_i64)?;
    }

    // A database written by a NEWER build is left untouched rather than
    // downgraded; the read path will simply report it as unavailable.
    debug_assert!(SCHEMA_VERSION == 1);
    Ok(())
}

fn get_state(conn: &Connection, key: &str) -> Option<String> {
    conn.query_row(
        "SELECT value FROM sync_state WHERE key = ?1",
        [key],
        |r| r.get::<_, String>(0),
    )
    .optional()
    .ok()
    .flatten()
}

fn set_state(conn: &Connection, key: &str, value: &str) -> rusqlite::Result<()> {
    conn.execute(
        "INSERT INTO sync_state (key, value) VALUES (?1, ?2)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value",
        [key, value],
    )?;
    Ok(())
}

/* ── Commands ─────────────────────────────────────────────────────────────── */

/// Read the last cached snapshot.
///
/// Never returns `Err`: the caller treats "no cache" and "broken cache" the
/// same way — go to Notion — and an error here would turn a cold start into a
/// failed one.
#[tauri::command]
pub fn cache_read_snapshot(app: AppHandle) -> CachedSnapshot {
    let conn = match open(&app) {
        Ok(c) => c,
        Err(e) => return CachedSnapshot::unavailable(Some(e)),
    };

    let version: i64 = conn
        .query_row("PRAGMA user_version", [], |r| r.get(0))
        .unwrap_or(0);
    if version > SCHEMA_VERSION {
        return CachedSnapshot::unavailable(Some(format!(
            "the cache was written by a newer version of Elfekky OS (schema {version})"
        )));
    }

    let actions = read_actions(&conn);
    let projects = read_projects(&conn);

    let (actions, projects) = match (actions, projects) {
        (Ok(a), Ok(p)) => (a, p),
        (Err(e), _) | (_, Err(e)) => {
            return CachedSnapshot::unavailable(Some(format!("the cache could not be read: {e}")))
        }
    };

    let synced_at = get_state(&conn, "last_successful_sync_at");

    // An empty cache is not a usable cache: with nothing to render there is no
    // point showing a "cached" state, so the UI falls through to its loading
    // path and waits for Notion.
    let cache_available = synced_at.is_some() && !(actions.is_empty() && projects.is_empty());

    CachedSnapshot {
        actions,
        projects,
        synced_at,
        cache_available,
        degraded_reason: None,
    }
}

fn read_actions(conn: &Connection) -> rusqlite::Result<Vec<CachedAction>> {
    let mut stmt = conn.prepare(
        "SELECT notion_page_id, action, area, status, priority, big3, deep_work,
                due, energy, project_name
           FROM cache_actions
          ORDER BY notion_page_id",
    )?;
    let rows = stmt.query_map([], |r| {
        Ok(CachedAction {
            id: r.get(0)?,
            title: r.get(1)?,
            area: r.get(2)?,
            status: r.get(3)?,
            priority: r.get(4)?,
            big3: r.get::<_, i64>(5)? != 0,
            deep_work: r.get::<_, i64>(6)? != 0,
            due: r.get(7)?,
            energy: r.get(8)?,
            project_name: r.get(9)?,
        })
    })?;
    rows.collect()
}

fn read_projects(conn: &Connection) -> rusqlite::Result<Vec<CachedProject>> {
    let mut stmt = conn.prepare(
        "SELECT notion_page_id, project, area, status, priority, next_action,
                waiting_for, cash_collected, revenue_potential
           FROM cache_projects
          ORDER BY notion_page_id",
    )?;
    let rows = stmt.query_map([], |r| {
        Ok(CachedProject {
            id: r.get(0)?,
            title: r.get(1)?,
            area: r.get(2)?,
            status: r.get(3)?,
            priority: r.get(4)?,
            next_action: r.get(5)?,
            waiting_for: r.get(6)?,
            cash_collected: r.get(7)?,
            revenue_potential: r.get(8)?,
        })
    })?;
    rows.collect()
}

/// Replace the cached snapshot with a fresh one.
///
/// Whole-snapshot replacement inside one transaction, not a row-level merge:
/// the frontend already filters to Big-3 and Active rows, so a delta merge
/// would leave rows behind that Notion no longer returns. Replacement keeps the
/// cache honest about what the last sync actually saw.
#[tauri::command]
pub fn cache_write_snapshot(
    app: AppHandle,
    actions: Vec<CachedAction>,
    projects: Vec<CachedProject>,
    synced_at: String,
) -> Result<(), String> {
    let mut conn = open(&app)?;
    let now = synced_at.clone();

    let tx = conn
        .transaction()
        .map_err(|e| format!("could not start a cache transaction: {e}"))?;

    tx.execute("DELETE FROM cache_actions", [])
        .map_err(|e| format!("could not clear cached actions: {e}"))?;
    tx.execute("DELETE FROM cache_projects", [])
        .map_err(|e| format!("could not clear cached projects: {e}"))?;

    {
        let mut stmt = tx
            .prepare(
                "INSERT INTO cache_actions
                 (notion_page_id, action, area, status, priority, big3, deep_work,
                  project_name, due, energy, source_last_edited_time, cached_at)
                 VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,NULL,?11)",
            )
            .map_err(|e| format!("could not prepare the action insert: {e}"))?;

        for a in &actions {
            stmt.execute(rusqlite::params![
                a.id,
                a.title,
                a.area,
                a.status,
                a.priority,
                a.big3 as i64,
                a.deep_work as i64,
                a.project_name,
                a.due,
                a.energy,
                now,
            ])
            .map_err(|e| format!("could not cache an action: {e}"))?;
        }
    }

    {
        let mut stmt = tx
            .prepare(
                "INSERT INTO cache_projects
                 (notion_page_id, project, area, status, priority, next_action,
                  waiting_for, revenue_potential, cash_collected,
                  source_last_edited_time, cached_at)
                 VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,NULL,?10)",
            )
            .map_err(|e| format!("could not prepare the project insert: {e}"))?;

        for p in &projects {
            stmt.execute(rusqlite::params![
                p.id,
                p.title,
                p.area,
                p.status,
                p.priority,
                p.next_action,
                p.waiting_for,
                p.revenue_potential,
                p.cash_collected,
                now,
            ])
            .map_err(|e| format!("could not cache a project: {e}"))?;
        }
    }

    set_state(&tx, "last_successful_sync_at", &synced_at)
        .map_err(|e| format!("could not record the sync time: {e}"))?;
    set_state(&tx, "schema_version", &SCHEMA_VERSION.to_string())
        .map_err(|e| format!("could not record the schema version: {e}"))?;
    let _ = tx.execute("DELETE FROM sync_state WHERE key = 'last_sync_error'", []);

    tx.commit()
        .map_err(|e| format!("could not commit the cache write: {e}"))?;
    Ok(())
}

/// Record why the last refresh failed, for the degraded UI state.
///
/// Best-effort: if the cache cannot even be opened there is nothing useful to
/// tell the user that the frontend does not already know.
#[tauri::command]
pub fn cache_record_sync_error(app: AppHandle, message: String) {
    if let Ok(conn) = open(&app) {
        let trimmed: String = message.chars().take(400).collect();
        let _ = set_state(&conn, "last_sync_error", &trimmed);
    }
}
