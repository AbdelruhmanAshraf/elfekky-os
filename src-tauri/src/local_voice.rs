//! Local speech bridge.
//!
//! Audio stays on this machine: the frontend sends a short recording to Rust,
//! Rust converts it with the installed ffmpeg, and whisper.cpp transcribes it
//! with a local model. macOS `say` provides the zero-network TTS baseline.

use base64::{engine::general_purpose::STANDARD, Engine as _};
use std::{
    env,
    fs,
    io::{BufRead, BufReader},
    path::PathBuf,
    process::{Child, Command, Stdio},
    sync::Mutex,
    thread,
    time::{SystemTime, UNIX_EPOCH},
};
use tauri::{Emitter, State, Window};

const MAX_AUDIO_BASE64_CHARS: usize = 12_000_000;
const DEFAULT_MODEL: &str = "~/.cache/elfekky-os/ggml-tiny.bin";
const DEFAULT_WAKE_MODEL: &str = "~/.cache/elfekky-os/ggml-tiny.bin";

pub struct VoiceListenerState {
    child: Mutex<Option<Child>>,
}

impl Default for VoiceListenerState {
    fn default() -> Self {
        Self {
            child: Mutex::new(None),
        }
    }
}

impl Drop for VoiceListenerState {
    fn drop(&mut self) {
        if let Ok(child) = self.child.get_mut() {
            if let Some(mut child) = child.take() {
                let _ = child.kill();
                let _ = child.wait();
            }
        }
    }
}

fn executable(candidates: &[&str]) -> Option<PathBuf> {
    candidates
        .iter()
        .map(PathBuf::from)
        .find(|path| path.is_file())
}

fn configured_model_for(variable: &str, fallback: &str) -> PathBuf {
    let configured = env::var(variable).ok();
    let home = env::var("HOME").ok();
    resolve_model_path(configured.as_deref(), fallback, home.as_deref())
}

fn resolve_model_path(raw: Option<&str>, fallback: &str, home: Option<&str>) -> PathBuf {
    let raw = raw.filter(|value| !value.trim().is_empty()).unwrap_or(fallback);
    if let Some(rest) = raw.strip_prefix("~/") {
        if let Some(home) = home {
            return PathBuf::from(home).join(rest);
        }
    }
    PathBuf::from(raw)
}

fn configured_model() -> PathBuf {
    configured_model_for("LOCAL_STT_MODEL", DEFAULT_MODEL)
}

fn configured_wake_model() -> PathBuf {
    configured_model_for("LOCAL_WAKE_MODEL", DEFAULT_WAKE_MODEL)
}

fn temporary_stem() -> PathBuf {
    let tick = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_nanos())
        .unwrap_or_default();
    env::temp_dir().join(format!("elfekky-os-{}-{tick}", std::process::id()))
}

fn clean_stream_line(raw: &str) -> Option<String> {
    let mut clean = String::with_capacity(raw.len());
    let mut escaping = false;
    for character in raw.chars() {
        if escaping {
            if character.is_ascii_alphabetic() {
                escaping = false;
            }
            continue;
        }
        if character == '\u{1b}' {
            escaping = true;
        } else if !character.is_control() {
            clean.push(character);
        }
    }

    let clean = clean.trim().to_owned();
    let upper = clean.to_ascii_uppercase();
    if clean.is_empty()
        || matches!(upper.as_str(), "[BLANK_AUDIO]" | "[START SPEAKING]" | "[MUSIC]")
        || upper.starts_with("WHISPER_")
        || upper.starts_with("MAIN:")
        || upper.starts_with("INIT:")
    {
        None
    } else {
        Some(clean)
    }
}

#[tauri::command]
pub fn local_voice_listener_start(
    window: Window,
    state: State<'_, VoiceListenerState>,
) -> Result<String, String> {
    let model = configured_wake_model();
    if !model.is_file() {
        return Err(format!("Whisper model not found at {}.", model.display()));
    }
    let stream_binary = executable(&[
        "/usr/local/bin/whisper-stream",
        "/opt/homebrew/bin/whisper-stream",
    ])
    .ok_or_else(|| "whisper-stream is not installed.".to_owned())?;

    let mut guard = state
        .child
        .lock()
        .map_err(|_| "The voice listener state is unavailable.".to_owned())?;
    if let Some(child) = guard.as_mut() {
        if matches!(child.try_wait(), Ok(None)) {
            return Ok("already-listening".to_owned());
        }
        let _ = child.kill();
        let _ = child.wait();
        *guard = None;
    }

    let mut child = Command::new(stream_binary)
        .arg("-m")
        .arg(model)
        .args([
            "-l", "auto",
            "--step", "1400",
            "--length", "3200",
            "--keep", "200",
            // Bound continuous wake decoding to one CPU thread; the call audio path is separate.
            "-t", "1",
            "-mt", "32",
            "-vth", "0.72",
            "-nf",
        ])
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .spawn()
        .map_err(|_| "Could not start the always-on local voice listener.".to_owned())?;
    let stdout = child
        .stdout
        .take()
        .ok_or_else(|| "Could not read the local voice listener.".to_owned())?;
    *guard = Some(child);
    drop(guard);

    thread::spawn(move || {
        for line in BufReader::new(stdout).lines().map_while(Result::ok) {
            if let Some(transcript) = clean_stream_line(&line) {
                let _ = window.emit("local-voice-transcript", transcript);
            }
        }
        let _ = window.emit("local-voice-stopped", ());
    });

    Ok("listening".to_owned())
}

