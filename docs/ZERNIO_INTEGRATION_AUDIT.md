# Zernio Integration Audit

_Read-only audit. Generated 2026-09-08. No Zernio API was called; no automation was read, created or modified._

## 1. Summary Verdict (4 lines)

1. This archive is **source code, not data**: a Lovable-generated **TanStack Start (React 19 + Vite)** single-page app that acts as an Instagram CRM / automation control panel on top of the hosted **Zernio** service (`https://zernio.com/api/v1`).
2. It contains **no production secrets, no exported CRM data, and no baked-in account/page IDs** — the app is a thin client that reads all live data at runtime using a single `ZERNIO_API_KEY` supplied via environment variable.
3. It is best described as a **working front-end + server-function layer (sample/app code)**, not a configuration snapshot: the automations, accounts, contacts and analytics it manipulates all live inside the Zernio account, not in this repo.
4. Safe to study and adapt as an adapter reference; the **live Zernio account it points at is the production asset** and must be treated as read-only until the owner approves any write.

## 2. Archive Facts

| Fact | Value |
|------|-------|
| Real path | `/Users/abdelruhamanelfekky/Desktop/Elfekky OS/zernio MOST IMPORTANT/Zerno CRM Suite.zip` |
| **Path/name discrepancy** | Brief expected it under `imports/zernio/`; actual archive lives in `zernio MOST IMPORTANT/` and the filename says **"Zerno"** (missing the `i`), not "Zernio". Recorded per instruction. |
| Compressed size | 162,987 bytes (~159 KB) |
| Uncompressed size | 457,268 bytes across **78 entries** |
| Extracted-to (new folder) | `/Users/abdelruhamanelfekky/Desktop/Elfekky OS/imports/zernio/` (652 KB on disk) |
| Path-traversal check | **CLEAN** — no entry contains `../` or starts with `/` |
| Nested archives | **NONE** (no `.zip/.tar/.gz/.rar/.7z` inside) |
| Extraction decision | Step-1 listing was clean, so extraction proceeded as instructed. |

## 3. File Inventory by Category

| Category | Files (representative) |
|----------|------------------------|
| Build / tooling config | `package.json`, `bun.lock`, `bunfig.toml`, `vite.config.ts`, `tsconfig.json`, `eslint.config.js`, `.prettierrc`, `.prettierignore`, `components.json` |
| Lovable metadata | `.lovable/project.json` (template `tanstack_start_ts_current`), `AGENTS.md` (Lovable sync warning) |
| VCS | `.gitignore` (already ignores `.env` / `.dev.vars`) |
| **Zernio integration (core)** | `src/lib/zernio.functions.ts` (21 KB — all API server functions), `src/lib/comment-sweep.server.ts` (8.7 KB — follow-gate comment sweeper) |
| App routes / pages | `src/routes/index.tsx` (analytics dashboard), `src/routes/inbox.tsx` (comments + DMs), `src/routes/automations.tsx` (comment→DM automation UI), `src/routes/__root.tsx`, `src/routes/api/public/comment-sweep.ts` (cron endpoint) |
| App shell / server | `src/components/AppShell.tsx`, `src/server.ts`, `src/start.ts`, `src/router.tsx`, `src/routeTree.gen.ts` |
| UI component library | ~50 files under `src/components/ui/*` (shadcn/Radix primitives — generic, no business logic) |
| Misc lib | `src/lib/utils.ts`, `src/lib/error-*.ts`, `src/lib/lovable-error-reporting.ts`, `src/hooks/use-mobile.tsx`, `src/styles.css` |
| Assets | `public/favicon.ico` |
| **CRM data dumps** | **NONE** — no `.csv`, `.sql`, `.xlsx`, or JSON data export present |

## 4. Detected Stack

- **Framework:** TanStack Start + TanStack Router (`@tanstack/react-start`, `@tanstack/react-router`) with React 19.
- **Build/runtime:** Vite 8, Bun (`bun.lock`, `bunfig.toml`), Nitro server (`src/server.ts`). SSR-capable server functions via `createServerFn`.
- **UI:** Tailwind CSS v4, shadcn-style Radix UI components, Recharts (analytics charts), lucide-react icons, sonner (toasts).
- **Validation:** Zod on every server-function input.
- **Data fetching:** `@tanstack/react-query`.
- **Origin:** Lovable-generated project (`.lovable/project.json`, `AGENTS.md`). `bunfig.toml` enforces a 24h supply-chain guard with Lovable packages allowlisted.
- **Classification:** **Source code (application + adapter layer).** Not configuration, not exported data.

