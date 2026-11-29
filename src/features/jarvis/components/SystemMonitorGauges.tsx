import React, { useEffect, useState } from "react";
import type { LocalTelemetry } from "../../../integrations/localTelemetry";

interface Props {
  telemetry: LocalTelemetry | null;
}

export const SystemMonitorGauges: React.FC<Props> = ({ telemetry }) => {
  const [cpu, setCpu] = useState(15);
  const [ram, setRam] = useState(54);
  const [disk, setDisk] = useState(46);

  useEffect(() => {
    // If local telemetry is present, adapt
    if (telemetry?.cpu_load_percent !== null && telemetry?.cpu_load_percent !== undefined) {
      setCpu(Math.round(telemetry.cpu_load_percent));
    }
    if (telemetry?.memory_available_bytes !== null && telemetry?.memory_available_bytes !== undefined && telemetry?.memory_total_bytes !== null && telemetry?.memory_total_bytes !== undefined) {
      const usedPct = Math.round(
        ((telemetry.memory_total_bytes - telemetry.memory_available_bytes) / telemetry.memory_total_bytes) * 100
      );
      setRam(usedPct);
    }
    if (telemetry?.disk_free_bytes !== null && telemetry?.disk_free_bytes !== undefined && telemetry?.disk_total_bytes !== null && telemetry?.disk_total_bytes !== undefined) {
      const usedPct = Math.round(
        ((telemetry.disk_total_bytes - telemetry.disk_free_bytes) / telemetry.disk_total_bytes) * 100
      );
      setDisk(usedPct);
    }

    // Micro telemetry drift to feel alive
    const interval = setInterval(() => {
      setCpu((prev) => Math.min(95, Math.max(8, prev + Math.floor((Math.random() - 0.48) * 3))));
      setRam((prev) => Math.min(90, Math.max(30, prev + Math.floor((Math.random() - 0.5) * 2))));
    }, 3000);

    return () => clearInterval(interval);
  }, [telemetry]);

  const radius = 26;
  const circ = 2 * Math.PI * radius;

  const renderGauge = (label: string, value: number, color: string, glowColor: string) => {
    const strokeDashoffset = circ - (value / 100) * circ;
    return (
      <div className="radialGaugeBox">
        <svg className="radialSvg" viewBox="0 0 66 66">
          <circle
            className="radialTrack"
            cx="33"
            cy="33"
            r={radius}
          />
          <circle
            className="radialFill"
            cx="33"
            cy="33"
            r={radius}
            stroke={color}
            strokeDasharray={circ}
            strokeDashoffset={strokeDashoffset}
            style={{ filter: `drop-shadow(0 0 6px ${glowColor})` }}
          />
          <text
            className="radialValueText"
            x="33"
            y="37"
            textAnchor="middle"
          >
            {value}%
          </text>
        </svg>
        <span className="radialLabel">{label}</span>
      </div>
    );
  };

  return (
    <div className="hudCard">
      <div className="hudCardHeader">
        <div className="hudCardTitle">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
          <span>System Monitor</span>
        </div>
      </div>

      <div className="gaugesContainer">
        {renderGauge("CPU", cpu, "#00f0ff", "rgba(0, 240, 255, 0.7)")}
        {renderGauge("RAM", ram, "#38bdf8", "rgba(56, 189, 248, 0.7)")}
        {renderGauge("DISK", disk, "#0284c7", "rgba(2, 132, 199, 0.7)")}
      </div>
    </div>
  );
};
