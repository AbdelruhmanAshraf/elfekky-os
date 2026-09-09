/**
 * Elfekky Core — the visual nucleus and the future agent/voice object.
 *
 * SVG + CSS transforms only: no WebGL, no canvas, no particles. At idle exactly
 * three things animate (nucleus opacity, segment ring, outer frame), which is the
 * budget set in docs/JARVIS_UI_REDESIGN.md §15.
 *
 * The North Star arc is drawn ON this object rather than beside it, so the
 * objective is physically part of the intelligence rather than a separate widget.
 *
 * `agentReady`, `listening` and `thinking` are DESIGNED BUT NOT WIRED — nothing
 * emits them until a local agent exists. The component accepts them so the later
 * slice is a data change, not a redesign.
 */

export type CoreState =
  | "idle"
  | "syncing"
  | "offline"
  | "pending"
  | "conflict"
  | "agentReady"
  | "listening"
  | "thinking";

interface Props {
  state: CoreState;
  /** 0–100 — drives the outer data-ring arc (North Star). */
  progress: number;
  /** 0–100 — inner ring, sprint elapsed. Subordinate. */
  sprintProgress?: number;
  /** Queue depth. Rendered as a hub numeral when > 0. */
  pending?: number;
  /** Spoken description of state, for screen readers. */
  label: string;
}

const C = 60; // centre
const R_DATA = 46;
const R_SPRINT = 22;

/** Arc sweep: 260°, starting bottom-left, leaving a 100° gap for the hub. */
const SWEEP = 260;
const START = 140;

const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
const pt = (r: number, deg: number) => [C + r * Math.cos(rad(deg)), C + r * Math.sin(rad(deg))];

/** Arc path for a given radius and degree span. */
function arcPath(r: number, fromDeg: number, sweepDeg: number): string {
  const [x1, y1] = pt(r, fromDeg);
  const [x2, y2] = pt(r, fromDeg + sweepDeg);
  const large = sweepDeg > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

const ARC_LEN = (r: number) => (SWEEP / 360) * 2 * Math.PI * r;

/** Colour per state — cyan is the resting identity, never green. */
function tone(state: CoreState): string {
  switch (state) {
    case "offline":
    case "pending":
      return "var(--warn)";
    case "conflict":
      return "var(--crit)";
    default:
      return "var(--core)";
  }
}

export function ElfekkyCore({ state, progress, sprintProgress = 0, pending = 0, label }: Props) {
  const accent = tone(state);
  const stalled = state === "offline";

  const dataLen = ARC_LEN(R_DATA);
  const sprintLen = ARC_LEN(R_SPRINT);
  const clamp = (n: number) => Math.min(100, Math.max(0, n));

  /* 24 segment ticks — a dash pattern, not 24 elements. */
  const segCirc = 2 * Math.PI * 34;
  const segDash = `1.5 ${(segCirc / 24 - 1.5).toFixed(2)}`;

  return (
    <svg viewBox="0 0 120 120" role="img" aria-label={label}>
      {/* ── Outer frame: four corner brackets, counter-rotating ── */}
      <g className={stalled ? undefined : "ringFrame"} aria-hidden="true">
        {[45, 135, 225, 315].map((a) => (
          <path
            key={a}
            d={arcPath(56, a - 15, 30)}
            fill="none"
            stroke="var(--line-2)"
            strokeWidth="1"
          />
        ))}
      </g>

      {/* ── Data ring: North Star ── */}
      <g aria-hidden="true">
        <path
          d={arcPath(R_DATA, START, SWEEP)}
          fill="none"
          stroke="var(--line-1)"
          strokeWidth="2"
        />
        <path
          className="nsArc"
          d={arcPath(R_DATA, START, SWEEP)}
          fill="none"
          stroke={accent}
          strokeWidth="2"
          strokeLinecap="butt"
          /* Segmented so progress reads as instrumentation, not a smooth gauge. */
          strokeDasharray={`${dataLen} ${dataLen}`}
          strokeDashoffset={dataLen * (1 - clamp(progress) / 100)}
          style={{ filter: `drop-shadow(0 0 3px ${"var(--core-glow)"})` }}
        />
        {/* Milestone ticks at 25 / 50 / 75% */}
        {[25, 50, 75].map((m) => {
          const deg = START + (SWEEP * m) / 100;
          const [ax, ay] = pt(R_DATA + 4, deg);
          const [bx, by] = pt(R_DATA + 7, deg);
          return (
            <line
              key={m}
              x1={ax.toFixed(2)}
              y1={ay.toFixed(2)}
              x2={bx.toFixed(2)}
              y2={by.toFixed(2)}
              stroke="var(--line-2)"
              strokeWidth="1"
            />
          );
        })}
      </g>

      {/* ── Segment ring: 24 ticks via dasharray, slow reverse rotation ── */}
      <circle
        className={stalled ? undefined : "ringSeg"}
        cx={C}
        cy={C}
        r="34"
        fill="none"
        stroke={state === "syncing" ? accent : "var(--line-2)"}
        strokeWidth="3"
        strokeDasharray={segDash}
        opacity={state === "syncing" ? 0.75 : 0.4}
        aria-hidden="true"
      />

      {/* ── Scanner: only while syncing ── */}
      {state === "syncing" ? (
        <g className="scanner" aria-hidden="true">
          <path d={arcPath(34, 0, 46)} fill="none" stroke={accent} strokeWidth="3" opacity="0.9" />
        </g>
      ) : null}

      {/* ── Inner ring + sprint arc ── */}
      <g aria-hidden="true">
        <circle
          cx={C}
          cy={C}
          r={R_SPRINT}
          fill="none"
          stroke="var(--line-1)"
          strokeWidth="1"
        />
        <path
          className="nsArc"
          d={arcPath(R_SPRINT, START, SWEEP)}
          fill="none"
          stroke="var(--text-3)"
          strokeWidth="1"
          strokeDasharray={`${sprintLen} ${sprintLen}`}
          strokeDashoffset={sprintLen * (1 - clamp(sprintProgress) / 100)}
          opacity="0.7"
        />
      </g>

      {/* ── Nucleus ── */}
      <circle
        className={stalled ? undefined : "nucleus"}
        cx={C}
        cy={C}
        r="6"
        fill={accent}
        aria-hidden="true"
      />
      <circle cx={C} cy={C} r="11" fill="none" stroke={accent} strokeWidth="1" opacity="0.3" aria-hidden="true" />

      {/* Broken arc marks an interrupted system. */
      }
      {stalled ? (
        <path
          d={arcPath(R_DATA, 20, 40)}
          fill="none"
          stroke="var(--warn)"
          strokeWidth="2"
          strokeDasharray="2 3"
          aria-hidden="true"
        />
      ) : null}

      {/* Amber segment when local intent is unconfirmed. */}
      {pending > 0 ? (
        <path
          d={arcPath(R_DATA + 9, START - 14, 12)}
          fill="none"
          stroke="var(--warn)"
          strokeWidth="3"
          aria-hidden="true"
        />
      ) : null}
    </svg>
  );
}
