//! Notion HTTP integration.
//!
//! This is the ONLY place the Notion token is read. The frontend never sees it:
//! React calls the `#[tauri::command]` functions below, and Rust performs the
//! authenticated request. See `docs/SECURITY.md`.

use reqwest::{Client, StatusCode};
use serde_json::{json, Value};
use std::{env, sync::OnceLock, time::Duration};

/// Minimum Notion API version that exposes the `/v1/data_sources/*` endpoints.
const DEFAULT_NOTION_VERSION: &str = "2025-09-03";
const API: &str = "https://api.notion.com/v1";

/// One shared, connection-pooling client with real timeouts. Building a fresh
/// `Client` per request (the previous behaviour) discards the pool and leaves
/// requests able to hang indefinitely.
fn http() -> &'static Client {
    static CLIENT: OnceLock<Client> = OnceLock::new();
    CLIENT.get_or_init(|| {
        Client::builder()
            .connect_timeout(Duration::from_secs(8))
            .timeout(Duration::from_secs(25))
            .user_agent(concat!("ElfekkyOS/", env!("CARGO_PKG_VERSION")))
            .build()
            .expect("failed to build the Notion HTTP client")
    })
}

fn token() -> Result<String, String> {
    match env::var("NOTION_API_KEY") {
        Ok(t) if !t.trim().is_empty() => Ok(t.trim().to_owned()),
        _ => Err("NOTION_API_KEY is missing or empty. Add it to `.env` in the \
                  project root, then restart the app."
            .to_owned()),
    }
}

fn version() -> String {
    env::var("NOTION_VERSION")
        .ok()
        .map(|v| v.trim().to_owned())
        .filter(|v| !v.is_empty())
        .unwrap_or_else(|| DEFAULT_NOTION_VERSION.to_owned())
}

/// Turn a Notion HTTP failure into something a human can act on, instead of
/// dumping raw API JSON into the UI.
fn friendly(status: StatusCode, body: &str) -> String {
    let code = serde_json::from_str::<Value>(body)
        .ok()
        .and_then(|v| v.get("code")?.as_str().map(str::to_owned))
        .unwrap_or_default();

    let detail = {
        let trimmed = body.trim();
        if trimmed.is_empty() {
            String::new()
        } else {
            let mut d: String = trimmed.chars().take(300).collect();
            if trimmed.chars().count() > 300 {
                d.push('…');
            }
            format!(" Details: {d}")
        }
    };

    match status.as_u16() {
        401 => "Notion rejected the token (401 unauthorized). Check NOTION_API_KEY \
                in `.env`, then restart the app."
            .to_owned(),
        403 => "Notion refused the request (403 forbidden). The integration is \
                probably not shared with this page or database."
            .to_owned(),
        404 => "Notion could not find that page or data source (404). Verify the \
                data source IDs and share the database with your integration."
            .to_owned(),
        429 => "Notion rate-limited this request (429). Wait a few seconds and sync again."
            .to_owned(),
        400 => format!(
            "Notion rejected the request (400{}). This usually means a property \
             name or property type does not match the database.{detail}",
            if code.is_empty() {
                String::new()
            } else {
                format!(" {code}")
            }
        ),
        s => format!(
            "Notion API error {s}{}.{detail}",
            if code.is_empty() {
                String::new()
            } else {
                format!(" ({code})")
            }
        ),
    }
}

async fn read(res: reqwest::Response) -> Result<Value, String> {
    let status = res.status();
    let body = res
        .text()
        .await
        .map_err(|e| format!("Could not read the Notion response: {e}"))?;
    if !status.is_success() {
        return Err(friendly(status, &body));
    }
    serde_json::from_str(&body).map_err(|e| format!("Notion returned invalid JSON: {e}"))
}

fn network_error(e: reqwest::Error) -> String {
    if e.is_timeout() {
        "Notion did not respond in time. Check your connection and sync again.".to_owned()
    } else if e.is_connect() {
        "Could not reach api.notion.com. Are you offline?".to_owned()
    } else {
        format!("Network error talking to Notion: {e}")
    }
}

