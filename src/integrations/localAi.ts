import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

export function askLocalModel(prompt: string): Promise<string> {
  return invoke<string>("local_chat", { prompt });
}

export async function askLocalModelStream(
  prompt: string,
  onToken: (token: string) => void,
  model?: string,
): Promise<void> {
  const unlisten = await listen<string>("local-ai-token", (event) => onToken(event.payload));
  try {
    await invoke("local_chat_stream", { prompt, model: model ?? null });
  } finally {
    await unlisten();
  }
}
