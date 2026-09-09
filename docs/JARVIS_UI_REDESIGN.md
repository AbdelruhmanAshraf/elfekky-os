# Elfekky OS — Jarvis UI Redesign

> **Status:** authored before implementation.
> **Scope:** visual + interaction architecture ONLY.
> **Untouchable:** Notion integration, SQLite read cache, offline queue, canonical
> sync state, domain models, security boundaries, all functionality.

---

# 1. Why the current UI looks generic

The current interface is competent and completely anonymous. Cover the logo and it
could be a finance dashboard, a CRM, or any Tailwind admin template. Seven
specific causes, all structural rather than chromatic:

**1.1 The card grid is the default SaaS pattern.** Every region is a rounded
rectangle (`--r-lg: 16px`) with a 1px outline and a top-to-bottom gradient fill,
arranged in a symmetric two-column grid. This is the single most reproduced layout
on the web. Nothing about it is Abdelrahman's.

**1.2 Everything is boxed, so nothing is spatial.** `.panel`, `.task`, `.project`,
`.system`, `.empty`, `.notice` all share the same container recipe. The result is
a page of containers rather than a field of information. Boxes prevent
relationships — data inside a box can only relate to its own box.

**1.3 Chips everywhere.** One `Badge` component renders priority, Deep Work, area,
status, queue count and conflict. Eight or more pills can appear in a single Big-3
row. Pill density is the visual signature of admin UI.

**1.4 Success-green is the brand.** `--accent: #83cea0` carries progress, focus
rings, active nav, cash figures and the orb. Green as a *global* accent reads as
"template success state", not as identity. It also collides semantically: green
should mean *good*, but here it also means merely *selected*.

**1.5 The sidebar is an admin nav.** 232px of full-height vertical text links with
a brand block on top. Nine labels stacked in a column is the canonical dashboard
pattern.

**1.6 Progress is a horizontal bar.** Two of them. A rounded 8px track with a
gradient fill is the most generic possible representation of a number.

**1.7 Template scaffolding is visible as text.** `NORTH STAR`, `CURRENT SPRINT`,
`EXECUTE`, `PROJECTS`, `SYSTEMS` — uppercase eyebrows announcing each box. Real
instrumentation labels values, not sections.

Secondary: symmetric composition with no focal point, so the eye has nowhere to
land; and a single typeface used at seven sizes, giving no technical register.

---

# 2. New visual principles

1. **Light is information.** Brightness and glow encode state and priority. Nothing
   glows for decoration. Idle is dim; attention is bright.
2. **Geometry is radial.** The centre of the composition is a circle. Progress is
   an arc. Status is a ring segment. Rectangles are for text, not for meaning.
3. **Boundaries are lines, not boxes.** A 1px rule, a gap, or a tick separates
   regions. A visible four-sided outline must justify itself; most will not.
4. **Asymmetry creates focus.** The Core sits off-centre. Panels are unequal.
   Symmetry is what makes the current design feel like a template.
5. **Density with calm.** More data, less furniture. Removing chrome buys room for
   information without raising noise.
6. **Motion is state.** Every animation answers "what is the system doing?".
   Nothing moves to look alive.
7. **Identity comes from structure.** If the redesign only changed green to cyan it
   would have failed. The composition changes.

---

# 3. Screenshot-specific critique of the current Home

Against the captured 1360×900 Home:

| What is on screen | Problem |
|---|---|
| `Good afternoon, Abdelrahman.` at 30px, top-left | Dominates the most valuable pixels with the least valuable data. A greeting is not instrumentation. |
| Two equal rounded panels: North Star / Current Sprint | Equal weight implies equal importance. The 250K objective is not equal to a day counter. |
| `35,500` at 40px beside a flat 8px bar | The bar adds nothing the number does not already say. Two representations, no extra meaning. |
| `TARGET / PROGRESS / GAP` as a 3-cell `<dl>` | A spreadsheet row wearing a card. |
| Three Big-3 rows, 16px radius, 8 chips | The most important content on the page reads as list furniture. |
| `NEXT` badge right-aligned on every row | Repeating an identical value three times teaches nothing. |
| Sidebar: brand block + 9 text links + footer | Consumes 232px×900 to express nine states. |
| `Systems / Standing loops` — 4 more cards | Peripheral awareness rendered at the same weight as primary content. |
| Command bar: rounded input + `⌘K` chip | Reads as a chat box, not a system console. |
| Everything: `#0f1216` fill, `#20252c` outline, green | Muted grey-green is the default dark-mode palette. |

The page has no centre of gravity, and its most important number is represented
twice in two weak ways.

---

