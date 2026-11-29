import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";

export function transcribeLocalAudio(audioBase64: string, language = "auto"): Promise<string> {
  return invoke<string>("local_transcribe", { audioBase64, language });
}

export function speakLocalText(text: string): Promise<string> {
  return invoke<string>("local_speak", { text });
}

export function startLocalVoiceListener(): Promise<string> {
  return invoke<string>("local_voice_listener_start");
}

export function stopLocalVoiceListener(): Promise<void> {
  return invoke<void>("local_voice_listener_stop");
}

export function onLocalVoiceTranscript(handler: (transcript: string) => void): Promise<UnlistenFn> {
  return listen<string>("local-voice-transcript", (event) => handler(event.payload));
}
