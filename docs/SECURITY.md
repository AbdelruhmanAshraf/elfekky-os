# Security

## Rules

- Never create `VITE_NOTION_API_KEY`. The `VITE_` prefix makes Vite inline the value
  into the client bundle.
- The real `NOTION_API_KEY` lives in `.env` and is read **only** by Rust
  (`src-tauri/src/notion.rs`). The frontend calls Tauri commands; Rust adds the
  `Authorization` header.
- `.env` is gitignored. So is `imports/`, which holds extracted third-party archives.
- Notion **data source IDs are not secrets** (master brief §13) and are allowed in the
  frontend bundle.
- Before any public build, move secrets out of `.env` into the macOS keychain. The
  current `dotenvy` load path depends on the working directory and is a dev-only
  arrangement.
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

### Zernio API key exposed in chat — 2026-09-08

A Zernio secret key (`sk_9b11…`) was pasted into an agent chat transcript. Chat
transcripts are stored, so that key must be treated as compromised.

- **Required action: revoke the key in Zernio and issue a new one.**
- The leaked value was deliberately **not** written to any file. `.env` and
  `.env.example` carry an empty `ZERNIO_API_KEY=` placeholder instead.
- Nothing in the codebase calls Zernio yet, so no functionality depends on it.
- When the replacement key is added, it goes in `.env` only, without a `VITE_`
  prefix, and is read by Rust — the same boundary as the Notion token.

Secrets should be handed over by editing `.env` directly, never by pasting into a
chat, an issue, or a commit.
