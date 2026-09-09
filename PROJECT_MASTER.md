# Elfekky OS — Master Project Brief & Kiro Crew Handoff

> **Owner:** Abdelrahman Elfekky  
> **Project:** Elfekky OS  
> **Current phase:** Phase 2 — Local Desktop OS  
> **Long-term destination:** Personal AI assistant / “Jarvis”-style agent connected to Abdelrahman’s life operating system  
> **Platform priority:** macOS local desktop app first  
> **Code/docs language:** English. Arabic/Egyptian Arabic may be used in user-facing labels/content where useful.

---

# 1. Product Vision

Elfekky OS is Abdelrahman’s personal operating system.

It is **not** a generic productivity SaaS and it is **not** an AI chatbot-first project.

The system should answer one practical question:

> **What should Abdelrahman do now, and what should change next based on results?**

The long-term architecture has four layers:

1. **Notion** — current structured source of truth.
2. **Elfekky OS Desktop App** — fast local command center for daily execution.
3. **Agent Layer** — later, an AI agent with explicit tools over the OS.
4. **Voice Layer** — later, STT → Agent → Tool Calls → TTS.

Long-term direction:

```text
Voice
  ↓
Speech-to-Text
  ↓
Elfekky Agent
  ↓
Explicit Tool Calls
  ↓
Elfekky OS
  ↓
Notion / Local Cache
  ↓
Text-to-Speech
```

**Do not build the agent or voice layer yet.**

---

# 2. Current 90-Day North Star

## Financial outcome

- **250,000 EGP Cash Collected**
- **Stable / recurring / contracted income ≥ 20,000 EGP/month**
- Target: **before January 2027**

Definitions:

- Cash Collected = money actually received.
- Receivables do **not** count until collected.
- A one-time 20K payment is not stable income.
- Stable income means recurring, contracted, or reliably repeatable monthly income.

---

# 3. Life OS Domains

Elfekky OS should organize life as a few operating systems rather than dozens of disconnected goals.

## Heart
- Quran review
- Quran memorization
- Morning adhkar
- Evening adhkar
- Duha
- Witr

## Pocket / Money
- Cash
- Receivables
- Expenses
- Revenue pipeline
- واجهة outreach and clients
- Affiliates
- Digital products
- Kopy
- Stable income

## Mind
- Project-driven learning
- Interview practice
- Communication
- English
- No-input thinking time
- Voice journaling / brainstorming

## Body
- 4 resistance sessions/week
- Core focus
- Progressive cardio
- Recovery
- Exercise library with visual guidance

---

# 4. Core Operating Rules

These rules should influence UI, logic, priorities, and later agent decisions.

1. **Big 3 only each day.**
2. Cash flow before vanity work.
3. Waiting on someone else ≠ Active Work.
4. Never miss twice.
5. Build → Measure → Adjust.
6. New ideas go to Idea Bank, not Active Work.
7. Client extras must be priced before implementation.
8. Notion remains the canonical source of truth during Phase 2.
9. SQLite later is cache/offline support only, not a competing truth.
10. The dashboard should surface decisions, not dump data.
11. Kopy feature creep must not hijack the 90-day sprint.
12. Do not build all digital-product ideas at once.
13. Learning should be tied to current projects or interviews.
14. Projects should end with testimonial / case-study extraction where possible.
15. Keep daily interaction low-noise and execution-oriented.

---

# 5. Current P0 Priorities

## 5.1 Trado

Goal:
- Finish V1.
- Send final UI/preview.
- Get consolidated client feedback.
- Collect remaining original payment.
- Prepare separate Phase 2 proposal.

Known financial numbers currently stated:
- 20,500 EGP collected.
- 20,500 EGP remaining.
- This implies a 41,000 EGP total. Verify before final financial reporting.

### Trado Phase 2

Planned additions:
- AI OCR.
- Firebase → Supabase.
- Hostinger VPS → Microsoft Azure cloud.
- Separate application compute from database/storage.
- Caching/performance improvements.
- Security/testing/deployment reconfiguration.
- Monitoring.
- Potential recurring OCR/cloud-management fee.

Commercial rule:
- OCR and architecture changes are **new scope**.
- Price as a separate phase.
- Prefer:
  - one-time implementation fee
  - plus recurring infrastructure / OCR / management fee where applicable.
- External provider costs should not be silently absorbed.

## 5.2 Z-Group

Context:
- Electronics e-commerce project.
- Informal agreement: website + normal admin dashboard.
- Original price: 15,000 EGP.
- Fully paid upfront.
- No formal scope document.
- Relationship is important because client is a family/father connection.

V1 finish:
- UI approval.
- Bugs.
- Final testing.
- Baseline security.
- Deployment completion.

Potential Phase 2:
- Shipping integration.
- Delivery pricing.
- Driver accounts.
- Delivery-man role.
- Driver management.
- Expanded notifications.
- Printing orders.
- Other logistics/operations additions.

Rule:
- Frame extras as **Phase 2 / Operations System**, not as an argument over the old price.

After close:
- Ask for testimonial.
- Ask permission to use as case study.
- Add review to Instagram / portfolio if approved.

## 5.3 واجهة Agency

**Correct name:** واجهة

Services:
- Websites.
- Mobile apps.
- Automations.
- AI integrations.
- AI products.

Abdelrahman’s role should gradually become:

```text
Lead Generation
→ Discovery
→ Proposal
→ Architecture
→ Delegation
→ QA
→ Delivery
→ Collection
→ Testimonial
```

Developers are primarily contractors / outsourced delivery partners.

### Contractor Bench
Track:
- Name.
- Skills.
- Rate.
- Availability.
- Portfolio.
- Paid trial result.
- Quality score.
- Communication score.
- Best-fit project types.

### Outreach System

Outreach is a core cash-flow engine.

