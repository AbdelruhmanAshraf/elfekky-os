# Elfekky OS

## Start
Copy these files into your empty Desktop folder, then:

```bash
cd ~/Desktop/"Elfekky OS"
npm install
cp .env.example .env
npm run tauri dev
```

It starts in **Demo mode** (`VITE_USE_MOCK=true`).

## Connect Notion
Create a Notion integration, give it access to the OS databases, then edit `.env`:

```bash
NOTION_API_KEY=secret_your_token
VITE_USE_MOCK=false
```

Restart `npm run tauri dev`.

First target only: **Big 3 → complete action → Notion Status=Done → UI refreshes.**
Do not build Money/Voice/Jarvis until this vertical slice is reliable.

Read `docs/PHASE_2_PLAN.md`.
