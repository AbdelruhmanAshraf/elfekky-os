//! LLM bridge. The frontend never talks to arbitrary URLs directly.
//!
//! Only the Google Gemini OpenAI-compatible endpoint is accepted. This prevents
//! the command from silently switching to an old or unapproved model route.

use futures_util::StreamExt;
use reqwest::{Client, Url};
use serde_json::{json, Value};
use std::{env, time::Duration};
use tauri::{Emitter, Window};

const DEFAULT_BASE_URL: &str = "https://generativelanguage.googleapis.com/v1beta/openai/";
const DEFAULT_MODEL: &str = "gemini-3.8-flash";
const GEMINI_HOST: &str = "generativelanguage.googleapis.com";

fn configured_base_url() -> Result<String, String> {
    let raw = env::var("LOCAL_LLM_BASE_URL")
        .ok()
        .filter(|value| !value.trim().is_empty())
        .unwrap_or_else(|| DEFAULT_BASE_URL.to_owned());
    let parsed = Url::parse(raw.trim()).map_err(|_| "LOCAL_LLM_BASE_URL is invalid.".to_owned())?;
    let host = parsed.host_str().unwrap_or_default();
    let gemini = host == GEMINI_HOST;
    if !(parsed.scheme() == "https" && gemini) {
        return Err("LOCAL_LLM_BASE_URL must be the Google Gemini OpenAI-compatible endpoint.".to_owned());
    }
    Ok(raw.trim().trim_end_matches('/').to_owned())
}

fn remote_api_key(base_url: &str) -> Result<Option<String>, String> {
    let host = Url::parse(base_url)
        .ok()
        .and_then(|url| url.host_str().map(str::to_owned));
    if host.as_deref() != Some(GEMINI_HOST) {
        return Err("Only the Google Gemini route is enabled.".to_owned());
    }
    crate::credentials::get_secret("LOCAL_LLM_API_KEY")?
        .map(Some)
        .ok_or_else(|| "Gemini is selected but its credential is missing from macOS Keychain (or development `.env`).".to_owned())
}

fn is_gemini_route(base_url: &str) -> bool {
    Url::parse(base_url)
        .ok()
        .and_then(|url| url.host_str().map(|host| host == GEMINI_HOST))
        .unwrap_or(false)
}

fn configured_model() -> String {
    env::var("LOCAL_LLM_MODEL")
        .ok()
        .filter(|value| !value.trim().is_empty())
        .unwrap_or_else(|| DEFAULT_MODEL.to_owned())
        .trim()
        .to_owned()
}

fn strip_thinking(raw: &str) -> String {
    let mut remaining = raw;
    let mut answer = String::new();

    loop {
        let Some(start) = remaining.find("<think>") else {
            answer.push_str(remaining);
            break;
        };
        answer.push_str(&remaining[..start]);
        let after_start = &remaining[start + "<think>".len()..];
        let Some(end) = after_start.find("</think>") else {
            break;
        };
        remaining = &after_start[end + "</think>".len()..];
    }

    answer.trim().to_owned()
}

struct ThinkingFilter {
    pending: String,
    in_thinking: bool,
}

impl ThinkingFilter {
    fn new() -> Self {
        Self { pending: String::new(), in_thinking: false }
    }

    fn push(&mut self, raw: &str) -> String {
        self.pending.push_str(raw);
        let mut answer = String::new();

        loop {
            if self.in_thinking {
                let Some(end) = self.pending.find("</think>") else {
                    let keep = partial_marker_suffix_len(&self.pending, "</think>");
                    let discard = self.pending.len().saturating_sub(keep);
                    self.pending.drain(..discard);
                    break;
                };
                self.pending.drain(..end + "</think>".len());
                self.in_thinking = false;
                continue;
            }

            let Some(start) = self.pending.find("<think>") else {
                let keep = partial_marker_suffix_len(&self.pending, "<think>");
                let emit = self.pending.len().saturating_sub(keep);
                answer.push_str(&self.pending[..emit]);
                self.pending.drain(..emit);
                break;
            };
            answer.push_str(&self.pending[..start]);
            self.pending.drain(..start + "<think>".len());
            self.in_thinking = true;
        }

        answer
    }

