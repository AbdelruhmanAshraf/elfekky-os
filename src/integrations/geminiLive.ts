import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";

export type GeminiLiveHandlers = {
  onAudio: (base64Pcm: string) => void;
  onInput: (text: string) => void;
  onOutput: (text: string) => void;
  onError: (message: string) => void;
};

export async function subscribeGeminiLive(handlers: GeminiLiveHandlers): Promise<UnlistenFn> {
  const unlisteners = await Promise.all([
    listen<string>("gemini-live-audio", (event) => handlers.onAudio(event.payload)),
    listen<string>("gemini-live-input", (event) => handlers.onInput(event.payload)),
    listen<string>("gemini-live-output", (event) => handlers.onOutput(event.payload)),
    listen<string>("gemini-live-error", (event) => handlers.onError(event.payload)),
  ]);
  return () => {
    for (const unlisten of unlisteners) unlisten();
  };
}

export function startGeminiLive(): Promise<string> {
  return invoke<string>("gemini_live_start");
}

export function sendGeminiLiveAudio(audioBase64: string): Promise<void> {
  return invoke<void>("gemini_live_send_audio", { audioBase64 });
}

export function sendGeminiLiveText(text: string): Promise<void> {
  return invoke<void>("gemini_live_send_text", { text });
}

export function stopGeminiLive(): Promise<void> {
  return invoke<void>("gemini_live_stop");
}
