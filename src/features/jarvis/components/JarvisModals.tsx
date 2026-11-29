import React, { useState } from "react";
import type { AgentItem } from "../types";

// ── Search Command Palette Modal ──────────────────────────────────────
interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onExecuteCommand: (cmd: string) => void;
}

export const JarvisSearchModal: React.FC<SearchModalProps> = ({
  open,
  onClose,
  onExecuteCommand,
}) => {
  const [query, setQuery] = useState("");

  if (!open) return null;

  const commands = [
    { label: "Sync Notion Workspaces", icon: "🔄", category: "System" },
    { label: "Check Overdue Tasks", icon: "⚠️", category: "Tasks" },
    { label: "Generate Daily Executive Briefing", icon: "🎙️", category: "AI Core" },
    { label: "Inspect LLM Connectivity", icon: "⚡", category: "AI Core" },
    { label: "Toggle Focus Mode (DND)", icon: "🎯", category: "Productivity" },
    { label: "Trigger Coding Agent Refactor", icon: "💻", category: "Agents" },
    { label: "Analyze Memory Constellation Map", icon: "🧬", category: "Memory" },
  ];

  const filtered = commands.filter((c) =>
    c.label.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="jarvisModalBackdrop" onClick={onClose}>
      <div className="jarvisModalBox" onClick={(e) => e.stopPropagation()}>
        <div className="jarvisModalHeader">
          <div className="jarvisModalTitle">COMMAND PALETTE</div>
          <button className="jarvisModalCloseBtn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--j-border)" }}>
          <input
            autoFocus
            type="text"
            placeholder="Type a command or search systems... (Esc to exit)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              width: "100%",
              background: "rgba(14, 28, 54, 0.6)",
              border: "1px solid var(--j-border-hover)",
              borderRadius: "8px",
              padding: "10px 14px",
              color: "#ffffff",
              fontSize: "13px",
              fontFamily: "var(--j-font-sans)",
              outline: "none",
            }}
          />
        </div>

        <div className="jarvisModalBody" style={{ maxHeight: 320, padding: "10px 14px" }}>
          {filtered.length === 0 ? (
            <div style={{ padding: 20, textAlign: "center", color: "var(--j-text-muted)" }}>
              No commands found matching "{query}"
            </div>
          ) : (
            filtered.map((cmd) => (
              <div
                key={cmd.label}
                onClick={() => {
                  onExecuteCommand(cmd.label);
                  onClose();
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                  marginBottom: "4px",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "rgba(14, 28, 54, 0.8)";
                  e.currentTarget.style.borderColor = "var(--j-cyan)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 16 }}>{cmd.icon}</span>
                  <span style={{ fontSize: 13, fontWeight: 500, color: "var(--j-text)" }}>
                    {cmd.label}
                  </span>
                </div>
                <span className="kbdBadge">{cmd.category}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// ── Agent Inspector Modal ─────────────────────────────────────────────
interface AgentModalProps {
  agent: AgentItem | null;
  onClose: () => void;
  onToggleStatus: (id: string) => void;
}

export const JarvisAgentModal: React.FC<AgentModalProps> = ({
  agent,
  onClose,
  onToggleStatus,
}) => {
  if (!agent) return null;

  return (
    <div className="jarvisModalBackdrop" onClick={onClose}>
      <div className="jarvisModalBox" onClick={(e) => e.stopPropagation()}>
        <div className="jarvisModalHeader">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 20 }}>{agent.icon}</span>
            <div className="jarvisModalTitle">{agent.name}</div>
          </div>
          <button className="jarvisModalCloseBtn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="jarvisModalBody">
          <div style={{ marginBottom: 16 }}>
            <span style={{ fontSize: 11, color: "var(--j-text-muted)", textTransform: "uppercase" }}>
              Designation & Role
            </span>
            <div style={{ fontSize: 14, fontWeight: 600, color: "var(--j-text)", marginTop: 2 }}>
              {agent.role}
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div
              style={{
                padding: "10px",
                background: "rgba(14, 28, 54, 0.4)",
                borderRadius: "8px",
                border: "1px solid rgba(56, 189, 248, 0.1)",
              }}
            >
              <div style={{ fontSize: 10, color: "var(--j-text-muted)" }}>STATUS</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: agent.color, marginTop: 4 }}>
                {agent.statusText.toUpperCase()}
              </div>
            </div>

            <div
              style={{
                padding: "10px",
                background: "rgba(14, 28, 54, 0.4)",
                borderRadius: "8px",
                border: "1px solid rgba(56, 189, 248, 0.1)",
              }}
            >
              <div style={{ fontSize: 10, color: "var(--j-text-muted)" }}>MEMORY ALLOCATED</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "var(--j-cyan)", marginTop: 4 }}>
                {agent.memoryUsage}
              </div>
            </div>

            <div
              style={{
                padding: "10px",
                background: "rgba(14, 28, 54, 0.4)",
                borderRadius: "8px",
                border: "1px solid rgba(56, 189, 248, 0.1)",
              }}
            >
              <div style={{ fontSize: 10, color: "var(--j-text-muted)" }}>TASKS PROCESSED</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#ffffff", marginTop: 4 }}>
                {agent.tasksCompleted}
              </div>
            </div>

            <div
              style={{
                padding: "10px",
                background: "rgba(14, 28, 54, 0.4)",
                borderRadius: "8px",
                border: "1px solid rgba(56, 189, 248, 0.1)",
              }}
            >
              <div style={{ fontSize: 10, color: "var(--j-text-muted)" }}>INFERENCE LATENCY</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "var(--j-green)", marginTop: 4 }}>
                {agent.latency}
              </div>
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <span style={{ fontSize: 11, color: "var(--j-text-muted)", textTransform: "uppercase" }}>
              Current Pipeline Execution
            </span>
            <div
              style={{
                padding: "10px 12px",
                background: "rgba(2, 6, 16, 0.6)",
                border: "1px solid rgba(56, 189, 248, 0.2)",
                borderRadius: "8px",
                fontFamily: "var(--j-font-mono)",
                fontSize: "12px",
                color: "var(--j-cyan)",
                marginTop: 6,
              }}
            >
              &gt; {agent.activity}
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button
              className="quickCmdBtn"
              style={{ flex: 1, justifyContent: "center" }}
              onClick={() => onToggleStatus(agent.id)}
            >
              {agent.status === "active" ? "Pause Agent" : "Activate Agent"}
            </button>
            <button
              className="quickCmdBtn"
              style={{
                flex: 1,
                justifyContent: "center",
                borderColor: "rgba(239, 68, 68, 0.4)",
                color: "#ff7b72",
              }}
              onClick={onClose}
            >
              Close Inspector
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Executive Briefing Modal ──────────────────────────────────────────
interface BriefingModalProps {
  open: boolean;
  onClose: () => void;
}