    fn finish(&mut self) -> String {
        if self.in_thinking {
            self.pending.clear();
            return String::new();
        }
        let answer = self.pending.clone();
        self.pending.clear();
        answer
    }
}

fn partial_marker_suffix_len(value: &str, marker: &str) -> usize {
    let max = value.len().min(marker.len().saturating_sub(1));
    (1..=max)
        .rev()
        .find(|length| value.ends_with(&marker[..*length]))
        .unwrap_or(0)
}

fn request_payload(model: String, prompt: &str, stream: bool, gemini: bool) -> Value {
    let mut payload = json!({
        "model": model,
        "stream": stream,
        "max_tokens": 256,
        "messages": [
            {
                "role": "system",
                "content": "You are Jarvis inside Elfekky OS. Always answer in the same language as the user. When the user speaks Arabic, reply in natural Egyptian Arabic (Masri), not formal Modern Standard Arabic, like a real helpful person from Cairo. Use simple colloquial wording and natural warmth without forced slang. Keep spoken answers short, direct, conversational, and final. No headings, lists, or visible analysis unless the user asks. Do not claim tools or data you were not given."
            },
            { "role": "user", "content": prompt }
        ]
    });
    if gemini {
        payload["reasoning_effort"] = json!("low");
    }
    payload
}

#[tauri::command]
pub async fn local_chat(prompt: String) -> Result<String, String> {
    local_chat_with_model(prompt, configured_model()).await
}

async fn local_chat_with_model(prompt: String, model: String) -> Result<String, String> {
    let prompt = prompt.trim();
    if prompt.is_empty() {
        return Err("Write a command before sending it to the local model.".to_owned());
    }
    if prompt.chars().count() > 8_000 {
        return Err("That command is too long. Keep it under 8,000 characters.".to_owned());
    }

    let base_url = configured_base_url()?;
    let api_key = remote_api_key(&base_url)?;
    let gemini = is_gemini_route(&base_url);
    let endpoint = format!("{}/chat/completions", base_url);
    let client = Client::builder()
        .connect_timeout(Duration::from_secs(3))
        .timeout(Duration::from_secs(30))
        .build()
        .map_err(|_| "Could not initialize the local model client.".to_owned())?;

    let mut request = client
        .post(endpoint);
    if let Some(api_key) = api_key {
        request = request.bearer_auth(api_key);
    }
    let response = request
        .json(&request_payload(model, prompt, false, gemini))
        .send()
        .await
        .map_err(|error| {
            if error.is_timeout() {
                "Gemini timed out. Try again in a moment.".to_owned()
            } else if error.is_connect() {
                "Gemini is not responding. Check the network and API key.".to_owned()
            } else {
                format!("Local model request failed: {error}")
            }
        })?;

    let status = response.status();
    let body = response
        .text()
        .await
        .map_err(|_| "Could not read the local model response.".to_owned())?;
    if !status.is_success() {
        let detail = serde_json::from_str::<Value>(&body)
            .ok()
            .and_then(|value| value.get("error")?.get("message")?.as_str().map(str::to_owned))
            .unwrap_or_else(|| format!("HTTP {}", status.as_u16()));
        return Err(format!("Local model rejected the request: {detail}"));
    }

    let value = serde_json::from_str::<Value>(&body)
        .map_err(|_| "The local model returned invalid JSON.".to_owned())?;
    value
        .pointer("/choices/0/message/content")
        .and_then(Value::as_str)
        .map(strip_thinking)
        .filter(|content| !content.is_empty())
        .ok_or_else(|| "The local model returned an empty response.".to_owned())
}