# 4. Shell composition

Four regions, defined by **rules and space**, not by nested boxes. Fixed viewport,
one scroll region (preserved from the current architecture — it is what makes
command-console overlap structurally impossible).

```
┌────────────────────────────────────────────────────────────────┐
│ TELEMETRY BAR   identity · day · time      NOTION CACHE QUEUE CORE │  56px
├────┬──────────────────────────────────────┬────────────────────┤
│    │                                      │                    │
│ R  │            CORE FIELD                │  CONTEXT COLUMN    │
│ A  │   Elfekky Core + North Star arc      │  project signals   │
│ I  │   Big 3 execution lines              │  system nodes      │
│ L  │                                      │  (scrolls)         │
│    │                                      │                    │
├────┴──────────────────────────────────────┴────────────────────┤
│ ⌁  COMMAND CONSOLE                          agent not connected │  64px
└────────────────────────────────────────────────────────────────┘
 56px            1fr (asymmetric)              340px
```

Rules:

- `grid-template-columns: 56px 1fr 340px` — deliberately unequal.
- Region separators are single hairlines (`--line-1`), not borders on boxes.
- The Core Field is the only scroll region.
- Below 1180px the context column drops **below** the core field (still one
  scroll region). Below 1000px the rail stays 56px — it is already minimal.
- No region has a background fill different from the canvas except the telemetry
  bar and console, which are marginally lifted to signal they are fixed.

---

# 5. Navigation rail

56px permanent icon rail. No brand block — the brand lives in the telemetry bar.

- Nine glyph targets, 40×40, `--r-1` (2px), stacked with 4px gaps.
- **Active marker:** a 2px × 16px cyan tick on the inline-start edge plus a
  brightened glyph. The tick animates with `scaleY`, reusing the mechanism already
  proven in the current sidebar.
- **Connection line:** a 1px vertical hairline runs the rail's full height behind
  the glyphs, with a brighter segment spanning the active item — a technical
  marker, not decoration.
- **Expansion:** on hover *or* keyboard focus the rail overlays outward to 200px
  showing labels. It overlays rather than pushes, so no reflow. `transform:
  translateX` + `opacity` only.
- **Labels:** every glyph keeps a real `aria-label`; the expanded label is
  `aria-hidden` so screen readers hear one name, not two.
- Keyboard: unchanged tab order, `:focus-visible` ring mandatory, and focus alone
  triggers expansion so keyboard users get labels without a mouse.

Sections unchanged: Home, Today, Money, Projects, واجهة, Content, Heart, Body,
Review.

---

# 6. Elfekky Core specification

The visual centre and the future agent/voice object. **SVG + CSS only.**

## Geometry (120×120 viewBox, rendered 132px)

| Layer | Radius | Description |
|---|---|---|
| Nucleus | 6 | Filled cyan dot, opacity breathes 0.55→1 |
| Inner ring | 22 | Solid hairline, 0.28 opacity |
| Segment ring | 34 | 24 ticks via `stroke-dasharray`, rotates slowly |
| Data ring | 46 | The North Star arc lives here (see §7) |
| Outer frame | 56 | Four 30° arc brackets at the diagonals, static |

Two rotating layers maximum. Counter-rotation (outer clockwise 90s, segment ring
anticlockwise 60s) reads as instrumentation rather than a spinner.

## State API

```ts
type CoreState =
  | "idle"       // slow breathing nucleus, slow rotation
  | "syncing"    // segment ring brightens + 2.4s scanner sweep
  | "offline"    // amber nucleus, rotation stopped, one broken arc
  | "pending"    // amber segment on the data ring + count in the hub
  | "conflict"   // red segment, nucleus double-pulse
  | "agentReady" // reserved: full cyan nucleus (NOT used yet)
  | "listening"  // reserved: outer ring amplitude
  | "thinking";  // reserved: fast segmented rotation

interface CoreProps {
  state: CoreState;
  /** 0–100, drives the data-ring arc. */
  progress: number;
  /** Queue depth, shown as a hub numeral when > 0. */
  pending?: number;
}
```

The last three states are **designed but not wired**. The component accepts them;
nothing emits them until the local agent exists. The telemetry bar will read
`CORE — OFFLINE` until then, because claiming otherwise would be a lie.

State is derived from the **existing canonical `deriveSyncState`** plus queue
counts. The Core introduces no new source of truth.

---

# 7. North Star radial visualization

Replaces the horizontal bar. The arc is drawn on the Core's data ring (r=46), so
the objective is *physically part of* the intelligence object rather than a
separate widget.

- **Sweep:** 260°, starting at 140° (bottom-left) running clockwise. The 100° gap
  at the bottom is where the hub numerals sit.