```text
Target Business
→ Research
→ Observation
→ PSL
→ Personalized VSL
→ Follow-up
→ Meeting
→ Proposal
→ Close
→ Delivery
→ Testimonial
```

VSL style:
- Loom or OBS is fine.
- Camera bubble / face visible.
- Tailored presentation.
- Focus on business improvements, not “we build websites”.
- Prefer 3–5 minutes.
- First contact goal = conversation / meeting, not hard close.

Outreach metrics:
- Leads found.
- Leads researched.
- PSL sent.
- VSL sent.
- Replies.
- Meetings.
- Proposals.
- Wins.
- Cash collected.
- Average deal size.
- Developer cost.
- Gross margin.
- Reply rate.
- Meeting rate.
- Proposal rate.
- Close rate.

### واجهة Price Book

Track internally:
- Minimum price.
- Target price.
- Contractor cost.
- Infrastructure cost.
- Risk buffer.
- Target gross margin.
- Upsells.
- Recurring revenue opportunities.

Rules:
- Avoid emotional / guess pricing.
- External services/infrastructure are generally client-paid.
- Aim for healthy margin, often around 50%+ when Abdelrahman owns sales, architecture, PM and QA.

## 5.4 RedotPay Content

Committed Instagram mini-series:

1. **RedotPay #1 — حل الدفع بالدولار في مصر**
2. **RedotPay #2 — إزاي تشحن الكارت**
3. **RedotPay #3 — إزاي تدفع بيه اشتراك فعلي**

Optional 4th:
- FAQ / fees / errors / real-use review.

Content format:

```text
Strong Hook + FOMO
→ Promise
→ “يلا نشوف”
→ Steps on screen
→ Personal observations
→ Result
→ CTA / comment automation
```

Business goals:
- Reach.
- Affiliate conversion.
- Proof for future brand collaborations.
- Case study for Huawei / Oppo / realme pitches.

Important Germany-related angle:
- It may be useful for eligible university/application/education fees **where the institution accepts the payment method**.
- Never make blanket acceptance guarantees.

## 5.5 Kopy

Kopy = English shadowing product.

Sellable core:

```text
Choose content
→ Listen
→ Shadow
→ Record
→ AI Feedback
→ Progress
```

Do not prioritize yet:
- heavy gamification.
- huge admin features.
- unnecessary integrations.
- non-core polish.

Increase Kopy investment only when cash flow, validation, or revenue justifies it.

---

# 6. Content as Distribution Engine

Content distributes:
- واجهة.
- Kopy.
- Germany consulting.
- Affiliates.
- Digital products.
- Brand collaborations.
- Career credibility.

## Pillars

### AI / Tools / Student Benefits
Goal: Reach.

### Real Projects / Build in Public
Goal: Trust + Leads.

### Germany
Goal: Consulting + translation referral + course affiliates.

### English / Kopy
Goal: Product sales + Kopy distribution.

### Freelancing / Business
Goal: Authority + agency leads.

### Brands / Offers
Goal: Sponsorship + affiliate revenue.

Each content item should have a business goal:
- Reach
- Trust
- Leads
- Affiliate
- Product
- Sponsor

## Production Pipeline

```text
Idea
→ Research
→ Script
→ Ready to Shoot
→ Shot
→ Editing
→ Ready to Post
→ Published
```

Important:
- Existing Notion content automation must not be broken.
- Existing page URLs should stay stable in production.
- Page titles/properties may change without changing page identity.

---

# 7. Germany Funnel

```text
Germany Content
→ Trust
→ Landing Page
→ Consulting
→ Translation Referral
→ German Course Affiliate
→ English / IELTS Product
→ Kopy
```

Known affiliate:
- Trado / translation office: 10% referral arrangement.

Planned German-course affiliate:
- Start negotiation around 50%.
- Target 40–50%.
- Need clarity on attribution, refund handling, attribution window, online/offline, and one-time vs full-course commission.

---

# 8. Digital Product Direction

Main product concept:

**English / IELTS Notion Solution Template**

It should solve:
- Current level.
- IELTS target.
- Study plan.
- Vocabulary.
- Listening.
- Speaking.
- Shadowing.
- Mock tests.
- Progress.

Current price idea:
- around 100 EGP.

Build flow:

```text
Content
→ Interest
→ Waitlist / Validation
→ MVP
→ Sell Early
→ Improve
```

Do not spend weeks polishing before validation.

---

# 9. Faith System

Daily:
- Morning adhkar.
- Evening adhkar.
- Duha.
- Witr.
- Quran review.

Known memorized material:
- Taha.
- Maryam.
- Al-Anbiya.
- As-Sajdah.
- An-Najm.
- Al-Jumu’ah.
- Al-Haqqah.
- Al-Ma’arij.
- Al-Qiyamah.
- Al-Insan.
- An-Nazi’at.
- Juz Amma.

New memorization:
- Start after review is stable.
- Continue from **Surah Al-Hajj**.
- Target: **1 page/day**.

Rule:
- Use a minimum version on difficult days instead of breaking the system completely.

---

# 10. Fitness System

Goal:
- Resistance consistency.
- Stronger core.
- Gradual cardio.
- Avoid high volume/high intensity at the start.

Weekly:
- 4 resistance sessions.
- 2 easy cardio sessions.
- recovery/rest as needed.

Split:
- Upper A.
- Lower A.
- Upper B.
- Lower B.

## Weeks 1–2
- Low volume.
- ~2 sets/exercise.
- RIR ~3.
- Technique + adaptation + recovery.

## Weeks 3–6
- Usually ~3 sets.
- RIR ~2.
- Progressive overload.

## Weeks 7–13
- Stronger work.
- RIR ~1–2 where appropriate.
- Maintain form and recovery.

Core emphasis:
- Anti-extension.
- Anti-rotation.
- Flexion.
- Carry/stability.