#[cfg(test)]
mod tests {
    use super::{resolve_model_path, DEFAULT_MODEL, DEFAULT_WAKE_MODEL};
    use std::path::PathBuf;

    #[test]
    fn wake_listener_uses_tiny_while_configured_transcription_can_keep_base() {
        let home = Some("/Users/example");
        let wake = resolve_model_path(None, DEFAULT_WAKE_MODEL, home);
        let transcription = resolve_model_path(
            Some("~/.cache/elfekky-os/ggml-base.bin"),
            DEFAULT_MODEL,
            home,
        );

        assert_eq!(wake, PathBuf::from("/Users/example/.cache/elfekky-os/ggml-tiny.bin"));
        assert_eq!(transcription, PathBuf::from("/Users/example/.cache/elfekky-os/ggml-base.bin"));
    }
}

#[tauri::command]
pub fn local_voice_listener_stop(state: State<'_, VoiceListenerState>) -> Result<(), String> {
    let mut guard = state
        .child
        .lock()
        .map_err(|_| "The voice listener state is unavailable.".to_owned())?;
    if let Some(mut child) = guard.take() {
        let _ = child.kill();
        let _ = child.wait();
    }
    Ok(())
}

#[tauri::command]
pub fn local_transcribe(audio_base64: String, language: Option<String>) -> Result<String, String> {
    if audio_base64.len() > MAX_AUDIO_BASE64_CHARS {
        return Err("Recording is too long. Keep it under roughly 90 seconds.".to_owned());
    }
    let audio = STANDARD
        .decode(audio_base64.trim())
        .map_err(|_| "The local recording could not be decoded.".to_owned())?;
    if audio.is_empty() {
        return Err("The recording is empty. Try holding the microphone button longer.".to_owned());
    }

    let model = configured_model();
    if !model.is_file() {
        return Err(format!(
            "Whisper model not found at {}. Set LOCAL_STT_MODEL to a local ggml model.",
            model.display()
        ));
    }
    let whisper = executable(&["/usr/local/bin/whisper-cli", "/opt/homebrew/bin/whisper-cli"])
        .ok_or_else(|| "whisper-cli is not installed. Install whisper.cpp locally first.".to_owned())?;
    let ffmpeg = executable(&["/usr/local/bin/ffmpeg", "/opt/homebrew/bin/ffmpeg"])
        .ok_or_else(|| "ffmpeg is not installed. It is required to decode microphone audio.".to_owned())?;

    let stem = temporary_stem();
    let input = stem.with_extension("webm");
    let wav = stem.with_extension("wav");
    fs::write(&input, audio).map_err(|_| "Could not stage the recording locally.".to_owned())?;

    let result = (|| {
        let converted = Command::new(&ffmpeg)
            .args(["-y", "-loglevel", "error", "-i"])
            .arg(&input)
            .args(["-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le"])
            .arg(&wav)
            .output()
            .map_err(|_| "Could not start the local audio decoder.".to_owned())?;
        if !converted.status.success() {
            return Err("The microphone format could not be decoded locally.".to_owned());
        }

        let selected_language = language
            .unwrap_or_else(|| "auto".to_owned())
            .trim()
            .to_owned();
        let transcribed = Command::new(&whisper)
            .args(["-m"])
            .arg(&model)
            .args(["-f"])
            .arg(&wav)
            .args(["-l", &selected_language, "-nt", "-np"])
            .output()
            .map_err(|_| "Could not start the local Whisper runtime.".to_owned())?;
        if !transcribed.status.success() {
            return Err("Whisper could not transcribe the recording.".to_owned());
        }
        let text = String::from_utf8_lossy(&transcribed.stdout)
            .lines()
            .map(str::trim)
            .filter(|line| !line.is_empty())
            .collect::<Vec<_>>()
            .join(" ");
        if text.is_empty() {
            return Err("No speech detected. Try again closer to the microphone.".to_owned());
        }
        Ok(text)
    })();

    let _ = fs::remove_file(&input);
    let _ = fs::remove_file(&wav);
    result
}

#[tauri::command]
pub async fn local_speak(text: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || speak_blocking(text))
        .await
        .map_err(|_| "The local speech task stopped unexpectedly.".to_owned())?
}

fn speak_blocking(text: String) -> Result<String, String> {
    let text = text.trim();
    if text.is_empty() {
        return Err("There is no reply to speak.".to_owned());
    }
    if text.chars().count() > 8_000 {
        return Err("That reply is too long for local speech.".to_owned());
    }

    #[cfg(target_os = "macos")]
    {
        let is_arabic = text.chars().any(|character| {
            matches!(character as u32, 0x0600..=0x06ff | 0x0750..=0x077f | 0x08a0..=0x08ff)
        });
        let (variable, fallback) = if is_arabic {
            ("LOCAL_TTS_AR_VOICE", "Majed")
        } else {
            ("LOCAL_TTS_VOICE", "Samantha")
        };
        let voice = env::var(variable)
            .ok()
            .filter(|value| !value.trim().is_empty())
            .unwrap_or_else(|| fallback.to_owned());
        Command::new("/usr/bin/say")
            .args(["-v", voice.as_str(), text])
            .status()
            .map_err(|_| "Could not start macOS local speech.".to_owned())?
            .success()
            .then_some("Speaking with local macOS TTS.".to_owned())
            .ok_or_else(|| "macOS TTS returned an error.".to_owned())
    }

    #[cfg(not(target_os = "macos"))]
    {
        let _ = text;
        Err("Local TTS is currently wired for macOS only.".to_owned())
    }
}
