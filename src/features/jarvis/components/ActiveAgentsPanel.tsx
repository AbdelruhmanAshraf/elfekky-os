import React, { useEffect, useRef } from "react";
import type { AgentItem } from "../types";

interface Props {
  onSelectAgent: (agent: AgentItem) => void;
  onViewAll?: () => void;
}

// Mini waveform canvas for each agent
const AgentWaveform: React.FC<{ color: string; active: boolean }> = ({ color, active }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let t = Math.random() * 100;
    const barCount = 18;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      t += active ? 0.08 : 0.02;

      const w = canvas.width / barCount;
      for (let i = 0; i < barCount; i++) {
        const heightMultiplier = active ? 0.85 : 0.25;
        const h = Math.abs(Math.sin(t + i * 0.45)) * canvas.height * heightMultiplier + 2;
        const x = i * w;
        const y = canvas.height - h;

        ctx.fillStyle = active ? color : "rgba(148, 163, 184, 0.25)";
        ctx.fillRect(x + 1, y, Math.max(1, w - 2), h);
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [color, active]);

  return <canvas ref={canvasRef} className="agentWaveCanvas" width={100} height={20} />;
};

export const ActiveAgentsPanel: React.FC<Props> = ({ onSelectAgent, onViewAll }) => {
  const agents: AgentItem[] = [
    {
      id: "coding_agent",
      name: "Coding Agent",
      role: "Full-Stack Development & Architecture",
      status: "active",
      statusText: "Active",
      color: "#10b981",
      icon: "</>",
      activity: "Optimizing HUD WebGL shaders & state tree",
      tasksCompleted: 42,
      memoryUsage: "480 MB",
      latency: "18ms",
    },
    {
      id: "research_agent",
      name: "Research Agent",
      role: "Knowledge & Deep Web Retrieval",
      status: "active",
      statusText: "Active",
      color: "#00f0ff",
      icon: "🔍",
      activity: "Indexing engineering research papers",
      tasksCompleted: 28,
      memoryUsage: "320 MB",
      latency: "45ms",
    },
    {
      id: "memory_agent",
      name: "Memory Agent",
      role: "Episodic & Semantic Vector Store",
      status: "standby",
      statusText: "Standby",
      color: "#a855f7",
      icon: "💾",
      activity: "Vector sync idle, waiting for triggers",
      tasksCompleted: 115,
      memoryUsage: "612 MB",
      latency: "12ms",
    },
    {
      id: "browser_agent",
      name: "Browser Agent",
      role: "Autonomous Web & CDP Automation",
      status: "standby",
      statusText: "Standby",
      color: "#f59e0b",
      icon: "🌐",
      activity: "Headless session in warm standby pool",
      tasksCompleted: 19,
      memoryUsage: "210 MB",
      latency: "85ms",
    },
    {
      id: "task_agent",
      name: "Task Agent",
      role: "Priority Queue & Notion Sync Engine",
      status: "standby",
      statusText: "Standby",
      color: "#38bdf8",
      icon: "📋",
      activity: "Polling offline queue (2 items pending)",
      tasksCompleted: 64,
      memoryUsage: "180 MB",
      latency: "22ms",
    },
    {
      id: "system_agent",
      name: "System Agent",
      role: "Host Health, Daemon & Security Guard",
      status: "standby",
      statusText: "Standby",
      color: "#10b981",
      icon: "🛡️",
      activity: "Host telemetry nominal, sandbox secured",
      tasksCompleted: 240,
      memoryUsage: "95 MB",
      latency: "4ms",
    },
  ];

  return (
    <div className="hudCard">
      <div className="hudCardHeader">
        <div className="hudCardTitle">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="4" y="8" width="16" height="12" rx="2" />
            <circle cx="9" cy="13" r="1" />
            <circle cx="15" cy="13" r="1" />
            <line x1="12" y1="4" x2="12" y2="8" />
          </svg>
          <span>Active Agents</span>
        </div>
        <button className="hudCardActionLink" onClick={onViewAll}>
          <span>View All</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      <div className="agentsGrid">
        {agents.map((agent) => (
          <div
            key={agent.id}
            className="agentCard"
            onClick={() => onSelectAgent(agent)}
            title={`Click to inspect ${agent.name}`}
          >
            <div className="agentCardHead">
              <div className="agentIconName">
                <span style={{ fontSize: 13, color: agent.color, fontWeight: 700 }}>
                  {agent.icon}
                </span>
                <span className="agentName">{agent.name}</span>
              </div>
              <span className="agentStatusDot" style={{ color: agent.color }}>
                <span
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    backgroundColor: agent.color,
                    boxShadow: agent.status === "active" ? `0 0 8px ${agent.color}` : "none",
                  }}
                />
                {agent.statusText}
              </span>
            </div>

            {/* Live activity waveform */}
            <AgentWaveform color={agent.color} active={agent.status === "active"} />
          </div>
        ))}
      </div>
    </div>
  );
};
