//! Durable pending-mutation queue.
//!
//! # Why this is a SEPARATE database file
//!
//! Slice 1 could treat SQLite as disposable because it held only cache: on
//! corruption `cache.rs` deletes and rebuilds the file, and nothing is lost
//! because Notion is the truth.
//!
//! That stops being safe the moment a queue exists. The Slice 1 corruption test
//! clobbered the FILE HEADER, which makes every table unreadable — so no
//! table-level recovery inside one file can protect the queue from that failure
//! mode. Splitting the store is the only reliable answer, and also the smallest:
//!
//! * `elfekky-os-cache.db` — cache tables. **Disposable**, auto-rebuilt.
//! * `elfekky-os-queue.db` — this file. **Durable**, never auto-deleted.
//!
//! Consequently nothing here ever removes the database. A queue that cannot be
//! opened is reported as an error so the user finds out, because silently
//! dropping a completion the user already performed is the one outcome worse
//! than showing a sync failure.
//!
//! Contains no tokens and no raw Notion payloads — only the page id, the status
//! the user acted from, and the status they intended.

use rusqlite::{Connection, OptionalExtension};
use serde::{Deserialize, Serialize};
use std::{fs, path::PathBuf};
use tauri::{AppHandle, Manager};

const DB_FILE: &str = "elfekky-os-queue.db";

/// Slice 2 supports exactly one mutation type.
pub const MUTATION_COMPLETE_ACTION: &str = "complete_action";

/// Hard stop, so a poisoned mutation cannot retry forever.
pub const MAX_ATTEMPTS: i64 = 5;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PendingMutation {
    pub id: String,
    pub mutation_type: String,
    pub page_id: String,
    /// Status the user acted FROM — the basis for conflict detection.
    pub base_status: Option<String>,
    pub desired_status: String,
    pub created_at: String,
    pub attempts: i64,
    pub last_attempt_at: Option<String>,
    pub last_error: Option<String>,
    /// pending | replaying | conflict | failed
    pub state: String,
}

fn db_path(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("no app-data directory available: {e}"))?;
    fs::create_dir_all(&dir)
        .map_err(|e| format!("could not create the app-data directory: {e}"))?;
    Ok(dir.join(DB_FILE))
}

/// Open the durable queue.
///
/// Note the deliberate absence of the recreate-on-failure path that `cache.rs`
/// has: this data cannot be regenerated from Notion, so a failure propagates.
fn open(app: &AppHandle) -> Result<Connection, String> {
    let path = db_path(app)?;
    let conn = Connection::open(&path)
        .map_err(|e| format!("could not open the pending-mutation queue: {e}"))?;
    let _ = conn.pragma_update(None, "journal_mode", "WAL");
    /* FULL, not NORMAL: this table records intent the user already expressed, so
       a power loss must not lose an acknowledged write. The queue holds at most
       a handful of rows, so the cost is irrelevant. */
    let _ = conn.pragma_update(None, "synchronous", "FULL");
    migrate(&conn).map_err(|e| format!("queue migration failed: {e}"))?;
    Ok(conn)
}

fn migrate(conn: &Connection) -> rusqlite::Result<()> {
    let version: i64 = conn.query_row("PRAGMA user_version", [], |r| r.get(0))?;
    if version < 1 {
        conn.execute_batch(
            r#"
            CREATE TABLE IF NOT EXISTS pending_mutations (
                id              TEXT PRIMARY KEY,
                mutation_type   TEXT NOT NULL,
                page_id         TEXT NOT NULL,
                base_status     TEXT,
                desired_status  TEXT NOT NULL,
                created_at      TEXT NOT NULL,
                attempts        INTEGER NOT NULL DEFAULT 0,
                last_attempt_at TEXT,
                last_error      TEXT,
                state           TEXT NOT NULL
            );

            CREATE INDEX IF NOT EXISTS idx_pending_page
                ON pending_mutations (page_id);
            "#,
        )?;
        conn.pragma_update(None, "user_version", 1_i64)?;
    }
    Ok(())
}

fn row_to_mutation(r: &rusqlite::Row<'_>) -> rusqlite::Result<PendingMutation> {
    Ok(PendingMutation {
        id: r.get(0)?,
        mutation_type: r.get(1)?,
        page_id: r.get(2)?,
        base_status: r.get(3)?,
        desired_status: r.get(4)?,
        created_at: r.get(5)?,
        attempts: r.get(6)?,
        last_attempt_at: r.get(7)?,
        last_error: r.get(8)?,
        state: r.get(9)?,
    })
}

const SELECT_COLS: &str = "id, mutation_type, page_id, base_status, desired_status,
     created_at, attempts, last_attempt_at, last_error, state";

/* ── Commands ─────────────────────────────────────────────────────────────── */

/// Every unresolved mutation. Resolved ones are deleted, not flagged.
#[tauri::command]
pub fn queue_list(app: AppHandle) -> Result<Vec<PendingMutation>, String> {
    let conn = open(&app)?;
    let sql = format!("SELECT {SELECT_COLS} FROM pending_mutations ORDER BY created_at");
    let mut stmt = conn
        .prepare(&sql)
        .map_err(|e| format!("could not read the queue: {e}"))?;
    let rows = stmt
        .query_map([], |r| row_to_mutation(r))
        .map_err(|e| format!("could not read the queue: {e}"))?;
    rows.collect::<rusqlite::Result<Vec<_>>>()
        .map_err(|e| format!("could not read the queue: {e}"))
}