Examples:
- Dead Bug.
- Pallof Press.
- Cable Crunch.
- Hanging Knee Raise.
- Farmer Carry.

Cardio:
- Cycling.
- Running.
- Incline walking.
- Increase duration before intensity.
- Keep most work conversational/easy.

Exercise UI requirement:
- Image.
- Name.
- Muscles.
- Sets.
- Reps.
- RIR.
- Main cue.
- Common mistake.
- Previous performance.
- Current log.

---

# 11. Personal / Recovery System

Include:
- Movie Night.
- Bike Night.
- Optional small treat ≤ 50 EGP.
- No-input / boredom time.
- Deliberate no-headphones/no-scroll thinking time.
- Voice journaling / talking to self.
- Brainstorming aloud.

Goal: preserve creativity and avoid turning the OS into pure grind.

---

# 12. Feedback Loop — Critical Feature

Use this loop everywhere:

```text
Goal
↓
Current State
↓
Gap
↓
Experiment
↓
Result
↓
What worked?
↓
What failed?
↓
Adjustment
↓
Next Experiment
```

Apply to:
- Money.
- Outreach.
- Content.
- Kopy.
- Fitness.
- Faith.
- Career.
- Client delivery.

Example:

```text
Goal: 250K cash collected
Current: 41K
Gap: 209K
Experiment: 20 personalized VSLs to restaurants
Result: 4 replies / 2 meetings / 0 closes
Worked: pain angle
Failed: CTA too heavy
Adjustment: lighter CTA
Next experiment: same audience, new CTA
```

Dashboard output should focus on:
- what changed.
- what worked.
- what to do next.

Not just charts.

---

# 13. Current Notion System

Notion is the current source of truth.

Main page:
- **Abdelrahman OS — 90 Days**

Main areas:
- Execute
- Money
- Content
- Mind
- Heart
- Body
- Review

## Current Notion data source IDs

These are configuration values, not secrets.

| Area | Data Source ID |
|---|---|
| Actions | `f134daee-80b8-4e5f-9d22-bd411503ac68` |
| Projects | `0c0ded36-ce23-4fd6-831c-80f4753f20a4` |
| Money | `67c78f46-029a-4956-a613-b8d8728beb9e` |
| Outreach | `6d7ad8fb-fe16-4b1a-889d-4d4e73241a93` |
| Feedback | `5143be2b-7c44-4d2c-ac45-10f8fafbd1cf` |
| Habits | `adce0095-1fce-41bb-8ca2-464bdea44cf3` |
| Idea Bank | `4ea1a69d-8d6c-4363-baef-ccd497f67a8d` |
| Quran | `91bb2b60-ca7b-45a5-974f-ca8c36fad753` |
| Training | `21b6afb8-beec-4c6d-ad67-1c4d24a03f8e` |
| Exercise Library | `6964f3d3-c7e4-41c7-a187-a34f24acf501` |
| Offers & Products | `4938f787-cde4-47b7-baad-65debec9e9cc` |
| Career Pipeline | `74844ffa-463b-4e72-ac06-503b5f510eb9` |
| Partnerships & Affiliates | `f31d6f2c-ccac-432a-92bf-e522e7b5af8b` |
| واجهة Contractor Bench | `11a34282-8edd-445b-8008-7497ff8970f2` |
| واجهة Price Book | `7610b248-53b2-4c79-9bd4-d7901532c727` |
| Content | `8dee69ca-e56e-8347-b1b1-87b2cff5e8d7` |

---

# 14. Important Notion Schemas

## Actions
Used fields:
- Action — title.
- Area — select.
- Status — select.
- Priority — select.
- Due — date.
- Deep Work — checkbox.
- Big 3 — checkbox.
- Energy — select.
- Owner — rich text.
- Project Name — rich text.
- Notes — rich text.

Expected Status values:
- Next.
- Doing.
- Waiting.
- Done.

## Projects
Expected fields:
- Project — title.
- Area.
- Status.
- Priority.
- Next Action.
- Waiting For.
- Revenue Potential.
- Cash Collected.
- Owner.
- Notes.

## Content
Existing critical fields:
- Name.
- Status.
- Type.
- Select.

Added fields:
- Production Stage.
- Business Goal.
- Priority.
- Source URL.
- CTA.
- Shoot Batch.

Production Stage values:
- Idea.
- Research.
- Script.
- Ready to Shoot.
- Shot.
- Editing.
- Ready to Post.
- Published.

Business Goal values:
- Reach.
- Trust.
- Leads.
- Affiliate.
- Product.
- Sponsor.

**Do not rename/remove automation-sensitive Content properties without explicitly auditing the automation first.**

---

# 15. Elfekky OS Technical Architecture

Preferred stack:
- **Tauri 2**.
- **React**.
- **TypeScript**.
- **Rust**.
- **SQLite later**.
- **Notion API**.
- macOS first.

Why desktop-first:
- Native notifications.
- System tray.
- Local files.
- Mic access.
- Background sync.
- Global shortcuts.
- Secure local secret handling.
- Future STT/TTS integration.

Architecture:

```text
Notion
  ↓
Rust/Tauri integration layer
  ↓
Repository / Domain Adapter Layer
  ↓
Local SQLite cache + offline mutation queue
  ↓
React Desktop UI
  ↓
Agent tools later
  ↓
Voice layer later
```

Source-of-truth rule:

```text
Notion = canonical truth
SQLite = cache + offline queue
```

Never create two competing truths.

---

# 16. Phase Plan

# Phase 2.0 — Foundation

Goal: stable desktop shell.

Deliverables:
- Tauri project initialized.
- React/TS frontend.
- Rust backend.
- App launches locally.
- Navigation shell.
- Mock provider.
- Notion adapter structure.
- Basic loading/error states.
- Secure token handling plan.

