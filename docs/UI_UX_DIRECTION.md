# Elfekky OS — UI/UX Direction

> **Status:** authored before Home + Shell stabilization.
> **Scope:** App Shell, Sidebar, Header, Home, North Star, Big 3, Projects, Command bar.
> **Out of scope:** SQLite, Zernio, Agent, STT/TTS, voice, future module detail pages.
> **Hard constraint:** live Notion behavior from Phase 2.1 must not regress.

---

# 1. Audit of the current UI

Audited against the running app (live Notion data, 1920×1080) and
`src/styles.css` as it stands.

## 1.1 Confirmed issues

### A. Command bar overlaps the Projects row — architectural, not cosmetic

`.command` is `position: fixed; bottom: 20px`, and `main` compensates with
`padding-bottom: 110px`.

That reserves space only at the **end of the document**. The command bar is an
overlay above a body-scrolled page, so every element that scrolls *past* the
bottom edge passes underneath it. The Projects row is simply the block that
happens to be there.

Increasing the padding cannot fix this — it moves the collision, it does not
remove it. The bar must become a **real layout row** that content can never
occupy.

Root cause: the whole page is one body scroll. Sidebar fakes staying put with
`position: sticky`, the command bar fakes it with `position: fixed`, and the
header does not stay at all.

**Decision:** the shell becomes a fixed-viewport grid with **one internal
scroll region**. Sidebar, header and command bar are grid areas; only the
content between them scrolls.

### B. Flat, uninformative North Star

- `.bar i` is a solid `#e1e4e8` block. No depth, no emphasis, no life.
- Animates via `transition: width` — animating `width` triggers layout on every
  frame, the wrong property on an Intel integrated GPU.
- The headline number is the **target** (250,000). The number that actually
  matters — what has been collected — is buried in a 12px sentence.
- Target, percentage and collected amount are jammed into one prose line.
- **Remaining gap is never shown**, though it is the most actionable figure.

### C. Uneven density between the two top panels

`.grid` is `1.45fr 1fr`. North Star carries a label, a large figure, a bar and a
paragraph. The Sprint panel carries a label, a figure and one short line — and
in the running app it shows a visible dead area to the lower right.

The imbalance is content volume, not column width, so re-tuning `fr` values
would not fix it. The Sprint panel needs real substance.

### D. Type scale is ad hoc, and parts of it are too small

Sizes in use: 33, 38, 34, 28, 20, 13, 12, 11, 10, 9, **8.5** px.

There is no scale — each value was chosen locally. `8.5px` (`.systems small`)
and `9px` (`.status`, `.project small`, `.project em`) are below a readable
floor, and the brief explicitly requires readable small text.

### E. Spacing is ad hoc

`25px 15px 23px 38px 30px 14px 13px 12px 10px 8px 7px 5px 4px` all appear.
`--gap: 24px` is declared but used in only three places. Nothing snaps to a
grid, which is why several edges look a pixel or two off.

### F. Radius system is declared then ignored

`--radius: 12px` / `--radius-sm: 8px` exist, but `10px, 7px, 6px, 5px, 99px`
are hardcoded throughout. This directly violates the standing rule that
border-radius must be consistent site-wide.

### G. No shadow system

No `--shadow` token exists. Elevation is implied only by a background gradient,
so overlay, resting card and hover all read as the same plane. The standing rule
requires one shadow language.

### H. Negative-margin hacks in the system strip

```css
.systems b { margin-top: -15px; }
.systems b, .systems small { margin-left: 20px; }
```

The glyph is positioned by pulling the text back over it. It breaks the moment a
label wraps, and it is the kind of hardcoded offset the project rules forbid.

### I. Sidebar width is hardcoded in three places

`230px` appears in `.shell`, and again inside `.command` as
`left: calc(230px + 50%)` and `width: calc(100vw - 310px)`. `main` adds a
fourth: `calc(100vw - 250px)`. Change the sidebar and four rules must be edited
in sync.

### J. `backdrop-filter: blur(8px)` on the command bar

A permanently composited blur layer over scrolling content. On an x86_64 Intel
Mac with integrated graphics this is exactly the kind of idle GPU cost the brief
rules out, and the brief separately says to avoid excessive blur.

### K. Semantic misuse of `<em>` and `<b>`

`.project em` and `.action em` are status **badges**; `.systems b` is a label.
`<em>` means stress emphasis, so screen readers announce badge text with
emphasis it does not have.

### L. Missing motion the brief asks for

Absent today: page transition between tabs, animated active-nav indicator, card
entrance, task-completion feedback, sync animation beyond a dot pulse,
expand/collapse, command-orb idle. Present: dot pulse, spinner, skeleton
shimmer.

### M. `prefers-reduced-motion` is too blunt

```css
@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
```

