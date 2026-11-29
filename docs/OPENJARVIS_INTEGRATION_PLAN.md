# OpenJarvis Integration Plan

**Project:** Elfekky OS  
**Owner:** Abdelrahman Elfekky  
**Created:** 2026-09-24  
**Status:** Phase 0 — in progress. Phase 1 spike was run early and is exploratory evidence only.

## Decision

OpenJarvis will be integrated as an optional local agent sidecar. Elfekky OS remains the product shell, Tauri/Rust security boundary, Notion source of truth, SQLite offline cache, and Gemini Live realtime voice path.

This is a selective feature integration, not a full repository merge.

## Target architecture

```text
React JARVIS HUD
        |
        v
Tauri / Rust Gateway
   |         |          |
   |         |          +--> Gemini Live: realtime voice
   |         +-------------> Notion + SQLite + offline queue
   +-----------------------> OpenJarvis local sidecar
                                  |
                                  +--> agents / skills / memory / scheduler
                                  +--> MCP -> typed Elfekky OS tools
```

## Adopt / adapt / defer

| OpenJarvis capability | Decision | Scope |
|---|---|---|
| OpenAI-compatible local API | Adopt | Sidecar chat and streaming |
| Orchestrator agent | Adopt | Long-running missions |
| Agent lifecycle/events | Adopt | Real dashboard status |
| External MCP tools | Adopt | Secure bridge to Rust tools |
| SQLite memory/FTS | Adopt | Preferences and summaries only |
| Skills | Adapt | Local allowlist first |
| Scheduled agents | Adapt | Morning briefing and monitoring |
| Telemetry/evals | Adopt | Latency, cost, errors |
| Gemini cloud engine | Evaluate | Only after spike passes |
| OpenJarvis UI | Defer | Keep custom JARVIS HUD |
| OpenJarvis voice/STT/TTS | Defer | Keep Gemini Live until Arabic benchmark passes |
| OpenJarvis Notion connector | Defer | Reuse existing Rust Notion boundary |
| Browser/code execution | Defer | High-risk, high-latency surface |
| Social channels | Defer | Not required for current missions |

## Non-negotiable boundaries

- Notion remains canonical for tasks and projects.
- SQLite remains cache/offline queue, not a second source of truth.
- OpenJarvis never receives Notion/API credentials.
- React never talks directly to OpenJarvis or Notion.
- Mutating tools require confirmation, idempotency, and audit events.
- Gemini Live remains the fast voice path; do not route every utterance through two models.
- OpenJarvis is optional. If it fails, the dashboard, Notion sync, and Gemini Live must continue working.

## Phase 0 — baseline and safety

**Goal:** preserve the current working app before integration.

- [x] Save a checkpoint for the current uncommitted work (`stash@{0}`, then restore it; working tree remains intact).
- [x] Run frontend production build/typecheck and Rust tests (3 Rust tests passed).
- [x] Record current-source debug startup and process RAM/CPU baseline (details below).
- [ ] Capture first-text/first-audio latency and visually inspect the native window. Bundled `.app` and `.dmg` are dated Sep 14, so they are not evidence for the current source.
- [ ] Rotate keys previously exposed in chat. This requires revoking/reissuing in the provider accounts; no fresh Gemini key is configured locally.
- [x] Route production secret reads through macOS Keychain; keep `.env` limited to debug builds and sync its configured secrets into Keychain without logging values.
- [x] Remove bundled-app dependency on a Desktop-folder `.env` path.
- [ ] Run the local credential sync after compromised provider keys are rotated and replacements are entered locally. The API values were not read or printed during this change.
- [ ] Add Apache-2.0 attribution/notice before distributing adapted code (deferred: no OpenJarvis source has been copied into this project).

**Exit gate:** production app opens without a white screen or Desktop permission prompt. Release configuration compiles. The current source has launched in debug/mock mode and its Vite page responds, but this does not prove a production launch or visually confirm the native window; gate remains pending.

