import type { LocalTelemetry } from "../../../integrations/localTelemetry";

interface Props {
  telemetry: LocalTelemetry | null;
}

const gb = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

function percent(value: number | null): number | null {
  return value === null || !Number.isFinite(value) ? null : Math.round(value);
}

function formatBytes(value: number | null): string {
  return value === null ? "—" : `${gb.format(value / 1_000_000_000)} GB`;
}

function Meter({ label, value, detail }: { label: string; value: number | null; detail: string }) {
  const shown = percent(value);
  return (
    <div className="telemetryMeter">
      <div className="meterHead">
        <span>{label}</span>
        <span>{shown === null ? "—" : `${shown}%`}</span>
      </div>
      <div className="meterTrack" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={shown ?? undefined}>
        <span style={{ width: shown === null ? "0%" : `${Math.min(100, shown)}%` }} />
      </div>
      <span className="meterDetail">{detail}</span>
    </div>
  );
}

export function LocalTelemetryPanel({ telemetry }: Props) {
  const memoryUsed = telemetry?.memory_total_bytes && telemetry.memory_available_bytes !== null
    ? ((telemetry.memory_total_bytes - telemetry.memory_available_bytes) / telemetry.memory_total_bytes) * 100
    : null;
  const diskUsed = telemetry?.disk_total_bytes && telemetry.disk_free_bytes !== null
    ? ((telemetry.disk_total_bytes - telemetry.disk_free_bytes) / telemetry.disk_total_bytes) * 100
    : null;

  return (
    <div className="localTelemetry">
      <Meter label="CPU load" value={telemetry?.cpu_load_percent ?? null} detail="local process view" />
      <Meter
        label="Memory"
        value={memoryUsed}
        detail={telemetry ? `${formatBytes(telemetry.memory_available_bytes)} available` : "probe unavailable"}
      />
      <Meter
        label="Disk"
        value={diskUsed}
        detail={telemetry ? `${formatBytes(telemetry.disk_free_bytes)} free` : "probe unavailable"}
      />
    </div>
  );
}