Correct instinct, wrong reach: it also kills instant-feedback transitions on
hover and focus, which are affordances rather than motion. Reduced motion should
remove **movement**, not **feedback**.

## 1.2 Responsive behavior

- `body { min-width: 1050px }` — below that the window simply clips; there is no
  narrow layout.
- One breakpoint exists (`max-width: 1180px`) which collapses `.grid`,
  `.projects` and `.systems`.
- Target hardware is a MacBook Pro, so mobile widths are irrelevant. But a
  **half-screen window (~960px)** is a normal way to use a desktop app and is
  currently broken.

**Decision:** support 900px → 1920px+. Two breakpoints: `1180px` (stack paired
columns) and `1000px` (collapse sidebar to an icon rail). No mobile work.

## 1.3 Arabic + English rendering

Working: `واجهة` renders correctly in the sidebar and inside mixed Big 3 titles.

Gaps:
- No `dir="auto"` on Notion-sourced strings. A mixed string whose **leading**
  character is Arabic gets its trailing Latin punctuation reordered. Today's data
  happens to start with Latin ("Publish واجهة …"), so the bug is latent, not
  fixed — the next Arabic-first task title exposes it.
- No `:lang(ar)` adjustment. Inter's Arabic fallback renders with a smaller
  optical size than its Latin at the same `font-size`, so mixed lines look
  unbalanced.
- `letter-spacing: -0.045em` on `h1` applies to Arabic too, where negative
  tracking damages joined letterforms.

**Decision:** `dir="auto"` on every user-content string; a `--font-ar` stack
with a compensating `font-size-adjust`; never apply negative tracking to Arabic.

## 1.4 Loading / empty / error states

Good already — genuinely better than most first passes:

- Skeletons for Big 3 and Projects.
- Distinct empty states with real instructions ("Tick `Big 3` on three actions").
- Fatal error separated from non-fatal `warnings[]`.
- A separate `writeError` for a failed completion.
- Last good snapshot is retained during re-sync, so the UI never blanks.

Gaps:
- North Star and Sprint panels have no skeleton — they pop in.
- Skeletons animate a `background-position` shimmer, which repaints continuously.
- No empty state for the systems strip.
- `role="alert"` on errors is right; warnings use `role="status"` — also right.

---

# 2. Visual direction

Elfekky OS is a **personal command center**: premium, minimal, intelligent,
dark, calm, professional, slightly futuristic.

Reference: **Apple restraint** (generous space, few weights, no decoration) +
**Linear clarity** (dense but legible, sharp hierarchy, keyboard-first) +
**subtle Jarvis identity** (quiet responsiveness — a single accent, a soft idle
pulse on the assistant entry point, nothing more).

## Principles

1. **Surface decisions, not data.** Every element earns its place by helping
   answer "what now?".
2. **Calm by default.** Motion and colour mark change; steady state is still.
3. **One accent.** Green carries progress and success. Amber = waiting. Red =
   failure. Everything else is greyscale.
4. **Depth by elevation, not ornament.** Three planes, one shadow language.
5. **Type carries hierarchy.** Size and weight before boxes and rules.
6. **The frame is fixed; only content moves.** Sidebar, header and command bar
   never scroll.

## Explicitly avoided

Gaming HUD · sci-fi prop (no scanlines, glows, angled corners, monospace
everywhere) · Notion clone (no tables or database views on Home) · dashboard
overload (no chart wall) · excessive glassmorphism (no stacked blur) ·
GPU-heavy effects (no Three.js, particles, video, permanent animation).

---

# 3. Home information hierarchy

Home answers one question: **"What should Abdelrahman do now?"**

| # | Block | Why it sits here |
|---|---|---|
| 1 | Greeting / system state | Orientation + trust: is the data live? |
| 2 | Day X / 90 | Time pressure, always visible |
| 3 | 250K North Star | The single financial objective |
| 4 | Today's Big 3 | **The answer to the question.** Visual peak of the page |
| 5 | P0 projects / blockers | What is moving and what is stuck |
| 6 | Current experiment / next review | The feedback loop |
| 7 | Key system summaries | Peripheral awareness — Heart, Body, واجهة, Content |
| 8 | Assistant / command entry | Always reachable, never dominant |

Rules:

- Blocks 1–3 fit in the first screen without scrolling at 900px height.
- Block 4 is the typographic peak. Nothing below it competes.
- Blocks 2 and 3 sit side by side and must carry **comparable density**
  (fixing issue C).
- Block 8 is pinned as a shell row, outside the scroll region.
- Block 6 shows an honest empty state until the Feedback database is wired. The
  next review date is computed locally; the current experiment is **not
  invented**.

---

# 4. Design system

## 4.1 Typography

Root 16px. One family (Inter) + an Arabic-aware stack.

