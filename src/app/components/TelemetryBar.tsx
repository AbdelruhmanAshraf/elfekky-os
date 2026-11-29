/**
 * Telemetry bar — instrumentation, not a page header.
 *
 * Every readout is derived from the existing canonical sync state and queue. The
 * CORE readout says OFFLINE and will keep saying it until a local agent actually
 * exists: claiming Gemma is connected before it is would be a lie the rest of the
 * UI would then have to maintain.
 */

import type { CanonicalSyncState } from "../../features/dashboard/useDashboard";
import type { LocalTelemetry } from "../../integrations/localTelemetry";

interface Props {
  syncState: CanonicalSyncState;
  localTelemetry: LocalTelemetry | null;
  day: number;
  totalDays: number;
  greeting: string;
  clock: string;
  onSync: () => void;
}

interface Readout {
  key: string;
  value: string;
  glyph: string;
  tone: "" | "on" | "warn" | "crit";
}

export function TelemetryBar({ syncState, localTelemetry, day, totalDays, greeting, clock, onSync }: Props) {
  const notion: Readout =
    syncState.kind === "live"
      ? { key: "notion", value: "live", glyph: "●", tone: "on" }
      : syncState.kind === "offlineCached"
        ? { key: "notion", value: "offline", glyph: "◍", tone: "warn" }
        : syncState.kind === "failedCached"
          ? { key: "notion", value: "failed", glyph: "◍", tone: "warn" }
          : syncState.kind === "failedNoCache"
            ? { key: "notion", value: "no data", glyph: "○", tone: "crit" }
            : syncState.kind === "demo"
              ? { key: "notion", value: "demo", glyph: "◌", tone: "warn" }
              : { key: "notion", value: "syncing", glyph: "◌", tone: "on" };

  const cache: Readout = syncState.showingCache
    ? { key: "cache", value: "serving", glyph: "◍", tone: "warn" }
    : { key: "cache", value: "current", glyph: "◌", tone: "" };

  const queue: Readout =
    syncState.conflictCount > 0
      ? { key: "queue", value: `${syncState.conflictCount} conflict`, glyph: "△", tone: "crit" }
      : syncState.failedCount > 0
        ? { key: "queue", value: `${syncState.failedCount} failed`, glyph: "△", tone: "crit" }
        : syncState.pendingCount > 0
          ? { key: "queue", value: String(syncState.pendingCount), glyph: "△", tone: "warn" }
          : { key: "queue", value: "0", glyph: "△", tone: "" };

  const core: Readout = localTelemetry?.llm_target === "GEMINI"
    ? { key: "core", value: "gemini", glyph: "●", tone: "on" }
    : { key: "core", value: "offline", glyph: "○", tone: "" };

  return (
    <header className="telemetry">
      <div className="telemetryId">
        <span className="osName">Elfekky OS</span>
        <span className="tick">
          day {String(day).padStart(2, "0")} / {totalDays}
        </span>
        <span className="tick">{clock}</span>
        <span className="telemetryGreeting">{greeting}</span>
      </div>

      <div className="readouts">
        {[notion, cache, queue, core].map((r) => (
          <span className={`readout ${r.tone}`} key={r.key}>
            <span className="glyph" aria-hidden="true">
              {r.glyph}
            </span>
            <span className="readoutKey">{r.key}</span>
            <span className="readoutValue">{r.value}</span>
          </span>
        ))}

        <button
          type="button"
          className="syncAction"
          onClick={onSync}
          disabled={syncState.busy}
          aria-busy={syncState.busy}
        >
          {syncState.busy ? "syncing" : "sync"}
        </button>
      </div>
    </header>
  );
}
