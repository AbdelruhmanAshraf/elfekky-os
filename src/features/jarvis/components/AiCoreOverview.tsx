import React from "react";

export const AiCoreOverview: React.FC = () => {
  const coreStats = [
    {
      title: "AI Core",
      value: "4-Core",
      color: "#00f0ff",
      bgColor: "rgba(0, 240, 255, 0.15)",
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#00f0ff" strokeWidth="2">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
        </svg>
      ),
    },
    {
      title: "Memory",
      value: "3.38GB Stored",
      color: "#38bdf8",
      bgColor: "rgba(56, 189, 248, 0.15)",
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2">
          <path d="M4 6c0 1.66 3.58 3 8 3s8-1.34 8-3-3.58-3-8-3-8 1.34-8 3z" />
          <path d="M4 6v6c0 1.66 3.58 3 8 3s8-1.34 8-3V6" />
          <path d="M4 12v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6" />
        </svg>
      ),
    },
    {
      title: "Voice",
      value: "Online",
      color: "#00f0ff",
      bgColor: "rgba(0, 240, 255, 0.15)",
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#00f0ff" strokeWidth="2">
          <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
          <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        </svg>
      ),
    },
    {
      title: "Agents",
      value: "3 Running",
      color: "#a855f7",
      bgColor: "rgba(168, 85, 247, 0.15)",
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2">
          <rect x="3" y="11" width="18" height="10" rx="2" />
          <circle cx="12" cy="5" r="2" />
          <path d="M12 7v4" />
        </svg>
      ),
    },
    {
      title: "LLMs",
      value: "2 Connected",
      color: "#f59e0b",
      bgColor: "rgba(245, 158, 11, 0.15)",
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2">
          <circle cx="12" cy="12" r="3" />
          <circle cx="19" cy="5" r="2" />
          <circle cx="5" cy="5" r="2" />
          <circle cx="19" cy="19" r="2" />
          <circle cx="5" cy="19" r="2" />
          <line x1="7" y1="6.5" x2="10" y2="10.5" />
          <line x1="17" y1="6.5" x2="14" y2="10.5" />
        </svg>
      ),
    },
    {
      title: "System",
      value: "Optimal",
      color: "#10b981",
      bgColor: "rgba(16, 185, 129, 0.15)",
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      ),
    },
  ];

  return (
    <div className="hudCard">
      <div className="hudCardHeader">
        <div className="hudCardTitle">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
            <line x1="8" y1="21" x2="16" y2="21" />
            <line x1="12" y1="17" x2="12" y2="21" />
          </svg>
          <span>AI Core Overview</span>
        </div>
      </div>

      <div className="aiOverviewList">
        {coreStats.map((stat) => (
          <div key={stat.title} className="aiOverviewRow">
            <div className="aiOverviewLabelGroup">
              <div
                className="aiOverviewIcon"
                style={{
                  backgroundColor: stat.bgColor,
                  boxShadow: `0 0 8px ${stat.color}33`,
                }}
              >
                {stat.icon}
              </div>
              <span className="aiOverviewTitle">{stat.title}</span>
            </div>
            <span className="aiOverviewValue" style={{ color: stat.color }}>
              {stat.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