| Token | Size | Line | Tracking | Weight | Use |
|---|---|---|---|---|---|
| `--fs-display` | 40px | 1.05 | -0.03em | 650 | North Star figure |
| `--fs-h1` | 30px | 1.15 | -0.02em | 600 | Greeting |
| `--fs-h2` | 19px | 1.30 | -0.01em | 600 | Section titles |
| `--fs-h3` | 15px | 1.40 | 0 | 600 | Card titles |
| `--fs-body` | 13px | 1.55 | 0 | 400 | Body |
| `--fs-sm` | 12px | 1.50 | 0 | 400 | Secondary |
| `--fs-xs` | 11px | 1.45 | 0 | 500 | Metadata — **floor** |
| `--fs-label` | 11px | 1.20 | 0.14em | 700 | Uppercase eyebrows |

**11px is the hard minimum.** This retires 8.5px and 9px (issue D).

Weights: 400 / 500 / 600 / 650 only. Never apply negative tracking to Arabic.

## 4.2 Spacing

4px base. `--s1:4 --s2:8 --s3:12 --s4:16 --s5:24 --s6:32 --s7:48 --s8:64`.

Every margin, padding and gap uses a token. No arbitrary pixel values
(issue E). Card padding `--s5`; section rhythm `--s7`; related items `--s2`.

## 4.3 Radius

`--r-sm:8px` · `--r:12px` (default) · `--r-lg:16px` (panels) · `--r-pill:999px`.

Nothing outside this set (issue F). Checkbox and badges use `--r-sm`.

## 4.4 Panel hierarchy

Three planes, and only three:

| Plane | Use | Background | Border | Shadow |
|---|---|---|---|---|
| 0 — canvas | app background | `--bg` | — | — |
| 1 — panel | cards, list rows | `--surface` gradient | `--line` | `--shadow-1` |
| 2 — raised | hover, focused card | `--surface-2` | `--line-strong` | `--shadow-2` |
| 3 — overlay | command bar | `--surface-2` | `--line-strong` | `--shadow-3` |

## 4.5 Borders

`--line: #20252c` structural · `--line-strong: #2b3038` interactive/hover.
1px only. Borders separate; they never decorate.

## 4.6 Shadows

One language, three steps (issue G):

```
--shadow-1: 0 1px 2px rgba(0,0,0,.40)
--shadow-2: 0 4px 16px rgba(0,0,0,.45)
--shadow-3: 0 8px 32px rgba(0,0,0,.50)
```

No coloured or inset shadows.

## 4.7 Icons

Text glyphs only for now — no icon dependency. Always `aria-hidden="true"` with
a real text label beside them. Sized in `em`. Laid out with grid, never negative
margins (issue H).

## 4.8 Status indicators

| State | Colour | Meaning |
|---|---|---|
| Neutral | `--muted` on `--surface-2` | `Next`, `Backlog` |
| Active | `--accent` on `--accent-bg` | `Doing`, `Active`, synced |
| Waiting | `--warn` on `--warn-bg` | `Waiting`, blocked |
| Failure | `--danger` on `--danger-bg` | sync/write error |

Badges: `--fs-xs`, `--r-sm`, uppercase, `--s1`/`--s2` padding. Colour is never
the only signal — every badge carries text.

## 4.9 Progress components

Two variants sharing one implementation:

- **North Star bar** — 8px, `--r-pill`, subtle light-to-accent gradient fill.
- **Sprint bar** — 4px, neutral fill, quieter.

Fill animates with **`transform: scaleX()`** and
`transform-origin: left`, never `width` (issue B). `role="progressbar"` with
`aria-valuenow/min/max` and an `aria-label`.

## 4.10 Badges

Priority `P0`/`P1`/`P2` — `P0` gets an accent left rule, others stay neutral.
`Deep Work` gets its own quiet badge. Both scannable without colour reliance.

## 4.11 Empty / error / loading

- **Empty:** title + one instructional sentence naming the exact Notion
  property. Keep the current copy; it is good.
- **Error:** `role="alert"`, danger plane, message, retry button.
- **Warning:** `role="status"`, warn plane, non-fatal, never blocks content.
- **Loading:** skeletons matching final geometry. Shimmer animates
  `transform: translateX()` on a pseudo-element, not `background-position`
  (issue N). Add skeletons for North Star and Sprint.
- Last good snapshot always survives a re-sync.

## 4.12 Buttons

| Level | Use | Style |
|---|---|---|
| Primary | `Sync now` | `--surface-2`, `--line-strong`, brightens on hover |
| Ghost | nav items | transparent → `--surface-2` |
| Icon | Big 3 checkbox | 22px square, `--r-sm`, accent on hover |
| Danger-ghost | `Try again` | danger plane |

All: `:focus-visible` = 2px `--accent` outline, 2px offset. Minimum 22px hit
target. `:disabled` = 0.6 opacity, `cursor: default`.

---

# 5. Motion system

