//! Small, local-only system probes for the Phase 2.4 dashboard.
//!
//! No external telemetry service is used. macOS command-line probes provide
//! CPU load, memory and disk figures; Ollama is checked over loopback only.

use reqwest::Client;
use serde::Serialize;
use serde_json::Value;
use std::{env, process::Command, time::Duration};

#[derive(Debug, Serialize)]
pub struct OllamaTelemetry {
    pub reachable: bool,
    pub loaded_models: Vec<String>,
}

#[derive(Debug, Serialize)]
pub struct LocalTelemetry {
    pub captured_at: String,
    pub cpu_load_percent: Option<f64>,
    pub memory_total_bytes: Option<u64>,
    pub memory_available_bytes: Option<u64>,
    pub disk_total_bytes: Option<u64>,
    pub disk_free_bytes: Option<u64>,
    pub ollama: OllamaTelemetry,
    pub llm_target: String,
    pub llm_model: String,
}

fn llm_config() -> (String, String) {
    let base_url = env::var("LOCAL_LLM_BASE_URL")
        .ok()
        .filter(|value| !value.trim().is_empty())
        .unwrap_or_else(|| "https://generativelanguage.googleapis.com/v1beta/openai/".to_owned());
    let model = env::var("LOCAL_LLM_MODEL")
        .ok()
        .filter(|value| !value.trim().is_empty())
        .unwrap_or_else(|| "gemini-3.8-flash".to_owned());
    let target = if base_url.contains("generativelanguage.googleapis.com") {
        "GEMINI"
    } else {
        "OLLAMA"
    };
    (target.to_owned(), model)
}

fn command_output(command: &str, args: &[&str]) -> Option<String> {
    let output = Command::new(command).args(args).output().ok()?;
    if !output.status.success() {
        return None;
    }
    String::from_utf8(output.stdout).ok()
}

fn sysctl_value(key: &str) -> Option<String> {
    command_output("sysctl", &["-n", key]).map(|value| value.trim().to_owned())
}

fn cpu_load_percent() -> Option<f64> {
    let load = sysctl_value("vm.loadavg")?
        .trim_matches(|c| c == '{' || c == '}' || c == ' ')
        .split_whitespace()
        .next()?
        .parse::<f64>()
        .ok()?;
    let cores = sysctl_value("hw.ncpu")?.parse::<f64>().ok()?.max(1.0);
    Some((load / cores * 100.0).clamp(0.0, 100.0))
}

fn memory_bytes() -> (Option<u64>, Option<u64>) {
    let total = sysctl_value("hw.memsize").and_then(|value| value.parse::<u64>().ok());
    let Some(stats) = command_output("vm_stat", &[]) else {
        return (total, None);
    };
    let page_size = stats
        .lines()
        .find_map(|line| line.split_once("page size of "))
        .and_then(|(_, value)| value.split_whitespace().next())
        .and_then(|value| value.parse::<u64>().ok())
        .unwrap_or(4096);

    let pages = |name: &str| -> u64 {
        stats
            .lines()
            .find(|line| line.starts_with(name))
            .and_then(|line| line.split(':').nth(1))
            .and_then(|value| value.trim().trim_end_matches('.').parse::<u64>().ok())
            .unwrap_or(0)
    };

    let available = (pages("Pages free") + pages("Pages inactive") + pages("Pages speculative"))
        .saturating_mul(page_size);
    (total, total.map(|value| available.min(value)))
}

fn disk_bytes() -> (Option<u64>, Option<u64>) {
    let Some(output) = command_output("df", &["-kP", "/"]) else {
        return (None, None);
    };
    let Some(line) = output.lines().nth(1) else {
        return (None, None);
    };
    let fields = line.split_whitespace().collect::<Vec<_>>();
    let total = fields.get(1).and_then(|value| value.parse::<u64>().ok()).map(|value| value.saturating_mul(1024));
    let free = fields.get(3).and_then(|value| value.parse::<u64>().ok()).map(|value| value.saturating_mul(1024));
    (total, free)
}

async fn ollama() -> OllamaTelemetry {
    let client = match Client::builder().timeout(Duration::from_secs(2)).build() {
        Ok(client) => client,
        Err(_) => return OllamaTelemetry { reachable: false, loaded_models: vec![] },
    };

    let response = match client.get("http://127.0.0.1:11434/api/ps").send().await {
        Ok(response) if response.status().is_success() => response,
        _ => return OllamaTelemetry { reachable: false, loaded_models: vec![] },
    };

    let body = response.json::<Value>().await.ok();
    let loaded_models = body
        .as_ref()
        .and_then(|value| value.get("models"))
        .and_then(Value::as_array)
        .map(|models| {
            models
                .iter()
                .filter_map(|model| model.get("name").and_then(Value::as_str).map(str::to_owned))
                .collect()
        })
        .unwrap_or_default();

    OllamaTelemetry { reachable: true, loaded_models }
}

#[tauri::command]
pub async fn local_telemetry() -> Result<LocalTelemetry, String> {
    let (memory_total_bytes, memory_available_bytes) = memory_bytes();
    let (disk_total_bytes, disk_free_bytes) = disk_bytes();
    let (llm_target, llm_model) = llm_config();

    Ok(LocalTelemetry {
        captured_at: chrono_like_now(),
        cpu_load_percent: cpu_load_percent(),
        memory_total_bytes,
        memory_available_bytes,
        disk_total_bytes,
        disk_free_bytes,
        ollama: ollama().await,
        llm_target,
        llm_model,
    })
}

fn chrono_like_now() -> String {
    // Keep the dependency surface small: ISO timestamps are only used for the
    // UI freshness label, not for ordering or persistence.
    command_output("date", &["-u", "+%Y-%m-%dT%H:%M:%SZ"])
        .unwrap_or_else(|| "unknown".to_owned())
        .trim()
        .to_owned()
}
