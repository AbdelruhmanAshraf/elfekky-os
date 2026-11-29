import React from "react";
import type { LlmProvider } from "../types";

interface Props {
  onManageProviders?: () => void;
}

export const LlmStatusGrid: React.FC<Props> = ({ onManageProviders }) => {
  const providers: LlmProvider[] = [
    {
      id: "gemini_missions",
      name: "Gemini Missions",
      status: "connected",
      statusLabel: "Connected",
      color: "#10b981",
      model: "gemini-3.8-flash",
    },
    {
      id: "gemini_live",
      name: "Gemini Live",
      status: "connected",
      statusLabel: "Connected",
      color: "#00f0ff",
      model: "gemini-3.1-flash-live-preview",
    },
  ];

  return (
    <div className="hudCard">
      <div className="hudCardHeader">
        <div className="hudCardTitle">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7" />
            <rect x="14" y="3" width="7" height="7" />
            <rect x="14" y="14" width="7" height="7" />
            <rect x="3" y="14" width="7" height="7" />
          </svg>
          <span>LLM Status</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--j-cyan)" }}>
          <span>2 Connected</span>
        </div>
      </div>

      <div className="llmGrid">
        {providers.map((p) => (
          <div key={p.id} className="llmPill" title={`${p.name} - ${p.model} (${p.statusLabel})`}>
            <div
              className="llmStatusDot"
              style={{
                backgroundColor: p.color,
                boxShadow: p.status === "connected" ? `0 0 6px ${p.color}` : "none",
              }}
            />
            <span className="llmName">{p.name}</span>
            <span className="llmStatusText">{p.statusLabel}</span>
          </div>
        ))}
      </div>

      <div style={{ padding: "0 14px 10px 14px", textAlign: "right" }}>
        <button className="hudCardActionLink" onClick={onManageProviders}>
          <span>Manage Providers</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </div>
  );
};
