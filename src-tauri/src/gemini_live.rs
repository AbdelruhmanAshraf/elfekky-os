//! Gemini Live audio bridge.
//!
//! The API key stays in Rust/Keychain. The webview only sends raw PCM chunks and
//! receives audio/transcript events, so the voice call does not expose secrets
//! or wait for a complete STT -> LLM -> TTS turn.

use base64::{engine::general_purpose::STANDARD, Engine as _};
use futures_util::{SinkExt, StreamExt};
use serde_json::{json, Value};
use std::{env, sync::{Arc, Mutex}, time::Duration};
use tauri::{Emitter, State, Window};
use tokio::sync::mpsc::{unbounded_channel, UnboundedSender};
use tokio_tungstenite::{connect_async, tungstenite::Message};
use url::Url;

const DEFAULT_MODEL: &str = "models/gemini-3.8-live";
const LEGACY_MODEL: &str = "gemini-3.1-flash-live-preview";
const LIVE_URL: &str = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent";

pub struct GeminiLiveState {
    sender: Arc<Mutex<Option<UnboundedSender<Message>>>>,
}

impl Default for GeminiLiveState {
    fn default() -> Self {
        Self { sender: Arc::new(Mutex::new(None)) }
    }
}

fn api_key() -> Result<String, String> {
    crate::credentials::get_secret("LOCAL_LLM_API_KEY")?
        .ok_or_else(|| "Gemini Live credential is missing from macOS Keychain (or development `.env`).".to_owned())
}

fn normalize_model(configured: Option<&str>) -> String {
    let model = configured
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .unwrap_or(DEFAULT_MODEL);
    let model = model.strip_prefix("models/").unwrap_or(model);
    let model = if model == LEGACY_MODEL {
        "gemini-3.8-live"
    } else {
        model
    };
    format!("models/{model}")
}

fn model() -> String {
    let configured = env::var("GEMINI_LIVE_MODEL").ok();
    normalize_model(configured.as_deref())
}

fn system_instruction() -> Value {
    json!({
        "parts": [{"text": "You are Jarvis inside Elfekky OS. Speak naturally and warmly. Always answer in the user's language. When the user speaks Egyptian Arabic, reply in realistic Egyptian Arabic (Masri), not formal Arabic and not translated textbook Arabic. Keep voice replies short, direct, conversational, and useful. Support Arabic and English in the same call. Never expose internal reasoning."}]
    })
}

fn message_text(message: &Message) -> Option<String> {
    match message {
        Message::Text(text) => Some(text.to_string()),
        Message::Binary(bytes) => String::from_utf8(bytes.to_vec()).ok(),
        _ => None,
    }
}

fn setup_complete(raw: &str) -> Result<bool, String> {
    let value = serde_json::from_str::<Value>(raw)
        .map_err(|_| "Gemini Live returned an invalid setup response.".to_owned())?;
    if let Some(error) = value.get("error") {
        let message = error
            .get("message")
            .and_then(Value::as_str)
            .unwrap_or("Gemini Live rejected the session setup.");
        return Err(format!("Gemini Live setup failed: {message}"));
    }
    Ok(value.get("setupComplete").is_some())
}

fn emit_server_message(window: &Window, raw: &str) {
    let Ok(value) = serde_json::from_str::<Value>(raw) else { return };

    if let Some(error) = value.get("error") {
        let message = error
            .get("message")
            .and_then(Value::as_str)
            .unwrap_or("Gemini Live returned an error.");
        let _ = window.emit("gemini-live-error", message.to_owned());
        return;
    }

    let Some(server_content) = value.get("serverContent") else { return };
    if let Some(transcript) = server_content
        .get("inputTranscription")
        .and_then(|item| item.get("text"))
        .and_then(Value::as_str)
    {
        let _ = window.emit("gemini-live-input", transcript.to_owned());
    }
    if let Some(transcript) = server_content
        .get("outputTranscription")
        .and_then(|item| item.get("text"))
        .and_then(Value::as_str)
    {
        let _ = window.emit("gemini-live-output", transcript.to_owned());
    }

    let Some(parts) = server_content
        .pointer("/modelTurn/parts")
        .and_then(Value::as_array)
    else { return };
    for part in parts {
        if let Some(data) = part
            .pointer("/inlineData/data")
            .and_then(Value::as_str)
        {
            let _ = window.emit("gemini-live-audio", data.to_owned());
        }
        if let Some(text) = part.get("text").and_then(Value::as_str) {
            let _ = window.emit("gemini-live-output", text.to_owned());
        }
    }
}

