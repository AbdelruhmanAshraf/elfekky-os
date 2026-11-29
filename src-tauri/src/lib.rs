mod cache;
mod credentials;
mod gemini_live;
mod local_ai;
mod local_voice;
mod notion;
mod queue;
mod telemetry;

/// Load `.env` only for a developer build, then sync configured secrets into
/// Keychain. A bundled production app never probes the project/Desktop path.
#[cfg(debug_assertions)]
fn load_env() {
    let root = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../.env");
    let loaded = dotenvy::dotenv().is_ok() || dotenvy::from_path(&root).is_ok();
    if !loaded {
        eprintln!(
            "[elfekky-os] no development .env found; configure secrets in macOS Keychain"
        );
    }
    #[cfg(target_os = "macos")]
    credentials::import_debug_env();
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[cfg(debug_assertions)]
    load_env();
    tauri::Builder::default()
        .manage(local_voice::VoiceListenerState::default())
        .manage(gemini_live::GeminiLiveState::default())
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
            queue::queue_resolve,
            telemetry::local_telemetry,
            local_ai::local_chat,
            local_ai::local_chat_stream,
            local_voice::local_transcribe,
            local_voice::local_speak,
            local_voice::local_voice_listener_start,
            local_voice::local_voice_listener_stop,
            gemini_live::gemini_live_start,
            gemini_live::gemini_live_send_audio,
            gemini_live::gemini_live_send_text,
            gemini_live::gemini_live_stop
        ])
        .run(tauri::generate_context!())
        .expect("error while running Elfekky OS");
}