- **Track:** hairline at 0.12 opacity.
- **Fill:** `stroke-dasharray` + `stroke-dashoffset`, animated via
  `stroke-dashoffset` transition — one property, one element, composited cheaply,
  and unlike `width` it does not trigger layout.
- **Segmentation:** the fill is dashed into ~2° ticks so progress reads as
  discrete instrumentation, not a smooth gauge.
- **Milestone ticks:** 25 / 50 / 75% marked by 4px radial ticks outside the ring.
- **Numerals (hub, mono):** `35,500` prominent, `/ 250,000` dim, `14.2%` cyan,
  `214,500 REMAINING` micro-label.

At 14.2% the arc is a short bright segment against a long dim track — the *gap*
becomes the dominant visual fact, which is the honest reading of the situation.

Sprint progress (Day 3/90) is a **second, thinner arc** on the inner ring at 0.5
opacity — present, subordinate, no separate panel.

---

# 8. Big 3 execution layout

Mission lines, not rows. No container, no radius, no fill.

```
   ╭ 01 ─────────────────────────────────────────────────────
   │    Publish واجهة developer hiring form + start contractor bench
   ╰    ◆ P0   ⊘ DEEP WORK   واجهة Outreach System   ↗ 7 SEP
   ──────────────────────────────────────────────────────────
```

- **Sequence:** `01` `02` `03` in mono, dim, 24px — a technical index.
- **Separator:** a single hairline between items. No boxes.
- **Status marker:** a 6px diamond at the inline-start edge. Cyan = active, amber
  = pending sync, red = conflict, hollow = default. Shape *and* colour, so colour
  is never the only signal.
- **Metadata:** one micro line, mono, 10px, `0.08em` tracking, separated by spaces
  and glyph markers rather than pills. `P0` gets a filled diamond; Deep Work a
  `⊘`; due date an `↗`.
- **Completion affordance:** a 16px hairline square, not a rounded checkbox. On
  hover it fills cyan at low opacity.
- **Hover:** a 1px cyan tracer sweeps the line's leading edge (`scaleX` from the
  start, 220ms) and the row's text lifts to full brightness. Nothing moves
  position.
- **Pending sync:** amber diamond + amber `⧗ PENDING SYNC` micro-label + title at
  0.7 opacity with a hairline strike. Still visibly *not* confirmed.
- **Conflict:** red diamond + `⚠ CONFLICT` and the strike removed, because remote
  is authoritative.

`NEXT` is no longer repeated per row. Status appears only when it is *not* the
default, which is what makes it informative.

---

# 9. System telemetry model

Systems become nodes on a line, not cards.

```
MONEY ──── واجهة ──── CONTENT ──── SOCIAL ──── HEART ──── BODY ──── KOPY
  ●          ●           ◌            ◌          ●          ●        ◌
```

- A 1px horizontal rule with nodes sitting on it.
- Node glyph encodes liveness: `●` wired to real data, `◌` not yet implemented.
- Label in mono 10px beneath.
- Hover raises a hairline tooltip with the system's one-line description.
- Occupies ~64px total, versus four cards at ~120px.

Honest by construction: an unimplemented system shows a hollow node rather than
pretending to report.

## Project signals (context column)

Not the Projects database. Per project, one compact block:

```
TRADO                                    20,500 EGP
──────────────────────────────────────────────────
◆ ACTIVE   P0   Close the feedback loop, collect…
```

Name in sans, cash right-aligned in mono, a hairline, then a status diamond +
priority + truncated next action. Blocked projects get an amber diamond and a
`WAITING ON …` line. Two to four visible; the rest are not Home's business.

---

# 10. Command console

Not a chat input. A system prompt.

```
⌁  _                                          AGENT NOT CONNECTED   ⌘K
```

- Full-width band at the shell's bottom edge, separated by a hairline, background
  one step lifted from canvas.
- **Prompt glyph** `⌁` in cyan at 0.7 opacity — this is the Core's terminal, so it
  shares the Core's colour.
- **Caret:** a 1px × 14px cyan bar blinking at 1.2s (CSS `opacity` steps). The
  blink stops on focus, where a real caret takes over.
- **No rounded input, no send button, no placeholder bubble.** Zero radius.
- On focus: the hairline above the console brightens and a cyan tracer runs its
  full width once. Console focus is a system event.
- Right side: `AGENT NOT CONNECTED` in dim mono, plus the `⌘K` hint as bare mono
  text rather than a keycap chip.
- `⌘K` focus behaviour is preserved exactly.

---

# 11. Colour tokens