/// Stream assistant deltas to the console as soon as Gemini produces them.
/// The existing `local_chat` command remains available for non-stream callers.
#[tauri::command]
pub async fn local_chat_stream(
    window: Window,
    prompt: String,
    model: Option<String>,
) -> Result<(), String> {
    let prompt = prompt.trim();
    if prompt.is_empty() {
        return Err("Write a command before sending it to the local model.".to_owned());
    }
    if prompt.chars().count() > 8_000 {
        return Err("That command is too long. Keep it under 8,000 characters.".to_owned());
    }

    let base_url = configured_base_url()?;
    let api_key = remote_api_key(&base_url)?;
    let gemini = is_gemini_route(&base_url);
    let model = model
        .filter(|value| !value.trim().is_empty())
        .unwrap_or_else(configured_model);
    let endpoint = format!("{}/chat/completions", base_url);
    let client = Client::builder()
        .connect_timeout(Duration::from_secs(3))
        .timeout(Duration::from_secs(30))
        .build()
        .map_err(|_| "Could not initialize the local model client.".to_owned())?;
    let mut request = client.post(endpoint);
    if let Some(api_key) = api_key {
        request = request.bearer_auth(api_key);
    }
    let response = request
        .json(&request_payload(model.clone(), prompt, true, gemini))
        .send()
        .await
        .map_err(|error| {
            if error.is_timeout() {
                "Gemini timed out. Try again in a moment.".to_owned()
            } else if error.is_connect() {
                "Gemini is not responding. Check the network and API key.".to_owned()
            } else {
                format!("Local model request failed: {error}")
            }
        })?;

    let status = response.status();
    if !status.is_success() {
        let body = response
            .text()
            .await
            .map_err(|_| "Could not read the local model error.".to_owned())?;
        let detail = serde_json::from_str::<Value>(&body)
            .ok()
            .and_then(|value| value.get("error")?.get("message")?.as_str().map(str::to_owned))
            .unwrap_or_else(|| format!("HTTP {}", status.as_u16()));
        return Err(format!("Local model rejected the request: {detail}"));
    }

    let mut bytes = response.bytes_stream();
    let mut buffer = String::new();
    let mut filter = ThinkingFilter::new();
    let mut emitted = 0usize;

    while let Some(chunk) = bytes.next().await {
        let chunk = chunk.map_err(|_| "The local model stream was interrupted.".to_owned())?;
        buffer.push_str(&String::from_utf8_lossy(&chunk));

        while let Some(newline) = buffer.find('\n') {
            let line = buffer[..newline].trim().to_owned();
            buffer.drain(..=newline);
            let Some(data) = line.strip_prefix("data:") else {
                continue;
            };
            let data = data.trim();
            if data == "[DONE]" {
                break;
            }
            let Ok(value) = serde_json::from_str::<Value>(data) else {
                continue;
            };
            let Some(token) = value
                .pointer("/choices/0/delta/content")
                .and_then(Value::as_str)
                .filter(|token| !token.is_empty())
            else {
                continue;
            };
            let answer = filter.push(token);
            if answer.is_empty() {
                continue;
            }
            emitted = emitted.saturating_add(answer.chars().count());
            if emitted > 16_000 {
                return Err("The local model response exceeded the 16,000 character limit.".to_owned());
            }
            window
                .emit("local-ai-token", answer)
                .map_err(|_| "Could not update the local model response.".to_owned())?;
        }
    }

    let final_answer = filter.finish();
    if !final_answer.is_empty() {
        emitted = emitted.saturating_add(final_answer.chars().count());
        if emitted > 16_000 {
            return Err("The local model response exceeded the 16,000 character limit.".to_owned());
        }
        window
            .emit("local-ai-token", final_answer)
            .map_err(|_| "Could not update the local model response.".to_owned())?;
    }

    if emitted == 0 {
        // Some compatible free routes close a stream without sending content.
        // Retry once as a normal completion so voice calls still get an answer.
        let fallback = local_chat_with_model(prompt.to_owned(), model).await?;
        window
            .emit("local-ai-token", fallback)
            .map_err(|_| "Could not update the local model response.".to_owned())?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::{strip_thinking, ThinkingFilter};

    #[test]
    fn strips_thinking_from_non_stream_answer() {
        assert_eq!(strip_thinking("<think>internal plan</think>حاضر"), "حاضر");
    }

    #[test]
    fn filters_split_thinking_markers_from_stream() {
        let mut filter = ThinkingFilter::new();
        assert_eq!(filter.push("<thi"), "");
        assert_eq!(filter.push("nk>internal</thi"), "");
        assert_eq!(filter.push("nk>حا"), "حا");
        assert_eq!(filter.push("ضر"), "ضر");
        assert_eq!(filter.finish(), "");
    }
}
