/**
 * Elfekky Core — the visual nucleus and the future agent/voice object.
 *
 * SVG + CSS transforms only: no WebGL, no canvas, no particles. Static mesh and
 * orbit geometry add density without adding another animation loop.
 *
 * The North Star arc is drawn ON this object rather than beside it, so the
 * objective is physically part of the intelligence rather than a separate widget.
 *
 * Voice states are driven by the Jarvis voice surface; the Core remains a visual
 * state object and does not claim tool access or OS control.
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

const C = 100; // centre
const R_DATA = 74;
const R_SPRINT = 36;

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
  const segCirc = 2 * Math.PI * 56;
  const segDash = `1.5 ${(segCirc / 24 - 1.5).toFixed(2)}`;

  return (
    <svg className={`elfekkyCore state-${state}`} viewBox="0 0 200 200" role="img" aria-label={label}>
      {/* ── Outer frame: four corner brackets, counter-rotating ── */}
      <g className={stalled ? undefined : "ringFrame"} aria-hidden="true">
        {[45, 135, 225, 315].map((a) => (
          <path
            key={a}
            d={arcPath(90, a - 15, 30)}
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
      {/* Static orbital instrument: visual depth without particle effects. */}
      <g className="orbitGeometry" aria-hidden="true">
        <ellipse cx={C} cy={C} rx="68" ry="26" fill="none" stroke="var(--line-1)" strokeWidth="1" />
        <ellipse cx={C} cy={C} rx="26" ry="68" fill="none" stroke="var(--line-1)" strokeWidth="1" />
        <ellipse cx={C} cy={C} rx="68" ry="42" fill="none" stroke="var(--line-1)" strokeWidth="1" transform={`rotate(-28 ${C} ${C})`} />
        {[0, 45, 90, 135].map((angle) => {
          const [x, y] = pt(78, angle);
          return <circle key={angle} cx={x} cy={y} r="2" fill="var(--core-dim)" />;
        })}
      </g>

      <circle
        className={stalled ? undefined : "ringSeg"}
        cx={C}
        cy={C}
        r="56"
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
          <path d={arcPath(56, 0, 46)} fill="none" stroke={accent} strokeWidth="3" opacity="0.9" />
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