/// Queue a completion, or return the existing one for this page.
///
/// Idempotent by `page_id`, which is what makes a double-click a no-op: the
/// uniqueness rule lives here rather than in the UI, so it holds regardless of
/// how many components can trigger a completion.
#[tauri::command]
pub fn queue_enqueue_complete_action(
    app: AppHandle,
    page_id: String,
    base_status: Option<String>,
    now: String,
) -> Result<PendingMutation, String> {
    let conn = open(&app)?;
    let page_id = page_id.trim().to_owned();
    if page_id.is_empty() {
        return Err("no page id was supplied for this completion.".to_owned());
    }

    let sql = format!(
        "SELECT {SELECT_COLS} FROM pending_mutations
          WHERE page_id = ?1 AND mutation_type = ?2 LIMIT 1"
    );
    let existing: Option<PendingMutation> = conn
        .query_row(&sql, [&page_id, &MUTATION_COMPLETE_ACTION.to_owned()], |r| {
            row_to_mutation(r)
        })
        .optional()
        .map_err(|e| format!("could not inspect the queue: {e}"))?;

    if let Some(found) = existing {
        return Ok(found);
    }

    let id = format!("cm_{}_{}", now.replace([':', '.', '-'], ""), &page_id[..8.min(page_id.len())]);
    let mutation = PendingMutation {
        id: id.clone(),
        mutation_type: MUTATION_COMPLETE_ACTION.to_owned(),
        page_id: page_id.clone(),
        base_status,
        desired_status: "Done".to_owned(),
        created_at: now.clone(),
        attempts: 0,
        last_attempt_at: None,
        last_error: None,
        state: "pending".to_owned(),
    };

    conn.execute(
        "INSERT INTO pending_mutations
         (id, mutation_type, page_id, base_status, desired_status,
          created_at, attempts, last_attempt_at, last_error, state)
         VALUES (?1,?2,?3,?4,?5,?6,0,NULL,NULL,?7)",
        rusqlite::params![
            mutation.id,
            mutation.mutation_type,
            mutation.page_id,
            mutation.base_status,
            mutation.desired_status,
            mutation.created_at,
            mutation.state,
        ],
    )
    .map_err(|e| format!("could not queue the completion: {e}"))?;

    Ok(mutation)
}

/// Move a mutation between states, optionally counting an attempt.
///
/// `attempts` is incremented HERE rather than by the caller so the retry cap
/// cannot be bypassed by a caller that forgets to count.
#[tauri::command]
pub fn queue_set_state(
    app: AppHandle,
    id: String,
    state: String,
    last_error: Option<String>,
    count_attempt: bool,
    now: String,
) -> Result<PendingMutation, String> {
    let conn = open(&app)?;
    let trimmed_error = last_error.map(|e| e.chars().take(400).collect::<String>());

    conn.execute(
        "UPDATE pending_mutations
            SET state = ?2,
                last_error = ?3,
                attempts = attempts + CASE WHEN ?4 THEN 1 ELSE 0 END,
                last_attempt_at = CASE WHEN ?4 THEN ?5 ELSE last_attempt_at END
          WHERE id = ?1",
        rusqlite::params![id, state, trimmed_error, count_attempt, now],
    )
    .map_err(|e| format!("could not update the queued mutation: {e}"))?;

    let sql = format!("SELECT {SELECT_COLS} FROM pending_mutations WHERE id = ?1");
    let mutation = conn
        .query_row(&sql, [&id], |r| row_to_mutation(r))
        .map_err(|e| format!("could not re-read the queued mutation: {e}"))?;

    /* The cap is enforced HERE, not by the caller. A mutation that has burned
       its attempts is forced to `failed` so it stops being picked up, which is
       what prevents a poisoned row from retrying forever. `conflict` is left
       alone: it is a decision awaiting the user, not a failed attempt. */
    if mutation.attempts >= MAX_ATTEMPTS && mutation.state != "conflict" && mutation.state != "failed"
    {
        conn.execute(
            "UPDATE pending_mutations SET state = 'failed' WHERE id = ?1",
            [&id],
        )
        .map_err(|e| format!("could not retire the exhausted mutation: {e}"))?;
        return Ok(PendingMutation {
            state: "failed".to_owned(),
            ..mutation
        });
    }

    Ok(mutation)
}

/// Recover mutations abandoned mid-replay. Call once at startup.
///
/// Replay is strictly one-at-a-time in this slice, so a row still marked
/// `replaying` when the app starts can only mean the previous run died between
/// claiming it and resolving it. Returning it to `pending` is what stops a crash
/// from silently swallowing a completion the user already performed.
///
/// It is a separate command rather than a side effect of `queue_list` so that
/// listing during an active replay cannot reset the row being worked on.
#[tauri::command]
pub fn queue_recover_stale(app: AppHandle) -> Result<usize, String> {
    let conn = open(&app)?;
    let recovered = conn
        .execute(
            "UPDATE pending_mutations
                SET state = 'pending',
                    last_error = 'interrupted before Notion confirmed; re-queued'
              WHERE state = 'replaying'",
            [],
        )
        .map_err(|e| format!("could not recover interrupted mutations: {e}"))?;
    Ok(recovered)
}

/// Remove a mutation that Notion has accepted (or that was already satisfied).
#[tauri::command]
pub fn queue_resolve(app: AppHandle, id: String) -> Result<(), String> {
    let conn = open(&app)?;
    conn.execute("DELETE FROM pending_mutations WHERE id = ?1", [&id])
        .map_err(|e| format!("could not clear the queued mutation: {e}"))?;
    Ok(())
}