/// Query one data source. `filter` and `sorts` are passed through untouched so
/// the caller can push work to Notion instead of over-fetching and filtering
/// in the UI.
#[tauri::command]
pub async fn notion_query_data_source(
    data_source_id: String,
    page_size: Option<u32>,
    filter: Option<Value>,
    sorts: Option<Value>,
) -> Result<Value, String> {
    if data_source_id.trim().is_empty() {
        return Err("No Notion data source ID was configured. Set the \
                    VITE_NOTION_*_DATA_SOURCE_ID values in `.env`."
            .to_owned());
    }

    let mut body = json!({ "page_size": page_size.unwrap_or(50).clamp(1, 100) });
    if let Some(f) = filter {
        body["filter"] = f;
    }
    if let Some(s) = sorts {
        body["sorts"] = s;
    }

    let res = http()
        .post(format!("{API}/data_sources/{}/query", data_source_id.trim()))
        .bearer_auth(token()?)
        .header("Notion-Version", version())
        .json(&body)
        .send()
        .await
        .map_err(network_error)?;

    read(res).await
}

/// Read one page. Used to discover a property's real type before writing to it.
async fn get_page(page_id: &str) -> Result<Value, String> {
    let res = http()
        .get(format!("{API}/pages/{page_id}"))
        .bearer_auth(token()?)
        .header("Notion-Version", version())
        .send()
        .await
        .map_err(network_error)?;
    read(res).await
}

async fn patch_page(page_id: &str, properties: Value) -> Result<Value, String> {
    let res = http()
        .patch(format!("{API}/pages/{page_id}"))
        .bearer_auth(token()?)
        .header("Notion-Version", version())
        .json(&json!({ "properties": properties }))
        .send()
        .await
        .map_err(network_error)?;
    read(res).await
}

/// Read a single-choice property's current value.
///
/// Added for Slice 2 conflict detection: a queued completion must compare the
/// CURRENT remote status against the status the user acted from before it is
/// allowed to overwrite anything. Read-only — it never writes.
///
/// `Ok(None)` means the property exists but is empty; a missing property is an
/// error, because silently treating it as empty would let a renamed property
/// look like a legitimate conflict.
#[tauri::command]
pub async fn notion_get_choice_property(
    page_id: String,
    property: String,
) -> Result<Option<String>, String> {
    let page_id = page_id.trim();
    if page_id.is_empty() {
        return Err("no Notion page ID was supplied for this read.".to_owned());
    }

    let page = get_page(page_id).await?;
    let prop = page
        .get("properties")
        .and_then(|p| p.get(&property))
        .ok_or_else(|| {
            format!(
                "This Notion page has no `{property}` property. Property names are \
                 case-sensitive and must match the database exactly."
            )
        })?;

    for key in ["select", "status"] {
        if let Some(box_) = prop.get(key) {
            if let Some(name) = box_.get("name").and_then(Value::as_str) {
                return Ok(Some(name.to_owned()));
            }
            /* Present but null — the property is genuinely empty. */
            if box_.is_null() {
                return Ok(None);
            }
        }
    }
    Ok(None)
}

/// Set a single-choice property (`select` OR the native `status` type) by name.
///
/// Notion models these as two different property types with two different
/// request bodies. Writing `select` to a `status` property fails with a 400, so
/// the type is read from the page first and the correct body is sent. This is
/// why completing an action costs one extra GET — correctness over a round trip.
#[tauri::command]
pub async fn notion_set_choice_property(
    page_id: String,
    property: String,
    value: String,
) -> Result<Value, String> {
    let page_id = page_id.trim();
    if page_id.is_empty() {
        return Err("No Notion page ID was supplied for this update.".to_owned());
    }

    let page = get_page(page_id).await?;
    let kind = page
        .get("properties")
        .and_then(|p| p.get(&property))
        .and_then(|p| p.get("type"))
        .and_then(Value::as_str)
        .ok_or_else(|| {
            format!(
                "This Notion page has no `{property}` property. Property names are \
                 case-sensitive and must match the database exactly."
            )
        })?;

    let body = match kind {
        "status" => json!({ &property: { "status": { "name": value } } }),
        "select" => json!({ &property: { "select": { "name": value } } }),
        other => {
            return Err(format!(
                "`{property}` is a Notion `{other}` property, not `select` or \
                 `status`, so Elfekky OS will not write to it."
            ))
        }
    };

    patch_page(page_id, body).await
}
