# Security

## Rules

- Never create `VITE_NOTION_API_KEY`. The `VITE_` prefix makes Vite inline the value
  into the client bundle.
- Production secrets (`NOTION_API_KEY` and `LOCAL_LLM_API_KEY`) live in macOS
  Keychain and are read **only** by Rust. The frontend calls Tauri commands;
  Rust adds the authorization data.
- `.env` is gitignored. So is `imports/`, which holds extracted third-party archives.
- Notion **data source IDs are not secrets** (master brief §13) and are allowed in the
  frontend bundle.
- `.env` is read only by debug/development builds. On debug startup, configured
  secrets are synced into macOS Keychain without logging their values; the file
  remains intact as a local development fallback. Release builds do not load or
  probe `.env` and use Keychain only.
- Keychain service: `dev.elfekky.os`. Managed entries: `NOTION_API_KEY` and
  `LOCAL_LLM_API_KEY`.
- The future agent gets explicit, typed tools — never arbitrary HTTP or database access.

## How to verify no token shipped

After `npm run build`:

```bash
grep -rlE 'ntn_|secret_|NOTION_API_KEY|Bearer ' dist/   # must print nothing
grep -c 'api.notion.com' dist/assets/*.js               # must print 0
```

Both were clean on the Phase 2.1 build: the Notion hostname does not appear in the
bundle at all, because every request originates in Rust.

## Open incidents

### Gemini and TokenRouter API credentials pasted into chat

API credentials for Gemini and TokenRouter were pasted into an agent chat. Treat
both as compromised: revoke/rotate them in their provider dashboards before
using them again. Replacement values should be entered locally, not pasted into
chat; debug startup can then sync configured Gemini/Notion secrets into Keychain.

### Google API key visible in a local MCP process argument — 2026-09-24

A local MCP process listing exposed a Google API key in its command-line
arguments during diagnostics. Treat it as compromised: revoke/rotate it in the
Google API key dashboard, then reconfigure the connector to load the key from a
secure store rather than a process argument. The value was not copied into the
repository or repeated in the report.

### Zernio API key exposed in chat — 2026-09-08

A Zernio secret key was pasted into an agent chat transcript. Chat
transcripts are stored, so that key must be treated as compromised.

- **Required action: revoke the key in Zernio and issue a new one.**
- The leaked value was deliberately **not** written to any file. `.env` and
  `.env.example` carry an empty `ZERNIO_API_KEY=` placeholder instead.
- Nothing in the codebase calls Zernio yet, so no functionality depends on it.
- Zernio is not currently an allowlisted credential, because no code calls that
  service yet. Keep a replacement out of chat and do not enable its integration
  until its storage and access path are reviewed.

Secrets should be handed over by editing `.env` directly, never by pasting into a
chat, an issue, or a commit.