### Phase 0 current report

- [x] Reversible Git checkpoint created and the working tree restored unchanged.
- [x] `npm run build` passed.
- [x] `cargo test` passed after the wake-model split: 3 passed, 0 failed.
- [x] `git diff --check` passed.
- [x] Secret-pattern scan of tracked source/docs/examples returned no matches. `.env` is ignored and was not read or included in the checkpoint.
- [x] Release configuration compiles with Keychain-only credential reads and no `.env` loading.
- [x] Mock-mode browser preview renders the dashboard; browser-only voice activation now reports that desktop is required instead of crashing on a missing Tauri bridge.
- [x] Launched the current Tauri source with `VITE_USE_MOCK=true` and blank API-key environment values; credential sync reported 0 stored, 2 absent, 0 failed. No exposed key was loaded or sent.
- [x] Before the mock-mode guard, confirmed Tauri and `whisper-stream` both launched; the UI endpoint returned HTTP 200. After the guard, the listener exited as intended while Tauri/UI stayed available.
- [x] Read-only inspection of a temporary copy of the Notion queue database found no queued mutations; the source DB was not modified.
- [x] Split the always-on wake listener to the tiny model (`LOCAL_WAKE_MODEL`, ~74 MB on disk) while keeping `LOCAL_STT_MODEL` for full transcription. Test covers both paths.
- [x] Captured pre-fix debug/mock samples on 2026-09-24: Tauri ~62–64 MiB RSS / ~8–10% CPU; `whisper-stream` tiny ~162 MiB RSS / ~231–245% CPU. This showed the demo was running continuous transcription unnecessarily.
- [x] Guarded mock mode: it now stops/skips the local wake listener and blocks live-call startup with a clear setup message. After Vite hot reload, `whisper-stream` exited, Tauri stayed alive, and the UI endpoint still returned HTTP 200; `npm run build` passed.
- [x] Bounded wake inference to one CPU thread. On the same 11-second Whisper JFK sample, `-t 2` took 1.99 s wall / 4.23 CPU s (~213% average CPU); `-t 1` took 2.94 s / 3.53 CPU s (~120%) with the same transcript. This is an offline comparison, not an end-to-end wake-latency result.
- [x] Isolated GPU check on this MacBookPro15,1 (Intel UHD 630 + Radeon Pro 555X): installed Homebrew Whisper 1.9.2 exposed CPU/BLAS only. A temporary Metal build loaded the Radeon backend, but the same 11-second JFK WAV took 1.99 s on the installed CPU build vs 24.61 s on Metal; Metal returned only punctuation with an invalid 30-second timestamp. GPU build rejected for app use.
- [ ] Live-mode wake listening still uses continuous Whisper transcription. One-thread mode is configured, but microphone CPU and end-to-end wake-to-first-audio latency remain unverified. The stock Whisper `--step 0` VAD mode was reviewed and rejected as a drop-in: v1.9.2 checks speech in 2-second windows, then transcribes a configured audio window, and changes stdout into timestamped blocks that the current parser would forward as if they were transcripts. Build/measure a short-cadence VAD gate with audio pre-roll, or validate a dedicated detector against Egyptian Arabic and English, before switching. Metal is not a viable shortcut on this hardware.
- [x] Reviewed the matching [whisper.cpp v1.9.2 stream implementation](https://github.com/ggml-org/whisper.cpp/blob/v1.9.2/examples/stream/stream.cpp): its VAD mode polls every 2 seconds and emits `### Transcription …` blocks with timestamps. Not enabled: that cadence conflicts with the real-time target, and the current line parser does not understand those blocks. Idle CPU and wake latency for this mode were not claimed or measured.
- [x] Migrated Gemini Live from the legacy 3.1 preview model and v1alpha socket to stable Gemini 3.8 Live and the documented v1beta WebSocket. A stale 3.1 model override is normalized to 3.8; the setup omits thinking-level fields. Rust tests and `cargo check --release` pass. The session still needs a fresh key and live first-audio test.
- [x] Gate microphone startup on Google's `setupComplete` response, with a 12-second timeout and safe setup errors. The previous client returned “live” immediately after sending setup, so the UI could begin streaming before the server accepted the session. Added handshake regression tests; Rust tests now total 8 passing and the frontend production build passes. Live confirmation still requires a fresh key.
- [ ] Rotate exposed Gemini and TokenRouter credentials, then enter fresh credentials locally and run credential sync. Do not paste replacement keys into chat.
- [ ] With fresh credentials, verify first text and first audio; visually inspect the native app, then capture startup/first-response latency. Current run is mock-only and no native visual check was available.
- [ ] OpenJarvis license notice remains deferred until source is adopted.
- [ ] Disk has about 18 GB free; existing `src-tauri/target` is about 6.7 GB.

## Phase 1 — compatibility spike

**Goal:** prove OpenJarvis can run in isolation with a supported Gemini path and stable streaming, without changing Elfekky OS runtime.

### Work

- [x] Clone OpenJarvis shallowly into a temporary isolated directory.
- [x] Pin the tested commit in this document.
- [x] Verify required local runtimes (`python`, `uv`, Rust extension prerequisites).
- [x] Install only the server/cloud/MCP-related extras in the isolated environment.
- [x] Start on `127.0.0.1` with a non-default port and a generated local auth key.
- [x] Verify `/health`.
- [x] Verify `/v1/info` and `/v1/models`.
- [x] Verify non-streaming chat with an isolated stub engine.
- [x] Verify streaming chat/SSE with an isolated stub engine.
- [x] Verify agent events WebSocket handshake/auth.
- [ ] Verify live Gemini generation using a fresh key supplied through the environment only.
- [x] Capture warm import and environment size; cold model latency remains pending live credentials.
- [x] Confirm shutdown leaves no orphan process.

### Explicit non-goals

- No changes to React UI.
- No changes to Gemini Live.
- No Notion calls from OpenJarvis.
- No Ollama/model download.
- No public network binding.
- No production packaging.

### Exit gate

Phase 1 is **PASS** only when:

- [x] Sidecar starts on localhost.
- [x] Health endpoint returns success.
- [ ] Gemini-compatible live request succeeds.
- [x] Streaming delivers incremental output through the server contract.
- [x] No legacy model is silently selected.
- [x] Sidecar can stop cleanly.
- [ ] Performance is acceptable for production integration; current environment is too large until packaging is reduced.

### Phase 1 evidence

- Tested commit: `309a4f1044ccfb2032264832a31fef2f1d314586`.
- Runtime: macOS `x86_64`; system Python 3.11; `uv` selected CPython 3.12 for the isolated environment; Rust/Cargo available.
- Installation: server + Google extras completed; isolated environment reached about `341 MB` before Rust build artifacts.
- Warm import: about `3.4s` with `uv run`.
- Contract test: `120 passed` in the selected upstream server/cloud tests; upstream emitted `117` deprecation warnings.
- Stub contract: `/health` 200, `/v1/info` 200, `/v1/models` 200, non-streaming chat 200, SSE `text/event-stream`, and authenticated `/v1/agents/events` WebSocket handshake all passed.
- Dummy-key server: started on localhost with explicit model `gemini-3.8-flash`, reported engine `multi`, and stopped cleanly. No old model fallback was observed.
- Live Gemini request: not run because no Gemini key exists in the project environment. The earlier no-key run failed closed with `No inference engine available` instead of selecting an old provider.
- Rust extension: `openjarvis_rust` build was attempted, but compilation exhausted the machine's remaining disk space. The temporary 881 MB spike directory was removed afterward. This is a packaging/environment blocker, not a project source change.

### Phase 1 result

**EXPLORATORY CONDITIONAL PASS; RUN OUT OF ORDER.** The API/server/streaming contract is viable for a sidecar. Phase 0 remains the active phase, so Phase 1 is not an integration approval. Do not begin Tauri integration until Phase 0 is passed, a fresh Gemini key is configured through secure local storage, and the Rust extension packaging strategy is resolved. The temporary clone was removed; the isolated spike itself made no project-code changes.

## Phase 2 — Tauri sidecar lifecycle

**Goal:** Tauri owns sidecar lifecycle and exposes a safe typed gateway.

Planned files:

- `src-tauri/src/openjarvis.rs`
- `src-tauri/src/openjarvis_process.rs`
- `src-tauri/src/openjarvis_client.rs`
- `src/integrations/openjarvis.ts`

Tasks:

- [ ] Discover/configure a sidecar without hardcoded global ports.
- [ ] Generate per-session localhost auth token.
- [ ] Add start/stop/restart/status commands.
- [ ] Add timeout, cancellation, and crash recovery.
- [ ] Forward sanitized logs/status events to React.
- [ ] Add feature flag `openjarvis_core`.

**Exit gate:** disabling or crashing OpenJarvis does not crash Elfekky OS.

## Phase 3 — text agent MVP

**Goal:** Command Console can use an OpenJarvis agent with streaming and fallback.

- [ ] Route chat through the Rust gateway.
- [ ] Stream tokens/events to React.
- [ ] Add cancel support.
- [ ] Add conversation/session identity.
- [ ] Add Egyptian Arabic system prompt.
- [ ] Keep direct Gemini fallback while the sidecar is unavailable.
- [ ] Add feature flag `openjarvis_chat`.

**Exit gate:** mixed Arabic/English conversation streams without UI freeze or duplicate responses.

## Phase 4 — Elfekky MCP tool bridge

**Goal:** OpenJarvis agents can use typed, permissioned Elfekky OS tools.

### Read-only tools first

- [ ] `get_today`
- [ ] `get_big3`
- [ ] `get_active_projects`
- [ ] `get_money_summary`
- [ ] `get_outreach_pipeline`
- [ ] `get_ready_to_shoot`
- [ ] `get_quran_review`

### Mutating tools second

- [ ] `complete_action`
- [ ] `create_action`
- [ ] `log_expense`
- [ ] `log_workout`
- [ ] `write_weekly_review`

Required controls:

- [ ] Confirmation before writes.
- [ ] Idempotency key per mutation.
- [ ] Existing offline queue reuse.
- [ ] Rust-only credential access.
- [ ] Tool timeout and cancellation.
- [ ] Audit event with redacted arguments.
- [ ] Feature flags `openjarvis_read_tools` and `openjarvis_write_tools`.

**Exit gate:** one read tool and one confirmed write tool work end-to-end through Notion/cache.

## Phase 5 — real agent dashboard

**Goal:** replace hardcoded agent cards with real state.

- [ ] Agent list/status from runtime.
- [ ] Started/finished timestamps.
- [ ] Current tool/activity.
- [ ] Measured latency.
- [ ] Real task count.
- [ ] Cancel/pause action.
- [ ] Failure details.
- [ ] Connect `ActiveAgentsPanel`, `LiveIntelligenceFeed`, `MissionTimeline`, and `JarvisAgentModal`.

**Exit gate:** UI never displays `active` without a real run.

## Phase 6 — memory

**Goal:** durable assistant context without duplicating Notion truth.

- [ ] Use SQLite FTS first.
- [ ] Store preferences, confirmed decisions, summaries, and experiment results.
- [ ] Do not store raw voice by default.
- [ ] Add memory preview, delete, and disable controls.
- [ ] Add retention/redaction rules.
- [ ] Add feature flag `openjarvis_memory`.

**Exit gate:** memory survives restart and can be deleted by the user.

## Phase 7 — skills

**Goal:** useful repeatable workflows with controlled scope.

Initial skills:

- [ ] `daily-prioritizer`
- [ ] `outreach-researcher`
- [ ] `weekly-review`

Controls:

- [ ] Local allowlist.
- [ ] Pinned versions.
- [ ] Manual review before activation.
- [ ] No automatic remote skill installation.

## Phase 8 — scheduled missions

**Goal:** useful proactive behavior.

- [ ] Morning briefing from real data.
- [ ] Cash-critical signal.
- [ ] Overdue/pending task signal.
- [ ] Outreach follow-up monitor.
- [ ] Start with app-open scheduling.
- [ ] Add macOS LaunchAgent only after stability proof.

## Phase 9 — voice/tool delegation

**Goal:** voice commands trigger actions without sacrificing realtime behavior.

- [ ] Keep Gemini Live for STT, conversation, and audio response.
- [ ] Add typed tool declarations for quick actions.
- [ ] Send long jobs to OpenJarvis through `delegate_mission`.
- [ ] Stream mission progress back into Gemini Live/UI.
- [ ] Add interruption and cancellation.
- [ ] Benchmark Egyptian Arabic wake/transcription/response.

Target metrics:

- First audio: `< 1.5s` median.
- Local read tool: `< 500ms` target.
- Wake-to-command: `< 500ms` after utterance ends.
- Interrupted audio stops immediately.

## Phase 10 — connectors

Only after core tools are stable:

- [ ] Google Calendar.
- [ ] Gmail read-only.
- [ ] Google Tasks if needed.
- [ ] Drive/research.
- [ ] Weather.

Each connector gets separate permission, tests, and feature flag.

## Phase 11 — production packaging

- [ ] Build a self-contained sidecar per macOS architecture.
- [ ] Bundle through Tauri external binaries.
- [ ] Codesign and notarize.
- [ ] Store app data in Application Support.
- [ ] Add first-run health/setup screen.
- [ ] Verify clean uninstall and rollback.
- [ ] Ship a version manifest for sidecar compatibility.

## Testing checklist

- [ ] React build/typecheck.
- [ ] Rust tests.
- [ ] OpenJarvis endpoint contract tests.
- [ ] MCP schema/dispatch tests.
- [ ] Confirmation/idempotency tests.
- [ ] Offline queue replay.
- [ ] Sidecar crash/restart.
- [ ] Gemini failure/fallback.
- [ ] Arabic/Egyptian voice corpus.
- [ ] Barge-in/cancel.
- [ ] Memory persistence/deletion.
- [ ] Secret scan.
- [ ] Loopback-only network test.
- [ ] RAM/CPU/latency report.
- [ ] macOS packaging test.

## Definition of done

- [ ] App opens without white screen.
- [ ] OpenJarvis starts/stops automatically.
- [ ] Agent cards show real runtime state.
- [ ] JARVIS reads Notion through typed tools.
- [ ] Writes require confirmation.
- [ ] Memory persists and is deletable.
- [ ] At least one skill works end-to-end.
- [ ] Morning briefing uses real data.
- [ ] Voice remains realtime and handles Arabic commands.
- [ ] No secret is shipped in frontend/logs.
- [ ] OpenJarvis failure does not disable the app.
- [ ] Latency and resource report is attached.

## References

- [OpenJarvis repository](https://github.com/open-jarvis/OpenJarvis)
- [OpenJarvis architecture](https://open-jarvis.github.io/OpenJarvis/architecture/overview/)
- [OpenJarvis API server](https://open-jarvis.github.io/OpenJarvis/deployment/api-server/)
- [OpenJarvis MCP external servers](https://open-jarvis.github.io/OpenJarvis/user-guide/mcp-external-servers/)
- [OpenJarvis tools](https://open-jarvis.github.io/OpenJarvis/user-guide/tools/)
- [OpenJarvis security](https://open-jarvis.github.io/OpenJarvis/user-guide/security/)
- [Elfekky OS master brief](../PROJECT_MASTER.md)
- [Elfekky OS security rules](SECURITY.md)