Definition of Done:
- App opens consistently.
- Build succeeds.
- No critical TypeScript/Rust errors.

---

# Phase 2.1 — CURRENT MILESTONE: First Real Vertical Slice

**Do not build other major screens deeply until this works.**

Required flow:

```text
Open Elfekky OS
↓
Sync Notion
↓
Fetch Actions
↓
Show only Big 3
↓
Fetch Projects
↓
Show Active Projects
↓
Click Complete on Action
↓
Update exact Notion page → Status = Done
↓
Refresh UI
↓
Updated state is reflected
```

Required Home UX:
- North Star.
- Day / 90.
- Big 3.
- Active Projects.
- Sync status.
- Loading state.
- Error state.
- Sync Now action.

Security:
- Notion token must never be exposed in frontend.
- Never use `VITE_NOTION_API_KEY`.
- Frontend calls Tauri commands.
- Rust sends authenticated Notion HTTP requests.
- `.env` must be gitignored.
- Before public distribution, move secrets to OS secure storage/keychain.

Acceptance criteria:
1. Desktop app starts.
2. Real Actions are loaded from Notion.
3. Only `Big 3 = true` and non-Done actions are shown.
4. Active Projects are shown.
5. Completing an action updates Notion.
6. Refresh returns the updated state.
7. Invalid credentials produce a clear error.
8. Token is not visible in frontend bundle.
9. Frontend build succeeds.
10. Rust/Tauri build succeeds.

Only then move to Phase 2.2.

---

# Phase 2.2 — SQLite Cache + Offline Queue

Tables:
- cache_actions.
- cache_projects.
- sync_state.
- pending_mutations.

Rules:
- Online write → Notion first → refresh cache.
- Offline write → optimistic UI → queue mutation → replay after reconnect.
- Default conflict policy: server wins, but show a conflict warning if needed.

Exit criterion:
- App opens offline with last-known data.
- Queued writes replay safely.

---

# Phase 2.3 — Core Modules

Build one at a time.

## Today
- Big 3.
- Next Actions.
- Habits due.
- Today’s workout.
- Quran review.

## Money
- Current cash.
- Cash collected progress.
- Receivables.
- Expenses.
- Stable income tracker.
- Quick expense capture.

## Projects
- Active.
- Waiting.
- Blockers.
- Next action.

## واجهة
- Outreach CRM.
- Funnel metrics.
- Contractor bench.
- Price book access.

## Content
- Ready to Shoot.
- Editing.
- Ready to Post.
- Business Goal.
- CTA.
- Shoot Batch.

## Heart
- Quran review.
- Quran memorization.
- Morning/evening adhkar.
- Duha.
- Witr.

## Body
- Today’s workout.
- Exercise visuals.
- Sets/reps/RIR.
- Cue + common mistake.
- Previous logs.

## Review
- Weekly Feedback Loop.
- Decision / next experiment.

---

# Phase 2.4 — Feedback Engine

Make weekly review a first-class feature.

Home should eventually surface:
- biggest gap.
- current experiment.
- recent result.
- next adjustment.

Goal: help Abdelrahman adapt rather than only track.

---

# Phase 2.5 — Desktop-Native Layer

Later:
- System tray.
- Launch at login.
- Notifications.
- Global shortcut.
- Command palette.
- Microphone-permission groundwork.
- Background sync.

---

# Phase 3 — Agent Layer

Do not give agent arbitrary database access.

Use explicit tools:

```text
get_today()
get_big3()
complete_action(id)
create_action(...)
get_money_summary()
log_expense(...)
get_active_projects()
update_project(...)
get_outreach_pipeline()
get_ready_to_shoot()
log_workout(...)
get_quran_review()
write_weekly_review(...)
```

Rules:
- Every write must be explicit.
- Tool calls should be logged.
- No arbitrary HTTP tool.
- No arbitrary filesystem mutation without permissions.
- Avoid hidden destructive behavior.
- Ambiguous actions should be clarified before execution.

---

# Phase 4 — Voice / Jarvis

Later pipeline:

```text
Push-to-talk / Wake Action
↓
STT
↓
Elfekky Agent
↓
Tool Calls
↓
Elfekky OS / Notion
↓
TTS
```

Example commands:
- “خلصت أول مهمة.”
- “سجل 320 جنيه نت.”
- “إيه اللي موقف Trado؟”
- “إيه أهم حاجة تقربني من 250 ألف؟”
- “سجل تمرين Upper A.”
- “راجعلي خطة النهاردة.”
- “إيه المحتوى الجاهز للتصوير؟”

STT/TTS evaluation criteria later:
- local/offline capability.
- Arabic + English quality.
- latency.
- macOS support.
- resource use.
- licensing.

---

# 17. UI Direction

Elfekky OS should **not** look like a Notion clone.

It should look like a personal command center.

Characteristics:
- Premium.
- Minimal.
- Dark.
- Fast.
- Low-noise.
- Decision-oriented.
- Avoid giant tables on Home.
- Show current priority and next action.

Example Home:

```text
Good morning, Abdelrahman

DAY 02 / 90

250K TARGET
Current Cash Collected → Target

TODAY'S BIG 3
1. Trado feedback
2. Z-Group review
3. واجهة outreach

SYSTEM STATUS
Heart
Body
Money
Content
Outreach
Kopy

CURRENT EXPERIMENT
20 personalized VSLs

NEXT REVIEW
Sunday
```

Home should answer:

> **What do I need to do next?**

---

# 18. Suggested Project Structure

