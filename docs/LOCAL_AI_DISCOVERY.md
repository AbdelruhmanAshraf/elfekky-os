# Local AI Discovery

Read-only discovery run. No model downloaded, nothing installed, no other file modified.
Date: 2026-09-08. All commands below were actually run on this machine.

## 1. Summary Verdict (3 lines)

1. **FOUND.** A local model is installed and served by **Ollama** at `~/.ollama/models`, tagged **`gemma4:e4b`** (8.9 GB on disk).
2. **What it actually is:** Ollama reports it as family `gemma4`, `parameter_size` **8.0B**, GGUF, quantization **Q4_K_M**, capabilities `completion, tools, thinking`. The `gemma4` label is Ollama's own family string; treat "Gemma 4" as UNVERIFIED against Google's public naming (see the accuracy note below).
3. **Usable? Yes.** Smoke test succeeded: the Ollama daemon started, `/api/tags` answered, and a generate call returned the word `ok` (HTTP 200) at roughly **14.4 tok/s** on this Intel CPU.

### Accuracy note on the "Gemma 4" name
Google's publicly released families are **Gemma / Gemma 2 / Gemma 3 / Gemma 3n** — there is **no official "Gemma 4"** at time of writing. The artifact here self-identifies as `gemma4:e4b` in the Ollama manifest and config blob, and `requires: 0.20.0`. The `e4b` tag strongly echoes Gemma **3n's** `e4b` ("effective 4B") naming. So this is **either a very new / pre-release build or a re-tagged model**; the files say `gemma4`, but that is a runtime label, not a confirmed Google product name. Flagged as a **naming mismatch — do not assume it is a genuine "Gemma 4".**

## 2. Hardware

| Field | Value | Command |
|---|---|---|
| Architecture | **x86_64 — Intel, NOT Apple Silicon** | `uname -m` |
| Model | MacBook Pro (MacBookPro15,1) | `system_profiler SPHardwareDataType` |
| CPU | 6-Core Intel Core i7 @ 2.6 GHz (Hyper-Threading on) | same |
| Total RAM | **16 GB** | same |
| macOS | 15.7.9 (build 24G830) | `sw_vers` |
| Free RAM (approx) | Pages free ~170,457 × 4 KB ≈ **0.65 GB free**, +inactive ~1,348,797 × 4 KB ≈ 5.1 GB reclaimable | `vm_stat` |
| Disk (/) | 466Gi total, **15Gi available**, 42% used | `df -h /` |

**Implication:** No GPU/Metal acceleration path for Apple Silicon here — this is a CPU-only Intel machine with 16 GB RAM and only ~15 GB free disk. An 8B Q4_K_M model (~8.9 GB) runs but is memory-heavy for a 16 GB machine; expect CPU-speed throughput (the ~14 tok/s observed).

## 3. Runtimes Detected

| Runtime | Present | Path / Version | Command |
|---|---|---|---|
| ollama | **YES** | `/usr/local/bin/ollama`, client **0.32.5** | `command -v ollama`, `ollama --version` |
| llama-server | no | — | `command -v llama-server` |
| llama-cli | no | — | `command -v llama-cli` |
| lms | no | — | `command -v lms` |
| lmstudio | no | — | `command -v lmstudio` |
| mlx_lm.generate | no | — | `command -v mlx_lm.generate` |
| python `import mlx` | UNVERIFIED (not confirmed; MLX is Apple-Silicon-only and this is Intel, so not applicable) | — | `python3 -c 'import mlx'` |

Only **Ollama** is installed as an LLM runtime. Note the manifest says `requires: 0.20.0` and the client is 0.32.5, so the version is compatible.

## 4. Model Artifacts

| Item | Value |
|---|---|
| Ollama tag | `gemma4:e4b` (ID `c6eb396dbd59`) |
| Manifest path | `~/.ollama/models/manifests/registry.ollama.ai/library/gemma4/e4b` |
| Model blob | `~/.ollama/models/blobs/sha256-4c27e0f5b5adf02ac956c7322bd2ee7636fe3f45a8512c9aba5385242cb6e09a` |
| Real size (`du -sh`) | **8.9 GB** (blob), Ollama reports 9.6 GB logical |
| Total `~/.ollama/models` | **8.9 GB** |
| Format | GGUF |
| Quantization | **Q4_K_M** |
| Parameter size | 8.0B (per Ollama `details`) |
| Family | `gemma4` |
| Capabilities | `completion`, `tools`, `thinking` |
| Sampling params blob | `{"temperature":1,"top_k":64,"top_p":0.95}` |

Config blob verbatim: `{"model_format":"gguf","model_family":"gemma4","model_type":"8.0B","file_type":"Q4_K_M","renderer":"gemma4","parser":"gemma4","requires":"0.20.0",...}`

**Other model-adjacent files found (NOT the Gemma LLM — do not confuse):**
- `~/.cache/huggingface/hub/models--Systran--faster-whisper-tiny.en` — Whisper STT (speech), not an LLM.
- `~/.cache/huggingface/hub/models--sentence-transformers--paraphrase-multilingual-MiniLM-L12-v2` — sentence-embedding model (`model.safetensors`), not an LLM.
- `~/Documents/Archive/.../Code_Development/*gemma*.py` and Python `transformers/models/gemma*` — these are **transformers library source files**, not weights.
- `~/Library/.../Google/Chrome/OptimizationGuideModelsManifest/.../*gemma4*_solution_config.binarypb` — **Chrome's built-in on-device config manifests**, not usable weights and unrelated to your Ollama install.
- LM Studio: **absent** (`~/Library/Application Support/LM Studio` and `~/.lmstudio` do not exist).

