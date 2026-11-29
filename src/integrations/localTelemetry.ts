import { invoke } from "@tauri-apps/api/core";

export interface OllamaTelemetry {
  reachable: boolean;
  loaded_models: string[];
}

export interface LocalTelemetry {
  captured_at: string;
  cpu_load_percent: number | null;
  memory_total_bytes: number | null;
  memory_available_bytes: number | null;
  disk_total_bytes: number | null;
  disk_free_bytes: number | null;
  ollama: OllamaTelemetry;
  llm_target: string;
  llm_model: string;
}

export function readLocalTelemetry(): Promise<LocalTelemetry> {
  return invoke<LocalTelemetry>("local_telemetry");
}
