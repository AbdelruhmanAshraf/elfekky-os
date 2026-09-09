mod cache;
mod notion;
mod queue;

/// Load `.env` from the project root.
///
/// `dotenvy::dotenv()` walks up from the current working directory, which covers
/// `npm run tauri dev` (cwd = `src-tauri/`). A bundled `.app` has an
/// unpredictable cwd, so the compile-time manifest path is tried as a fallback.
/// Neither path is suitable for distribution — secrets move to the macOS
/// keychain before the app ships. See `docs/SECURITY.md`.
fn load_env() {
    if dotenvy::dotenv().is_ok() {
        return;
    }
    let root = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../.env");
    if dotenvy::from_path(&root).is_err() {
        eprintln!(
            "[elfekky-os] no .env found; Notion calls will fail until NOTION_API_KEY is set"
        );
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    load_env();
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            notion::notion_query_data_source,
            notion::notion_set_choice_property,
            notion::notion_get_choice_property,
            cache::cache_read_snapshot,
            cache::cache_write_snapshot,
            cache::cache_record_sync_error,
            queue::queue_list,
            queue::queue_enqueue_complete_action,
            queue::queue_set_state,
            queue::queue_recover_stale,
            queue::queue_resolve
        ])
        .run(tauri::generate_context!())
        .expect("error while running Elfekky OS");
}