## 5. Local OpenAI-Compatible Endpoint Status

| Endpoint | At discovery | Notes |
|---|---|---|
| Ollama `http://127.0.0.1:11434/api/tags` | **NO answer initially** (daemon not running) | Started with `ollama serve`; then answered and listed `gemma4:e4b`. |
| LM Studio `http://127.0.0.1:1234/v1/models` | No answer | LM Studio not installed. |
| Other listeners: `127.0.0.1:5476` | Kiro Crew dashboard (returned an HTML "Sign in required" page) — **not an LLM endpoint**. |
| Other listeners: `127.0.0.1:8765` | A Python HTTP server (returned a 501 for GET) — **not an OpenAI-compatible LLM endpoint**. |

Ollama also exposes an **OpenAI-compatible** surface at `http://127.0.0.1:11434/v1` (chat/completions, models) once the daemon is running. The daemon is **not auto-running** — it had to be started manually for the test.

## 6. Smoke-Test Result

- Started daemon: `ollama serve` (background). `/api/tags` then returned `gemma4:e4b`.
- Generate call: `POST /api/generate {"model":"gemma4:e4b","prompt":"Reply with the single word: ok","num_predict":8}`
- Result: **HTTP 200**, `response: "ok"`.
- Timing: total request **14.9 s** (includes cold model load into RAM). `eval_count=2`, `eval_duration≈0.139 s` → **≈14.4 tokens/sec** generation.
- Peak RSS: **UNVERIFIED** — `ps` is blocked in this sandbox (`Operation not permitted`), so memory usage could not be measured. Expect it to be near the model size (~8–9 GB resident) on a 16 GB machine.

Exact commands run (representative):
```
uname -m
sw_vers
system_profiler SPHardwareDataType | head -20
vm_stat | head -6 ; df -h / | tail -1
command -v ollama && ollama --version
ollama list
cat ~/.ollama/models/manifests/registry.ollama.ai/library/gemma4/e4b
cat ~/.ollama/models/blobs/sha256-f0988ff5...   # config blob
du -sh ~/.ollama/models
curl -s http://127.0.0.1:11434/api/tags
curl -s http://127.0.0.1:11434/api/generate -d '{"model":"gemma4:e4b","prompt":"Reply with the single word: ok","stream":false,"options":{"num_predict":8}}'
```

## 7. Recommended `LocalLlmProvider` Adapter Boundary

**Talk to an OpenAI-compatible localhost endpoint. Do NOT couple the app to the Ollama CLI or to one runtime.**

Reasons:
- Ollama already speaks the **OpenAI Chat Completions** protocol at `/v1`. Coding against that generic contract means the app keeps working if the user later switches to LM Studio, llama-server, or a hosted gateway — only the base URL/model id change, not the code.
- Shelling out to `ollama run` couples you to CLI output formatting, gives no token/usage metadata, and dies the moment the runtime changes. An HTTP client to `/v1/chat/completions` is stable, testable, and mockable.
- Keeps a clean seam for tests: point `LocalLlmProvider` at a stub server.

Concrete values to use:
- **Base URL:** `http://127.0.0.1:11434/v1`
- **Model id:** `gemma4:e4b`
- **API key:** any non-empty placeholder (Ollama ignores it; the OpenAI SDK requires the field).
- **Health check before use:** GET `http://127.0.0.1:11434/api/tags` (or `/v1/models`) — treat a non-200 as "daemon not running" and surface a clear "start Ollama" message rather than hanging.
- **Config surface:** make base URL and model id **env/config values** (e.g. `LOCAL_LLM_BASE_URL`, `LOCAL_LLM_MODEL`), never hardcoded, so a future move to LM Studio (`http://127.0.0.1:1234/v1`) is a config change only.

Caveat to design around: the daemon is **not always running** and the machine is a 16 GB Intel with ~15 GB free disk — the adapter should handle cold-start latency (first call ~15 s here) and a "not running / out of memory" path gracefully.

## 8. NOT DONE YET (Phase 3 material)

- **No agent work performed.** No agent, tool-calling loop, or orchestration was built or wired.
- **No voice work performed.** The `faster-whisper-tiny.en` model was only *noticed*; nothing was integrated.
- **No app integration.** No `LocalLlmProvider` was written — Section 7 is a recommendation only.
- **Nothing installed or downloaded.** No models pulled, no packages installed, no runtime changed.
- This document is **discovery only**. Wiring the provider, the agent layer, and voice are **Phase 3**.
- **Zero paid APIs** were used or proposed anywhere in this work.

### Items marked UNVERIFIED
- Whether the model is genuinely Google "Gemma 4" (files say `gemma4`; no official Gemma 4 exists publicly — likely re-tagged or pre-release).
- Peak RSS during inference (`ps` blocked in sandbox).
- `python import mlx` result (not applicable on Intel; not confirmed installed).
