# Elfekky OS

## Start
Copy these files into your empty Desktop folder, then:

```bash
cd ~/Desktop/"Elfekky OS"
npm install
cp .env.example .env
npm run tauri dev
```

It starts in **Demo mode** (`VITE_USE_MOCK=true`). `.env` is for development;
debug startup syncs configured API secrets into macOS Keychain without logging
their values. Release builds never read `.env`.

## Connect Notion
Create a Notion integration and give it access to the OS databases. For local
development, edit `.env`:

```bash
NOTION_API_KEY=secret_your_token
VITE_USE_MOCK=false
```

Restart `npm run tauri dev`.

For a release build, add a generic password in **Keychain Access** for each
credential: service `dev.elfekky.os`, account `NOTION_API_KEY` or
`LOCAL_LLM_API_KEY`, and the corresponding secret as its password.

First target only: **Big 3 → complete action → Notion Status=Done → UI refreshes.**

Read `docs/PHASE_2_PLAN.md`.

## Local AI references

The command console uses Gemini 3.8 streaming. The voice call uses Gemini Live
audio-to-audio so Arabic transcription, response generation, and speech happen
in one low-latency stream instead of waiting for a full STT → LLM → TTS turn.

- [whisper.cpp](https://github.com/ggml-org/whisper.cpp) — local speech-to-text runtime.
- [faster-whisper models](https://huggingface.co/collections/Systran/faster-whisper) — STT model collection.

The current workspace uses Gemini 3.8 for mission responses and
`gemini-3.8-live` for the low-latency voice call. The command console has no
OS tools yet.

For the current remote streaming route, set
`LOCAL_LLM_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/`,
`LOCAL_LLM_MODEL=gemini-3.8-flash`, and `LOCAL_LLM_API_KEY` in `.env` while in
development. Release builds read the key from macOS Keychain. Gemini is called
through Google's OpenAI-compatible endpoint; the key is read by Rust only and
never shipped to the frontend.

Voice setup on macOS:

- The always-on wake listener uses `/usr/local/bin/whisper-stream` with the
  smaller `LOCAL_WAKE_MODEL` (tiny by default) only to detect “Hey Jarvis” / “يا
  جيرفس”. The console microphone keeps its separate `LOCAL_STT_MODEL` (base in
  the example) for better transcription accuracy.
- Once the call opens, microphone PCM streams to Gemini Live and returned PCM
  audio plays immediately. `GEMINI_LIVE_MODEL` controls the Live model (the
  legacy `gemini-3.1-flash-live-preview` setting is upgraded automatically).
- The console microphone button still uses local Whisper; configure
  `LOCAL_STT_MODEL` if the model lives elsewhere. Configure `LOCAL_WAKE_MODEL`
  separately if you want a different wake-listener speed/accuracy tradeoff.