```text
Elfekky OS/
│
├── src/
│   ├── app/
│   ├── components/
│   ├── features/
│   │   ├── dashboard/
│   │   ├── actions/
│   │   ├── projects/
│   │   ├── money/
│   │   ├── outreach/
│   │   ├── content/
│   │   ├── faith/
│   │   ├── fitness/
│   │   └── review/
│   │
│   ├── integrations/
│   │   └── notion/
│   │       ├── client.ts
│   │       ├── config.ts
│   │       ├── mappers.ts
│   │       └── repositories/
│   │
│   ├── providers/
│   ├── db/
│   │   └── sqlite/
│   ├── sync/
│   ├── stores/
│   ├── types/
│   └── lib/
│
├── src-tauri/
│   ├── src/
│   └── capabilities/
│
├── docs/
│   ├── PROJECT_MASTER.md
│   ├── ARCHITECTURE.md
│   ├── NOTION_SCHEMA.md
│   ├── SECURITY.md
│   └── ROADMAP.md
│
└── .kiro/
    ├── steering/
    │   ├── product.md
    │   ├── architecture.md
    │   ├── coding-rules.md
    │   └── notion-contract.md
    └── specs/
        └── phase-2-1-notion-sync/
```

Kiro may improve this structure for a strong technical reason, but should explain why before major changes.

---

# 19. Coding Rules

1. TypeScript strict mode.
2. Avoid `any` except justified boundary parsing/adapters.
3. Domain models should not mirror raw Notion JSON everywhere.
4. Use mapper/repository layers.
5. Do not hardcode Notion property parsing in React components.
6. UI consumes domain models.
7. Network/auth logic belongs in backend/integration layer.
8. Secrets never enter frontend bundles.
9. Every module needs loading/empty/error states.
10. Build vertical slices end-to-end before breadth.
11. Avoid premature abstraction.
12. Avoid agent work before OS reliability.
13. Destructive operations must be deliberate/auditable.
14. Prefer small commits/milestones.
15. Before major refactor explain why, affected files, migration impact and risk.
16. Run build/typecheck after implementation.
17. Fix blocking errors before declaring milestone done.
18. Do not silently change Notion schemas.

---

# 20. Kiro Crew Workflow Rules

## Before coding
1. Inspect the entire current folder.
2. Identify current stack, missing prerequisites, conflicts and build state.
3. Read this file fully.
4. Produce a concise implementation plan.
5. Limit work to the current milestone.

## During implementation
- Work in small logical steps.
- Keep app runnable.
- Avoid unrelated refactors.
- Preserve Notion property names.
- Do not create fake production data once real sync is enabled.

## After implementation
Report:
1. What changed.
2. Files added.
3. Files modified.
4. Commands run.
5. Build/test results.
6. Remaining blockers.
7. Manual steps required from Abdelrahman.
8. Exact next milestone.

---

# 21. What Kiro Crew MUST NOT Do Yet

Do not:
- Build STT.
- Build TTS.
- Build wake word.
- Build Jarvis UI.
- Add LLM provider.
- Deep-build every screen at once.
- Replace Notion with another database.
- Change Notion schema without approval.
- Break Content automation.
- Rename automation-sensitive Content properties.
- Add random external services.
- Add cloud backend unless required.
- Build mobile app.
- Build multi-user authentication.
- Over-engineer multi-tenant architecture.
- Spend time on animation before sync works.
- Put Kopy inside Elfekky OS as a feature.
- Turn Elfekky OS into a generic SaaS.

This is **Abdelrahman’s personal OS first**.

---

# 22. Inputs Required from Abdelrahman

## Required now

### A. Local project folder

```bash
~/Desktop/Elfekky OS
```

Kiro Crew should have permission to inspect/write this folder.

### B. This master brief

Place this file in the project root, preferably as:

```text
PROJECT_MASTER.md
```

### C. Notion Integration Token

Needed when Phase 2.1 is ready to connect to real Notion data.

Store locally only:

```env
NOTION_API_KEY=secret_xxxxx
```

Rules:
- Never paste into source code.
- Never commit `.env`.
- Do not send token to a public chat/repo.
- Integration must have access to the relevant Notion pages/databases.

## Possibly required later
- Brand assets for Elfekky OS.
- App icon.
- UI reference screenshots.
- Voice preferences.
- Agent provider/API key.
- STT/TTS provider choice.
- Notification preferences.
- macOS permission confirmations.

---

# 23. First Exact Kiro Crew Task

Kiro Crew should begin with **Phase 2.1 only**.

## Task: Notion Vertical Slice

### Step 1
Inspect the current `Elfekky OS` folder.

### Step 2
If empty:
- initialize Tauri 2 + React + TypeScript.
- create Rust backend.
- keep architecture consistent with this document.

### Step 3
Create:
- frontend shell.
- Rust Notion client.
- domain types.
- repositories/mappers.
- Home dashboard.

### Step 4
Connect to:
- Actions data source.
- Projects data source.

### Step 5
Render:
- Big 3.
- Active Projects.

### Step 6
Implement:
- Complete Action.
- Update Notion Status = Done.
- Refresh UI.

### Step 7
Add:
- loading state.
- error state.
- sync status.

### Step 8
Run:
- dependency install.
- typecheck/build.
- Tauri dev/build checks.

### Step 9
Fix all blocking errors.

### Step 10
Return a final implementation report.

---

# 24. Definition of Phase 2.1 Success

The milestone is complete only if:

- App opens on macOS.
- Notion data is real.
- Big 3 is correct.
- Active Projects are correct.
- Action completion writes back to Notion.
- Refresh preserves updated state.
- No secret is exposed.
- Build passes.
- No critical runtime error remains.

Only then move to:

> **Phase 2.2 — SQLite Cache + Offline Queue**

---

# 25. Future Assistant Philosophy

Elfekky OS should become increasingly intelligent, but intelligence must be grounded in structured data and explicit actions.

Bad future assistant:

> “You should probably work on your goals.”

Good future assistant:

> “Trado has a 20.5K receivable and is one feedback cycle away from collection. واجهة has no outreach benchmark yet. Your highest-leverage action is to send the Trado UI approval message, then finish one personalized VSL.”