## 5. Zernio / Instagram API Surface Found

- **Base URL (verified, appears twice):** `https://zernio.com/api/v1`
- **Auth:** `Authorization: Bearer ${ZERNIO_API_KEY}` header; JSON content type; 3-attempt retry on 5xx.
- **Platform target:** hardcoded `PLATFORM = "instagram"` in the dashboard/inbox; automations filter to `platform === "instagram"`. Zernio itself brokers the underlying Instagram/Meta Graph calls — **this app never calls `graph.facebook.com` directly** (no such reference found).
- **No account IDs, page IDs, or profile IDs are hardcoded** — all are passed as runtime parameters (`accountId`, `profileId`, `platformPostId`). None to record.

Endpoints referenced in `src/lib/zernio.functions.ts` and `src/lib/comment-sweep.server.ts`:

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/accounts` | List connected social accounts |
| GET | `/accounts/follower-stats` | Follower stats |
| GET | `/profiles` | List CRM profiles |
| GET | `/inbox/conversations` | List DM conversations |
| GET | `/inbox/conversations/{id}/messages` | List messages in a conversation |
| POST | `/inbox/conversations/{id}/messages` | **Send a DM** (write) |
| GET | `/inbox/comments` | List commented posts |
| GET | `/inbox/comments/{postId}` | List comments on a post |
| POST | `/inbox/comments/{postId}` | **Reply to a comment** (write) |
| POST | `/inbox/comments/{postId}/{commentId}/private-reply` | **Comment→DM private reply** (write) |
| GET | `/comment-automations` | List comment automations |
| GET | `/comment-automations/{id}` | Get one automation + logs |
| POST | `/comment-automations` | **Create automation** (write) |
| PATCH | `/comment-automations/{id}` | **Update / toggle automation** (write) |
| DELETE | `/comment-automations/{id}` | **Delete automation** (write) |
| GET | `/posts` | List posts |
| POST | `/posts/sync-external` | **Sync external posts** (write) |
| GET | `/analytics` | Post analytics (reach, engagement, etc.) |
| GET | `/analytics/daily-metrics` | Daily metric series |

## 6. Secrets Found

**One secret is referenced (never present as a value).** No `.env`, `.dev.vars`, `credentials`, `config.json`, or `*.pem` file exists in the archive.

| File path | Variable name | Redacted prefix | REQUIRED ACTION |
|-----------|---------------|-----------------|-----------------|
| `imports/zernio/src/lib/zernio.functions.ts` (line 7) | `ZERNIO_API_KEY` | (no value present — reference only) | Supply via `.env` at runtime; **rotate if this key was ever committed or shared** |
| `imports/zernio/src/lib/comment-sweep.server.ts` (line 4) | `ZERNIO_API_KEY` | (no value present — reference only) | Same key; keep in `.env` only |
| `imports/zernio/src/routes/api/public/comment-sweep.ts` | `ZERNIO_API_KEY` (used as URL `?key=` auth) | (no value present — reference only) | The public cron route authenticates by comparing `?key=` to this env var — treat the URL as secret; prefer a dedicated cron token |

- **Count of secret VALUES found in the archive: 0.** Only the env-var **name** appears. No literal API keys, bearer tokens, `sk_`, `IGQ`, or `EAAB` values were found anywhere.
- **Action:** the single `ZERNIO_API_KEY` must live in `.env` and be **rotated** if it has ever been exposed. The project root `.gitignore` already covers `.env`, `.env.local`, and `.env.*.local`. **I added `imports/` to the project `.gitignore`** so this extracted tree is never tracked.

## 7. CRM Data Schema

**No CRM/contact data was shipped in this archive** — no CSV, SQL, XLSX, or JSON data dump. All contacts, conversations, comments, and analytics are fetched live from the Zernio API at runtime and never stored in the repo.

Field names the client **reads** from Zernio responses (schema shape only, no personal data — UNVERIFIED against a live payload, inferred from the TypeScript access paths):

- **Account:** `_id`, `platform`, `displayName`, `username`, `profileId`
- **Profile:** `_id`, `name`, `color`, `isDefault`
- **Automation:** `name`, `accountId`, `profileId`, `trigger`, `dmMessage`, `commentReply`, `keywords[]`, `matchMode`, `alsoMatchInDms`, `audience{followerStatus,whenUnknown}`, `followGate{message,buttonLabel,notFollowingMessage}`, `buttons[]{type,title,url}`, `linkTracking`, `isActive`, `platformPostId`, `postId`, `postTitle`
- **Comment:** `id`, `from{username,isOwner}`
- **Analytics:** `impressions`, `reach`, `likes`, `comments`, `shares`, `saves`, `clicks`, `views`, `follows`, `engagement`, `date`

Row counts: **N/A** — no rows are stored locally.

## 8. Existing Automations Inferred

> ⚠️ **PRESERVE THESE.** The automations, connected Instagram account(s), and CRM profiles all live inside the **live Zernio account**, not this repo. This app's code can create, edit, toggle, delete, and bulk-run them. **Do NOT run any of the write paths below against the live account without the owner's explicit approval** — a stray call can DM real followers or delete a production automation.

Capabilities the shipped app exposes (inferred from routes + server functions):

- **Instagram account connection** — surfaced via `/accounts`; the app assumes at least one connected IG account (`"no instagram account connected"` guard in `automations.tsx`).
- **Analytics dashboard** (`index.tsx`) — reach/engagement/followers/top posts, read-only.
- **Unified inbox** (`inbox.tsx`) — read comments + DMs; send DM replies and comment replies (write).
- **Comment automation** (`automations.tsx`) — keyword-triggered comment→DM flows with reply text, DM message, URL buttons, and an optional **follow-gate** (require-follow before DM). Create / update / toggle / duplicate / delete.
- **Comment→DM private reply** — `sendPrivateReply` and `backfillPostComments` (the latter loops over every non-owner comment on a post and both replies and DMs — high blast radius).
- **Follow-gate sweeper** — `comment-sweep.server.ts` + the public `/api/public/comment-sweep?key=…` cron endpoint posts the public reply on comments Zernio held back behind the follow gate. Throttled server-side; designed to be polled by a scheduler.

## 9. Proposed Read-Only-First `ZernioProvider` Adapter Boundary

Wrap Zernio behind a single provider so the rest of Elfekky OS never touches the HTTP layer directly. **Build and ship the read tools first; leave the write tools stubbed/disabled until explicitly approved.**

**Read tools to build first (safe, no side effects):**

| Tool | Backed by (Zernio endpoint) |
|------|------------------------------|
| `get_instagram_summary` | `/accounts` + `/accounts/follower-stats` |
| `get_recent_content_analytics` | `/analytics`, `/analytics/daily-metrics` |
| `get_social_inbox_summary` | `/inbox/conversations`, `/inbox/comments` (counts/metadata only) |
| `get_comment_automations` | `/comment-automations` (list, read-only) |
| `get_automation_performance` | `/comment-automations/{id}` (config + logs) |
| `get_social_leads` | `/profiles` + conversation/lead metadata |

**Write tools deliberately DEFERRED (require owner approval before implementation):**

- Send DM (`/inbox/conversations/{id}/messages` POST)
- Reply to comment (`/inbox/comments/{postId}` POST)
- Comment→DM private reply (`/…/private-reply` POST)
- Create / update / toggle / duplicate / delete automation (`/comment-automations` POST·PATCH·DELETE)
- Backfill post comments (bulk reply + DM)
- Sync external posts (`/posts/sync-external` POST)
- Run comment-reply sweep (`sweepCommentReplies`)

## 10. Cost Warning

**Zernio is an external, paid-tier hosted service — not a local dependency.** It brokers the underlying Instagram/Meta access and bills against the owner's plan. Do **not** create new Zernio accounts, enable new paid features/tiers, or increase automation volume without the **owner's explicit approval**. API usage (analytics polling, the comment sweeper cron) can consume quota/rate limits; keep read polling conservative.

## 11. NOT DONE / NOT TOUCHED

- ❌ **No Zernio API call was made** — not a single request to `https://zernio.com/api/v1`.
- ❌ **No automation was read from the live account, created, modified, or deleted.**
- ❌ **No script or installer inside the archive was executed** (no `bun install`, no `npm`, no server start, no cron endpoint hit).
- ❌ **No Instagram/Meta API was contacted.**
- ❌ **No personal CRM data** (names, emails, phones, DM contents) was copied into this document.
- ✅ **Only actions taken:** listed the zip, extracted it into the new `imports/zernio/` folder, read files, wrote this one doc, and appended `imports/` to the project `.gitignore`. Nothing else was modified.

### UNVERIFIED items

- CRM field names in §7 are **inferred from TypeScript access paths**, not confirmed against a live Zernio response payload.
- The exact behaviour/response of every endpoint is inferred from client code; **UNVERIFIED** without a live call (which was intentionally not made).
- Whether the `ZERNIO_API_KEY` has ever been exposed/committed elsewhere is **UNVERIFIED** — rotation is recommended as a precaution.
