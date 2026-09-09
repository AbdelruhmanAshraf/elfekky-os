# Elfekky OS — Phase 2

## Goal
Build a reliable local command center for the 90-day system. **Notion stays the source of truth.** The desktop app is the fast interface. Jarvis is a later layer.

## Architecture
```text
Notion (truth)
  ↓
Tauri/Rust integration layer
  ↓
Domain repositories
  ↓
SQLite cache + offline mutation queue
  ↓
React desktop UI
  ↓
Agent tools (Phase 3)
  ↓
STT → Agent → TTS (Phase 4)
```

## 2.0 Foundation — this starter
- Tauri 2 + React + TypeScript.
- Premium minimal shell.
- Demo mode so UI works immediately.
- Notion token stays in Rust/.env, never in React.
- Generic data-source query + select-property update command.

## 2.1 First real vertical slice — next
Only build this until it is reliable:
1. Open app.
2. Sync Notion.
3. Show `Big 3`.
4. Show `Active` projects.
5. Complete one action.
6. Notion gets `Status = Done`.
7. App re-syncs and reflects it.

## 2.2 Local cache/offline
Add SQLite tables: `cache_actions`, `cache_projects`, `sync_state`, `pending_mutations`.
- Notion is truth.
- SQLite is cache, not a second truth.
- Offline write → queue → optimistic UI → replay when online.

## 2.3 Modules
Today → Money → Projects → واجهة → Content → Heart → Body → Review.

### Money
Cash, receivables, 250K collected progress, stable-income tracker, simple expense capture.

### واجهة
Lead → Research → PSL → VSL → Reply → Meeting → Proposal → Won. Track reply/meeting/close rates.

### Content
Ready to Shoot, Editing, Ready to Post, Business Goal, CTA.

### Heart
Quran review first; then 1 page/day from Al-Hajj. Adhkar, Duha, Witr.

### Body
Workout of the day, exercise image, sets/reps/RIR, cue, common mistake, workout logging.

### Review
Goal → Current → Gap → Experiment → Result → Worked/Failed → Adjustment → Next Experiment.

## Phase 3 — Agent tools
`get_today`, `get_big3`, `complete_action`, `create_action`, `get_money_summary`, `log_expense`, `get_active_projects`, `get_outreach_pipeline`, `get_ready_to_shoot`, `log_workout`, `get_quran_review`, `write_weekly_review`.

## Phase 4 — Jarvis
Push-to-talk → STT → Agent → tools → Notion/OS → TTS.