The final assistant should understand:
- money leverage.
- blocked work.
- deadlines.
- habit consistency.
- review results.
- active experiments.
- business priorities.

It should behave like an operating partner, not a motivational chatbot.

---

# 26. Original Final Instruction to Kiro Crew

> Superseded/extended by Section 37 below. The core sequencing still applies.

Treat this document as the master project brief.

If code and this brief conflict:
- inspect the code first.
- preserve working implementation.
- explain the mismatch.
- propose the smallest safe adjustment.

Do not broaden scope without explicit approval.

Current priority:

> **Build a trustworthy personal OS first. Add the assistant second. Add voice last.**

---

# 27. Local-First / Zero-Cost Architecture Policy

Elfekky OS should be designed with a **local-first, zero-paid-API** preference.

Primary rule:

> **Do not add a paid AI/API dependency when a practical local or open-source option can do the job well enough on Abdelrahman's machine.**

Preferred order when choosing a capability:

1. Existing local model already installed on the machine.
2. Open-source local model/runtime.
3. Open-source local server running on `127.0.0.1`.
4. Existing free-tier service already used by Abdelrahman, only if it is genuinely useful and stays within the free allowance.
5. Paid cloud API only if Abdelrahman explicitly approves it later.

This applies to:
- LLM inference.
- STT.
- TTS.
- embeddings/vector search if ever needed.
- OCR if it is for Elfekky OS itself.
- local summarization/classification.
- agent reasoning.

Notion remains the database/source of truth for the current project. Do not replace Notion merely to make the stack “more local”.

The system should make local/offline capability a feature, but not at the expense of reliability.

---

# 28. Existing Local Gemma 4 Model — Discover and Reuse

Abdelrahman already has a **local Gemma 4 model** downloaded on the machine.

He does not currently know:
- the exact path.
- the exact quantization.
- the exact runtime that downloaded/runs it.
- whether it is exposed through Ollama, llama.cpp, LM Studio, Hugging Face cache, another runtime, or a standalone GGUF folder.

Kiro Crew must **discover the existing installation before downloading another LLM**.

## 28.1 Discovery rules

Do not perform a destructive full-disk crawl.
Start with lightweight runtime and common-cache discovery.

First inspect machine architecture and resources:

```bash
uname -m
sw_vers
system_profiler SPHardwareDataType
```

Then check common local-model runtimes:

```bash
command -v ollama || true
ollama list 2>/dev/null || true

command -v llama-server || true
llama-server --version 2>/dev/null || true

command -v llama-cli || true
command -v lmstudio || true
command -v lms || true

ps aux | egrep -i 'ollama|llama|lm[ -]?studio|gemma|mlx' | grep -v egrep || true
```

Check common model locations without scanning unrelated personal folders:

```bash
ls -la ~/.ollama/models 2>/dev/null || true
ls -la ~/Library/Application\ Support/LM\ Studio 2>/dev/null || true
ls -la ~/.cache/huggingface/hub 2>/dev/null || true
ls -la ~/Library/Caches 2>/dev/null | head || true
```

Use Spotlight if available:

```bash
mdfind 'kMDItemFSName == "*gemma*"cd' | head -100
mdfind 'kMDItemFSName == "*.gguf"cd' | head -100
```

Only if needed, search the common model directories for likely files:

```bash
find ~/.ollama ~/.cache/huggingface ~/Library/Application\ Support/LM\ Studio \
  \( -iname '*gemma*' -o -iname '*.gguf' -o -iname '*.safetensors' \) \
  2>/dev/null | head -200
```

Kiro Crew should report:
- model name.
- file path or runtime identifier.
- runtime.
- approximate model size.
- architecture compatibility.
- whether an OpenAI-compatible local endpoint already exists.
- measured memory footprint if the model is launched.

## 28.2 Do not redownload by default

If a working local Gemma 4 installation exists, reuse it.

Preferred integration boundary later:

```text
Elfekky OS Agent
      ↓
Local LLM Adapter
      ↓
OpenAI-compatible localhost endpoint
      ↓
Gemma 4 runtime
```

Examples of acceptable local endpoints:
- llama.cpp server.
- Ollama local HTTP API.
- LM Studio local server.
- another existing OpenAI-compatible localhost runtime.

Do not tightly couple the application to one runtime. Create a `LocalLlmProvider` / adapter so the backend can change later.

## 28.3 Gemma 4 + speech-to-speech research note

The Hugging Face `speech-to-speech` project currently includes a dedicated **Gemma 4 12B** macOS example using llama.cpp and native audio input.

Reference:
- `https://github.com/huggingface/speech-to-speech`
- `examples/gemma4-12b-macos/README.md`

That example is specifically documented for **Apple Silicon** and uses a Gemma 4 Q4 model plus local Qwen3-TTS.

Therefore Kiro must:
1. detect the actual Mac architecture first.
2. **not assume MLX / Apple Silicon**.
3. if the machine is compatible, benchmark the native-audio Gemma 4 route.
4. otherwise use the conventional modular path:

```text
Mic → VAD → local STT → Gemma 4 → local TTS → Speaker
```

The presence of the native-audio example is useful, but it is not permission to change the current Phase 2 milestone. Voice still comes later.

---

# 29. Open-Source Voice Stack — Research and Benchmark, Do Not Guess

Abdelrahman wants the future voice assistant to have **zero API cost**.

The voice stack should therefore be local/open-source unless a paid option is explicitly approved later.

The supplied reference project is:

- Hugging Face Speech-to-Speech: `https://github.com/huggingface/speech-to-speech`
- License at current review: Apache-2.0.
- Architecture: modular `VAD → STT → LLM → TTS`.
- It can point the LLM slot to a local llama.cpp/vLLM/OpenAI-compatible server.