export const JarvisBriefingModal: React.FC<BriefingModalProps> = ({ open, onClose }) => {
  const [speaking, setSpeaking] = useState(false);

  if (!open) return null;

  const handleSpeak = () => {
    if ("speechSynthesis" in window) {
      if (speaking) {
        window.speechSynthesis.cancel();
        setSpeaking(false);
        return;
      }
      const text =
        "Good morning Commander Abdelrahman. JARVIS system operational at 99.9% uptime. You have 3 Big Three missions queued for today. Two tasks in the voice pipeline require your immediate attention. Your 250,000 EGP cash collected milestone is currently tracking on schedule. System telemetry is optimal.";
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.05;
      utter.pitch = 0.95;
      utter.onend = () => setSpeaking(false);
      window.speechSynthesis.speak(utter);
      setSpeaking(true);
    }
  };

  return (
    <div className="jarvisModalBackdrop" onClick={onClose}>
      <div className="jarvisModalBox" onClick={(e) => e.stopPropagation()}>
        <div className="jarvisModalHeader">
          <div className="jarvisModalTitle">EXECUTIVE SITUATION BRIEFING</div>
          <button
            className="jarvisModalCloseBtn"
            onClick={() => {
              if (speaking && "speechSynthesis" in window) {
                window.speechSynthesis.cancel();
              }
              onClose();
            }}
          >
            ✕
          </button>
        </div>

        <div className="jarvisModalBody">
          <div
            style={{
              padding: "14px",
              background: "rgba(0, 240, 255, 0.08)",
              border: "1px solid rgba(0, 240, 255, 0.25)",
              borderRadius: "10px",
              marginBottom: 16,
              lineHeight: 1.6,
              fontSize: "13px",
            }}
          >
            <strong style={{ color: "var(--j-cyan)" }}>Commander Abdelrahman,</strong>
            <br />
            Here is your situational readiness briefing for today:
            <ul style={{ margin: "8px 0", paddingLeft: 18, color: "var(--j-text)" }}>
              <li>
                <strong>Target 90-Day North Star:</strong> 250,000 EGP Cash Collected is tracking on schedule.
              </li>
              <li>
                <strong>Big 3 Daily Objectives:</strong> 3 active tasks prioritized. Next up:{" "}
                <em>Finalize HUD panel spacing</em> in 42 minutes.
              </li>
              <li>
                <strong>Attention Required:</strong> 2 overdue items flagged in the Notion voice pipeline.
              </li>
              <li>
                <strong>Agents Status:</strong> Coding & Research agents active; Host telemetry nominal.
              </li>
            </ul>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button
              className="quickCmdBtn"
              style={{
                flex: 1,
                justifyContent: "center",
                background: speaking ? "rgba(239, 68, 68, 0.2)" : undefined,
                borderColor: speaking ? "#ef4444" : undefined,
              }}
              onClick={handleSpeak}
            >
              <span>{speaking ? "⏹ Stop Audio Briefing" : "▶ Play Voice Synthesis"}</span>
            </button>
            <button className="quickCmdBtn" style={{ flex: 1, justifyContent: "center" }} onClick={onClose}>
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