Hardware: **Intel i7 MacBook Pro, 16 GB, x86_64**, integrated graphics, with a
9.6 GB local model often resident. Idle CPU must stay near zero.

## Rules

1. Animate **`transform` and `opacity` only.** These are the two properties the
   compositor handles without layout or paint. Never `width`, `height`, `top`,
   `background-position`.
2. **No permanent animation** except the command-orb idle pulse (opacity,
   4s cycle, one 8px element).
3. Durations: `--dur-1:120ms` micro (hover/focus) · `--dur-2:200ms` state ·
   `--dur-3:320ms` entrance · `--dur-4:800ms` progress fill.
4. Easing: `--ease-out: cubic-bezier(.2,.8,.2,1)` for entrances;
   `--ease-in-out: cubic-bezier(.4,0,.2,1)` for state.
5. Stagger caps at **3 items × 40ms**. Never stagger a whole list.
6. `will-change` is not used speculatively — it costs memory per layer.

## Inventory

| Motion | Implementation | Cost |
|---|---|---|
| Page transition | `opacity` + `translateY(4px)`, `--dur-3` | one-shot |
| Active nav indicator | 2px bar, `transform: scaleY()` | one-shot |
| Card entrance | `opacity` + `translateY(6px)`, staggered ≤3 | one-shot |
| Progress fill | `transform: scaleX()`, `--dur-4` | one-shot on sync |
| Task completion | `scale(.97)` + fade, `--dur-2` | one-shot |
| Sync state | dot `opacity` pulse **while syncing only** | bounded |
| Skeleton | `translateX()` sweep on a pseudo-element | while loading |
| Expand/collapse | `grid-template-rows` + `opacity` | one-shot |
| Command orb idle | `opacity` 0.5→1, 4s | the only permanent one |

## Reduced motion

`prefers-reduced-motion: reduce` removes **movement** and keeps **feedback**
(issue M): all `transform`/entrance/pulse animations become instant; colour and
opacity transitions on hover and focus are preserved. Progress bars jump to
final value.

---

# 6. Accessibility

- **Keyboard:** logical DOM order = visual order. Sidebar → header → content →
  command bar. `⌘K` focuses the command bar. No focus traps.
- **Focus:** 2px `--accent` outline, 2px offset, on every interactive element.
  Never removed, never relying on colour alone.
- **Reduced motion:** as §5.
- **Contrast:** body text ≥ 7:1 on `--surface`; metadata ≥ 4.5:1. `--muted`
  raised to `#8b929c` for small text. Status colours pass 4.5:1 on their own
  backgrounds.
- **Arabic / RTL:** `dir="auto"` on all Notion-sourced strings so each resolves
  its own base direction. Arabic-aware font stack. No negative tracking on
  Arabic. Logical properties (`padding-inline`, `margin-inline`) so a future
  full-RTL mode is a one-line change.
- **Small text:** 11px floor, weight ≥ 500 below 13px.
- **Semantics:** `<nav>` with `aria-current="page"`; badges are `<span>`, not
  `<em>`/`<b>` (issue K); progress bars carry full ARIA; live regions use
  `alert` for fatal and `status` for non-fatal.
- **Motion-independent meaning:** spinners and pulses always accompany text.

---

# 7. Layout architecture (the structural fix)

```
.shell                          height:100dvh; overflow:hidden
  grid-template-columns: var(--sidebar) 1fr
├── .sidebar                    own column, never scrolls
└── .workspace                  grid-template-rows: auto 1fr auto
    ├── .topbar                 row 1 — greeting + sync, never scrolls
    ├── .content                row 2 — THE ONLY SCROLL REGION (overflow-y:auto)
    └── .commandbar             row 3 — real row, cannot be overlapped
```

Consequences:

- The command bar occupies layout space. Overlap becomes **structurally
  impossible** — no `padding-bottom` compensation anywhere (issue A).
- `position: fixed` disappears from the stylesheet, and so does the need for
  `backdrop-filter` (issue J).
- `--sidebar` is declared once and referenced everywhere (issue I).
- Header stays put, so sync state is always visible.
- Scrollbar sits inside the content region, not the window.

---

# 8. Definition of done

1. `npm run typecheck` clean. (NOT `tsc --noEmit` — the root `tsconfig.json` is a
   solution file with `"files": []`, so `--noEmit` checks zero files and always
   passes. `tsc -b` is the only gate that actually typechecks this project.)
2. `vite build` clean.
3. `cargo check` clean.
4. App launches; live Notion data renders exactly as Phase 2.1.
5. No overlap at 900 / 1180 / 1440 / 1920px.
6. Every control reachable and visibly focused by keyboard.
7. Reduced motion removes movement, keeps feedback.
8. Arabic renders correctly, mixed strings included.
9. Idle CPU ≈ 0 with one bounded idle animation.
10. No secret in the frontend bundle.