Kiro Crew should use this repository as an important reference and potential integration layer, but it must benchmark hardware compatibility before adopting it wholesale.

## 29.1 STT shortlist

### First candidate: whisper.cpp
Repository:
`https://github.com/ggml-org/whisper.cpp`

Why benchmark it:
- MIT licensed.
- local CPU inference.
- supports macOS Intel and Arm.
- multilingual Whisper models can handle Arabic and English.
- C/C++ integration is practical for a local desktop stack.

### Other candidates to benchmark if necessary
- Faster Whisper.
- Hugging Face `speech-to-speech` supported STT backends.
- Parakeet/Qwen ASR only if hardware/language support is actually better on this machine.

Selection criteria:
- Arabic accuracy.
- English accuracy.
- Egyptian Arabic practical recognition.
- mixed Arabic/English speech.
- real-time latency.
- CPU/RAM use.
- model size.
- offline operation.
- ease of Tauri/Rust/Python sidecar integration.

## 29.2 TTS shortlist

### Candidate: Chatterbox Multilingual
Repository:
`https://github.com/resemble-ai/chatterbox`

Current research notes:
- MIT licensed.
- open-source local TTS.
- multilingual model includes Arabic and English among its supported languages.
- supports reference-audio voice conditioning.

Important caveat:
- mixed Arabic/English **code-switching in one utterance must be benchmarked** rather than assumed to work perfectly.

### Candidate: Qwen3-TTS through Hugging Face Speech-to-Speech
The supplied Speech-to-Speech project currently uses Qwen3-TTS as its default TTS path and provides local backends.

Kiro must verify compatibility with the actual Mac architecture before selecting it.

### Other TTS candidates
Kiro may research other fully local/open-source TTS options, but must record:
- license.
- Arabic support.
- English support.
- local CPU/accelerator compatibility.
- latency.
- memory.
- naturalness.
- streaming support.
- voice-cloning/reference-audio capability if applicable.

Do not pick a model solely from benchmarks published for NVIDIA or Apple Silicon when the actual machine differs.

## 29.3 Required voice benchmark document

Before implementing voice, create:

`docs/VOICE_BENCHMARK.md`

It should contain a table like:

| Component | Candidate | License | Arabic | English | Local | Real-time | RAM | Latency | Quality | Decision |
|---|---|---|---|---|---|---|---|---|---|---|

Test phrases should include:
- Egyptian Arabic.
- Modern Standard Arabic.
- English.
- mixed Arabic + English technical language similar to Abdelrahman's actual speech.

Example mixed phrase:

> "خلصت الـ Big 3 النهاردة وسجللي 320 جنيه Internet وخلي Trado أعلى priority."

The final choice must be based on **this machine**, not internet hype.

---

# 30. Voice Architecture — Updated Local Version

Future target:

```text
Microphone
   ↓
Local VAD
   ↓
Local STT
   ↓
Elfekky Agent
   ↓
Local Gemma 4
   ↓
Explicit Elfekky OS tools
   ↓
Notion / Local Cache / Zernio adapter
   ↓
Local TTS
   ↓
Speaker
```

Alternative if Gemma 4 native-audio works well on the detected hardware:

```text
Microphone
   ↓
VAD
   ↓
Gemma 4 native audio
   ↓
Elfekky Agent/tool layer
   ↓
Local TTS
   ↓
Speaker
```

Even in the native-audio path, business/tool actions must still go through explicit typed tool calls.

---

# 31. Zernio Integration — Existing CRM + Instagram Automation

Abdelrahman already uses **Zernio** and has an existing setup that includes CRM/social functionality.

He plans to place a **ZIP file from the existing Zernio project/configuration** inside the Elfekky OS project folder for Kiro Crew to inspect.

The existing Zernio setup may include:
- Instagram account connection.
- comment automation.
- comment-to-DM automation.
- DM automation.
- CRM/contact data.
- account analytics/dashboard data.
- Instagram comments / messages / inbox workflows.
- existing automations and settings.

Kiro must treat the supplied ZIP as **existing production configuration**, not as disposable sample code.

## 31.1 First action when ZIP appears

Kiro should:
1. identify the ZIP file.
2. inspect archive contents safely before extracting.
3. extract into a dedicated temporary/import folder, not over the project root.
4. inventory files and secrets.
5. identify:
   - Zernio API usage.
   - account IDs.
   - automation IDs.
   - CRM/contact schema.
   - webhook configuration.
   - analytics endpoints.
   - comment-to-DM flows.
6. move any secret/API key found in source/config into local environment or secure storage.
7. never commit those secrets.
8. preserve current working automations.
9. produce `docs/ZERNIO_INTEGRATION_AUDIT.md` before making writes.

## 31.2 Integration philosophy

Zernio should become an **integration**, not a new source of truth for life data.

```text
Zernio
  ↓
Zernio Adapter
  ↓
Elfekky OS
```

Notion remains the source of truth for the personal OS.

Zernio is the source for:
- social inbox.
- comments/DMs.
- contact/CRM context coming from social activity.
- comment automation status.
- Instagram/account analytics where exposed.

## 31.3 Read-first rollout

First Zernio milestone should be read-only:
- connected Instagram account status.
- follower/account summary if available.
- latest post/reel analytics.
- comments count.
- DM/inbox summary.
- active comment-to-DM automations.
- automation performance/logs.
- CRM leads/contacts relevant to current content funnels.

Only after read-only integration is stable should Elfekky OS expose write actions such as:
- reply to DM.
- reply to comment.
- create/update comment automation.
- change CRM/contact tags.

All write actions must be explicit and auditable.

## 31.4 Preserve current automations

Do not recreate or overwrite an existing Zernio automation simply because the agent can.

Before any change:
- read current automation.
- show the proposed diff.
- preserve IDs/settings unless a migration is intentional.

## 31.5 Current Zernio research note