```css
/* Environment — deep blue-black, not neutral grey */
--void:        #04060c;   /* canvas */
--deep:        #070a12;   /* telemetry bar / console */
--lift:        #0b1020;   /* hover, rare fills */

/* Structure — light at low opacity, never grey borders */
--line-1: rgba(150, 190, 225, 0.10);  /* hairlines */
--line-2: rgba(150, 190, 225, 0.20);  /* emphasis */
--line-3: rgba(150, 190, 225, 0.32);  /* active */

/* Core identity */
--core:      #52d9ff;   /* electric cyan — intelligence, active */
--core-dim:  #1e7fa0;
--core-glow: rgba(82, 217, 255, 0.16);

/* Semantic */
--info:  #6ea8ff;   /* information */
--warn:  #ffb454;   /* pending sync, offline */
--crit:  #ff6b60;   /* conflict, failure */
--ok:    #4fe0a0;   /* success ONLY — never brand */

/* Text */
--text:   #e6eef7;
--text-2: #9db0c5;
--text-3: #5d7185;
```

Green survives **only** as `--ok`, for genuinely positive states. It is no longer
the accent for focus, progress, navigation or cash.

**Radius:** `--r-0: 0`, `--r-1: 2px`, `--r-2: 4px`. Nothing above 4px. Selected
panels use `clip-path` cut corners (8px diagonal) instead of rounding.

**Glow rule:** at most three glowing elements on screen; every glow ≤ 0.2 opacity
and ≤ 12px spread; no glow on anything larger than 56px.

---

# 12. Typography tokens

Two registers, deliberately contrasted.

```css
--font-sans: Inter, ui-sans-serif, system-ui, -apple-system, sans-serif;
--font-mono: "SF Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
--font-ar:   "SF Arabic", "Geeza Pro", "Noto Naskh Arabic", var(--font-sans);
```

| Token | Size | Family | Use |
|---|---|---|---|
| `--t-core` | 34px | mono | Core hub figure (35,500) |
| `--t-h1` | 20px | sans | Section headings — greeting demoted |
| `--t-h2` | 14px | sans 600 | Mission titles, project names |
| `--t-body` | 13px | sans | Prose |
| `--t-meta` | 11px | sans | Secondary |
| `--t-tick` | 10px | mono, 0.14em, upper | Telemetry labels ONLY |
| `--t-index` | 22px | mono | Mission sequence numerals |

Rules: mono is reserved for **numbers, labels and identifiers** — never prose.
Uppercase only at `--t-tick`. The greeting drops from 30px to 20px and moves into
the telemetry bar as a subordinate line. **11px stays the floor.** Never apply
negative tracking to Arabic; `dir="auto"` and the bidi separator strategy are
preserved verbatim.

---

# 13. Motion tokens

```css
--m-fast: 120ms;   /* hover, focus */
--m:     220ms;    /* state change, tracer */
--m-slow: 420ms;   /* reveal */
--m-num: 700ms;    /* arc / number transition */
--ease:  cubic-bezier(0.2, 0.8, 0.2, 1);
```

Continuous (idle) animations — **hard cap of three**:

| Motion | Element | Period | Property |
|---|---|---|---|
| Nucleus breathing | 12px dot | 4s | `opacity` |
| Segment ring | one `<g>` | 60s | `transform: rotate` |
| Outer frame | one `<g>` | 90s reverse | `transform: rotate` |

Conditional only: scanner sweep (syncing), console caret blink (unfocused), row
tracer (hover), arc transition (data change).

Forbidden: WebGL, canvas loops, particles, blur-heavy surfaces, `filter` on large
areas, any animation of layout properties.

---

# 14. Accessibility

- **Keyboard:** DOM order = visual order (rail → telemetry → core field → context →
  console). `⌘K` preserved. Rail expands on `:focus-within`, so labels are
  reachable without a pointer. No traps.
- **Focus:** 2px `--core` outline at 2px offset on every interactive element.
  Cyan on near-black measures ~9:1 — better than the outgoing green.
- **Contrast:** `--text` on `--void` ≈ 15:1; `--text-2` ≈ 7:1; `--text-3` used
  only ≥ 10px mono for non-essential labels. Semantic colours ≥ 4.5:1 on canvas.
- **Never colour alone:** every state carries a glyph — `◆` active, `⧗` pending,
  `⚠` conflict, `◌` not-implemented — plus text.
- **Reduced motion:** all three idle animations stop; rings render static; arcs
  jump to value; caret stops blinking (stays visible); tracers disabled. Hover and
  focus *feedback* is preserved, per the rule established in the previous
  milestone: remove movement, keep feedback.
