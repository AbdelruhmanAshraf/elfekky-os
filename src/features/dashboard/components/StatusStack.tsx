import type { CanonicalSyncState } from "../useDashboard";
import type { LocalTelemetry } from "../../../integrations/localTelemetry";

interface Props {
  syncState: CanonicalSyncState;
  localTelemetry: LocalTelemetry | null;
}

interface StatusLine {
  label: string;
  value: string;
  tone?: "ok" | "warn" | "crit";
}

function statusLines(sync: CanonicalSyncState, telemetry: LocalTelemetry | null): StatusLine[] {
  const notion =
    sync.kind === "live"
      ? { value: "LIVE", tone: "ok" as const }
      : sync.kind === "failedNoCache"
        ? { value: "FAILED", tone: "crit" as const }
        : sync.kind === "demo"
          ? { value: "DEMO", tone: "warn" as const }
          : sync.kind === "loading"
            ? { value: "SYNCING", tone: "warn" as const }
            : sync.kind === "cachedRefreshing"
              ? { value: "CACHED", tone: "warn" as const }
            : { value: "CACHED", tone: "warn" as const };

  const cache = sync.kind === "cachedRefreshing" ? "REFRESHING" : sync.showingCache ? "SERVING" : "CURRENT";
  const queue =
    sync.conflictCount > 0
      ? "CONFLICT"
      : sync.failedCount > 0
        ? "FAILED"
        : sync.pendingCount > 0
          ? `${sync.pendingCount} PENDING`
          : "0";
  const target = telemetry?.llm_target ?? "GEMINI";
  const model = telemetry?.llm_model ?? "gemini-3.8-flash";
  const remote = target === "GEMINI";

  return [
    { label: "Notion", value: notion.value, tone: notion.tone },
    { label: "Cache", value: cache, tone: sync.showingCache ? "warn" : undefined },
    { label: "Queue", value: queue, tone: sync.conflictCount || sync.failedCount ? "crit" : sync.pendingCount ? "warn" : undefined },
    { label: "AI route", value: remote ? `${target} · STREAMING` : telemetry?.ollama.reachable ? "OLLAMA · LOOPBACK" : "NOT CONNECTED", tone: remote || telemetry?.ollama.reachable ? "ok" : undefined },
    { label: "Model", value: remote || !telemetry?.ollama.loaded_models[0] ? `${model} · CONFIGURED` : `${telemetry.ollama.loaded_models[0]} · LOADED` },
    { label: "Agent", value: "NOT CONNECTED" },
    { label: "Voice", value: "READY · STT/TTS", tone: "ok" },
    { label: "Social", value: "NOT INTEGRATED · PHASE 2.5" },
  ];
}

export function StatusStack({ syncState, localTelemetry }: Props) {
  return (
    <div className="statusStack" aria-label="OS status">
      {statusLines(syncState, localTelemetry).map((line) => (
        <div className="statusLine" key={line.label}>
          <span className="statusKey">{line.label}</span>
          <span className={`statusValue${line.tone ? ` ${line.tone}` : ""}`}>{line.value}</span>
        </div>
      ))}
    </div>
  );
}