Current public Zernio docs expose capabilities for:
- unified comments/DM inbox.
- analytics.
- comment-to-DM automations.
- CRM/contact-style engagement data.
- workflows and webhooks.

The existing Zernio account should be reused rather than building a second Instagram automation stack from scratch.

### Cost warning
Zernio is **not an open-source local dependency**.
It is an external service.
Current public pricing states the first connected accounts may be free, with charges above free allowances.

Therefore:
- Zernio is an allowed existing-service exception.
- do not add paid Zernio accounts/features without Abdelrahman's approval.
- preserve the existing free/owned setup where possible.
- surface any action that would create recurring cost before executing it.

---

# 32. Social / Creator Dashboard in Elfekky OS

A later Elfekky OS module can use the Zernio integration to create a creator dashboard.

Possible read-only cards:
- Instagram account status.
- followers.
- recent reach.
- top recent reels/posts.
- comments.
- DMs requiring attention.
- comment automation triggers.
- DM deliveries/reads where available.
- link clicks / CTA results where available.
- leads created from content.

This should connect content to money/feedback loops.

Example:

```text
RedotPay Reel #1
Views → Comments → Auto DMs → Link Clicks → Conversions
                         ↓
                    Feedback Loop
```

The goal is to answer:

> Which content is creating business results, not just views?

---

# 33. Updated Provider / Integration Interfaces

Elfekky OS should eventually have clear adapters:

```text
NotionProvider
LocalLlmProvider
SpeechToTextProvider
TextToSpeechProvider
ZernioProvider
LocalCacheProvider
```

The rest of the application should depend on domain interfaces, not raw vendor SDKs.

Future structure suggestion:

```text
src/
  integrations/
    notion/
    zernio/
    llm/
    speech/
      stt/
      tts/
  agent/
    tools/
  features/
```

Potential local helper processes may live under:

```text
services/
  local-ai/
  speech/
```

or as Tauri sidecars if that produces a cleaner native integration.

Kiro should choose based on measured complexity, not aesthetics.

---

# 34. Updated Agent Tool Scope

When Phase 3 begins, the agent can eventually have two categories of tools.

## Personal OS tools

```text
get_today()
get_big3()
complete_action(id)
create_action(...)
get_money_summary()
log_expense(...)
get_active_projects()
update_project(...)
get_outreach_pipeline()
get_ready_to_shoot()
log_workout(...)
get_quran_review()
write_weekly_review(...)
```

## Creator / Zernio tools

Read tools first:

```text
get_instagram_summary()
get_recent_content_analytics()
get_social_inbox_summary()
get_comment_automations()
get_automation_performance(id)
get_social_leads()
```

Write tools later and with explicit confirmation rules:

```text
reply_to_dm(...)
reply_to_comment(...)
update_comment_automation(...)
tag_social_lead(...)
```

The LLM itself must never receive unrestricted arbitrary Zernio API access.

---

# 35. Updated Kiro Crew Discovery Task — Run Before Phase 3/Voice

This is a **discovery/audit**, not permission to build the assistant now.

Kiro should create:

`docs/LOCAL_AI_DISCOVERY.md`

with:
- detected Mac architecture.
- RAM.
- existing local model runtimes.
- Gemma 4 model location/runtime.
- whether it launches successfully.
- local endpoint/API information.
- rough token speed if easily measurable.
- current disk footprint.
- recommended adapter.

And, after the Zernio ZIP is supplied:

`docs/ZERNIO_INTEGRATION_AUDIT.md`

And before voice implementation:

`docs/VOICE_BENCHMARK.md`

Do not delay Phase 2.1 Notion work waiting for these future audits unless the existing folder already contains related files that could conflict.

---

# 36. Updated “Free Means Free” Rule

For this personal project, Abdelrahman's current instruction is:

> **Do not introduce a recurring AI bill.**

Kiro must not silently add:
- OpenAI API.
- Anthropic API.
- ElevenLabs.
- Deepgram.
- AssemblyAI.
- paid embeddings.
- paid vector database.
- paid TTS/STT.
- a new paid cloud backend.

If a feature cannot reasonably be delivered locally/free, Kiro should:
1. explain the limitation.
2. give the best local/open-source alternative.
3. show hardware tradeoffs.
4. ask before introducing a paid option.

Existing Notion and existing Zernio usage are allowed because they are already part of Abdelrahman's workflow, but their paid-tier limits must not be expanded silently.

---

# 37. Updated Final Instruction to Kiro Crew

Treat this document as the project master brief.

New strategic constraints:

- **Notion = life OS source of truth.**
- **Existing local Gemma 4 = preferred future reasoning model. Discover it before downloading another LLM.**
- **STT/TTS = open-source/local-first.**
- **Hugging Face `speech-to-speech` = primary reference candidate for the future realtime voice layer.**
- **whisper.cpp = strong STT benchmark candidate, especially when CPU/macOS compatibility matters.**
- **Chatterbox Multilingual and Qwen3-TTS = TTS candidates to benchmark rather than assume.**
- **Zernio = reuse the existing CRM/social/comment-DM automation stack. Do not rebuild it from scratch.**
- **SQLite = cache/offline queue later, never the competing truth.**
- **No recurring AI API costs unless explicitly approved.**

Current execution priority remains unchanged:

> **Finish Phase 2.1 Notion Vertical Slice first.**

Then:

```text
Phase 2.2 Local Cache
→ Core OS Modules
→ Feedback Engine
→ Zernio Read Integration
→ Local AI Discovery / Agent Tools
→ Voice Benchmark
→ Local Voice Assistant
```

The desired destination is a personal assistant that can reason over Abdelrahman's actual operating system, use his existing social/CRM infrastructure, and talk to him locally without creating a recurring AI bill.

> **Build a trustworthy OS first. Integrate existing systems second. Add local intelligence third. Add voice last.**