- **SVG:** Core is `role="img"` with an `aria-label` describing state and progress
  in words. Decorative geometry is `aria-hidden`.
- **Arabic:** `dir="auto"` on every Notion string; separators remain outside
  auto-direction spans.

---

# 15. Performance budget

Target hardware: Intel i7 MacBook Pro, 16 GB, integrated graphics, with Gemma
later resident.

| Budget | Limit |
|---|---|
| Idle animated elements | ≤ 3 |
| Animated properties | `transform`, `opacity`, `stroke-dashoffset` only |
| Idle CPU | < 1% |
| Composited layers | ≤ 5 |
| CSS growth | ≤ +6 kB gz |
| JS growth | ≤ +4 kB gz |
| Blur / filter surfaces | 0 |
| Canvas / WebGL | 0 |

`stroke-dashoffset` is the one non-composited property permitted, on a single
≤132px SVG, only when data changes — a bounded, one-shot cost.

---

# 16. Component map

```
src/app/
  App.tsx                    REWRITTEN  4-region spatial shell
  components/
    SystemRail.tsx           NEW        56px icon rail (replaces Sidebar)
    TelemetryBar.tsx         NEW        system status strip (replaces TopBar)
    CommandConsole.tsx       REWRITTEN  system prompt (replaces CommandBar)
src/features/dashboard/
  HomeView.tsx               REWRITTEN  core field + context column
  components/
    ElfekkyCore.tsx          NEW        SVG nucleus + rings + North Star arc
    CoreField.tsx            NEW        core + hub numerals + sprint arc
    MissionList.tsx          NEW        Big 3 execution lines (replaces Big3List)
    ProjectSignals.tsx       NEW        compact signals (replaces ActiveProjects)
    SystemNodes.tsx          NEW        telemetry node line (replaces SystemStrip)
    FeedbackLoop.tsx         REWRITTEN  restyled, same honest empty state
src/components/ui/
  index.tsx                  REDUCED    Badge/Progress retired; AutoText, Empty,
                                        Notice, Skeleton kept and restyled
src/styles.css               REWRITTEN  new token system
```

**Untouched (zero changes):** `useDashboard.ts`, `replay.ts`, `types/domain.ts`,
`providers/*`, `integrations/notion/*`, `integrations/cache/*`, all of
`src-tauri/`. The redesign consumes the existing canonical sync state and queue —
it adds no data path.

---

# 17. Replaced vs reused

## Replaced

| Out | In | Why |
|---|---|---|
| `Sidebar` (232px text nav) | `SystemRail` (56px) | Admin-nav pattern |
| `TopBar` (greeting-first) | `TelemetryBar` | Header → instrumentation |
| `CommandBar` (chat input) | `CommandConsole` | Read as ChatGPT |
| `Big3List` (rounded rows) | `MissionList` | List furniture |
| `ActiveProjects` (cards) | `ProjectSignals` | Card grid |
| `SystemStrip` (4 cards) | `SystemNodes` | Cards for peripheral data |
| `NorthStar` + `SprintPanel` | `CoreField` + arcs | Two weak bars, equal weight |
| `Badge` | glyph + mono micro-labels | Chip density |
| `Progress` | radial arcs | Generic bar |
| Green accent system | cyan `--core` | Template success-green |
| 12/16px radii | 0–4px + cut corners | Rounded-rect SaaS |

## Reused

- **All data logic**: `useDashboard`, canonical `deriveSyncState`, queue client,
  `replay`, providers, mappers, Rust commands. Not one line.
- **Shell invariant**: fixed viewport, single scroll region, console as a real grid
  row — this is what makes overlap structurally impossible, and it survives.
- **`AutoText`** and the bidi separator strategy — hard-won, kept verbatim.
- **`Notice`**, **`Empty`**, **`Skeleton`** — restyled, same semantics and the same
  honest copy naming exact Notion properties.
- **Reduced-motion philosophy**: remove movement, keep feedback.
- **11px type floor**, `:focus-visible` discipline, logical properties.

---

# 18. Definition of done

1. `npm run typecheck`, `npm run build`, `cargo check` all clean.
2. Live Notion data renders identically (35,500 EGP, 3 Big 3, 9 projects).
3. Cached startup, degraded mode, pending sync, conflict, queue counts, `Sync now`,
   `⌘K`, Arabic, keyboard nav, reduced motion — all still work.
4. ≤ 3 idle animations; idle CPU < 1%.
5. No overlap or horizontal scroll at 1100 / 1280 / 1360 / 1440 px.
6. The screenshot is identifiable as Abdelrahman's Jarvis with all text removed.