#[tauri::command]
pub async fn gemini_live_start(
    window: Window,
    state: State<'_, GeminiLiveState>,
) -> Result<String, String> {
    {
        let guard = state
            .sender
            .lock()
            .map_err(|_| "Gemini Live state is unavailable.".to_owned())?;
        if guard.is_some() {
            return Ok("already-live".to_owned());
        }
    }

    let key = api_key()?;
    let mut url = Url::parse(LIVE_URL).map_err(|_| "Gemini Live URL is invalid.".to_owned())?;
    url.query_pairs_mut().append_pair("key", &key);
    let (socket, _) = connect_async(url.as_str())
        .await
        .map_err(|_| "Gemini Live could not connect. Check the network, API key, and model access.".to_owned())?;
    let (mut writer, mut reader) = socket.split();
    let setup = json!({
        "setup": {
            "model": model(),
            "generationConfig": {"responseModalities": ["AUDIO"]},
            "systemInstruction": system_instruction(),
            "inputAudioTranscription": {},
            "outputAudioTranscription": {}
        }
    });
    writer
        .send(Message::Text(setup.to_string().into()))
        .await
        .map_err(|_| "Gemini Live could not send the session setup.".to_owned())?;

    let setup_wait = tokio::time::timeout(Duration::from_secs(12), async {
        loop {
            let message = reader
                .next()
                .await
                .ok_or_else(|| "Gemini Live closed before setup completed.".to_owned())?
                .map_err(|_| "Gemini Live setup handshake failed.".to_owned())?;
            if matches!(&message, Message::Close(_)) {
                return Err("Gemini Live closed before setup completed.".to_owned());
            }
            if let Some(raw) = message_text(&message) {
                if setup_complete(&raw)? {
                    return Ok::<(), String>(());
                }
            }
        }
    })
    .await
    .map_err(|_| "Gemini Live setup timed out. Check model access and try again.".to_owned())?;
    setup_wait?;

    let (sender, mut receiver) = unbounded_channel::<Message>();
    {
        let mut guard = state
            .sender
            .lock()
            .map_err(|_| "Gemini Live state is unavailable.".to_owned())?;
        *guard = Some(sender.clone());
    }

    let shared_sender = state.sender.clone();
    tauri::async_runtime::spawn(async move {
        loop {
            tokio::select! {
                outgoing = receiver.recv() => {
                    match outgoing {
                        Some(message) => {
                            if writer.send(message).await.is_err() { break; }
                        }
                        None => break,
                    }
                }
                incoming = reader.next() => {
                    match incoming {
                        Some(Ok(Message::Close(_))) => {
                            let _ = window.emit("gemini-live-error", "Gemini Live closed the session.");
                            break;
                        }
                        Some(Ok(message)) => {
                            if let Some(raw) = message_text(&message) {
                                emit_server_message(&window, &raw);
                            }
                        }
                        None => break,
                        Some(Err(error)) => {
                            let _ = window.emit("gemini-live-error", format!("Gemini Live stream stopped: {error}"));
                            break;
                        }
                    }
                }
            }
        }
        if let Ok(mut guard) = shared_sender.lock() {
            guard.take();
        }
        let _ = window.emit("gemini-live-stopped", ());
    });

    Ok("live".to_owned())
}

#[tauri::command]
pub fn gemini_live_send_audio(
    audio_base64: String,
    state: State<'_, GeminiLiveState>,
) -> Result<(), String> {
    if audio_base64.len() > 500_000 {
        return Err("Audio chunk is too large.".to_owned());
    }
    STANDARD
        .decode(audio_base64.trim())
        .map_err(|_| "Invalid PCM audio chunk.".to_owned())?;
    let sender = state
        .sender
        .lock()
        .map_err(|_| "Gemini Live state is unavailable.".to_owned())?
        .clone()
        .ok_or_else(|| "Gemini Live is not started.".to_owned())?;
    sender
        .send(Message::Text(
            json!({
                "realtimeInput": {
                    "audio": {"mimeType": "audio/pcm;rate=16000", "data": audio_base64}
                }
            })
            .to_string()
            .into(),
        ))
        .map_err(|_| "Gemini Live audio stream is closed.".to_owned())
}

#[tauri::command]
pub fn gemini_live_send_text(
    text: String,
    state: State<'_, GeminiLiveState>,
) -> Result<(), String> {
    let text = text.trim();
    if text.is_empty() { return Ok(()); }
    let sender = state
        .sender
        .lock()
        .map_err(|_| "Gemini Live state is unavailable.".to_owned())?
        .clone()
        .ok_or_else(|| "Gemini Live is not started.".to_owned())?;
    sender
        .send(Message::Text(
            json!({"clientContent": {"turns": [{"role": "user", "parts": [{"text": text}]}], "turnComplete": true}})
                .to_string()
                .into(),
        ))
        .map_err(|_| "Gemini Live stream is closed.".to_owned())
}

#[tauri::command]
pub fn gemini_live_stop(state: State<'_, GeminiLiveState>) -> Result<(), String> {
    let sender = state
        .sender
        .lock()
        .map_err(|_| "Gemini Live state is unavailable.".to_owned())?
        .take();
    if let Some(sender) = sender {
        let _ = sender.send(Message::Close(None));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::{normalize_model, setup_complete, DEFAULT_MODEL};

    #[test]
    fn live_model_defaults_to_low_latency_gemini_38() {
        assert_eq!(normalize_model(None), DEFAULT_MODEL);
    }

    #[test]
    fn migrates_stale_gemini_31_environment_override() {
        assert_eq!(
            normalize_model(Some("models/gemini-3.1-flash-live-preview")),
            DEFAULT_MODEL
        );
    }

    #[test]
    fn accepts_custom_model_with_or_without_models_prefix() {
        assert_eq!(
            normalize_model(Some("gemini-custom-live")),
            "models/gemini-custom-live"
        );
        assert_eq!(
            normalize_model(Some(" models/gemini-custom-live ")),
            "models/gemini-custom-live"
        );
    }

    #[test]
    fn waits_only_for_a_setup_complete_message() {
        assert_eq!(setup_complete(r#"{"serverContent":{}}"#).unwrap(), false);
        assert_eq!(setup_complete(r#"{"setupComplete":{}}"#).unwrap(), true);
    }

    #[test]
    fn reports_provider_setup_errors_without_marking_session_ready() {
        let error = setup_complete(r#"{"error":{"message":"model unavailable"}}"#)
            .unwrap_err();
        assert!(error.contains("model unavailable"));
    }
}
