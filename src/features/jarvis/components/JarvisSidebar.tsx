import React, { useState } from "react";

export type JarvisNavTab =
  | "command_center"
  | "ai_core"
  | "agents"
  | "tasks"
  | "calendar"
  | "memory"
  | "conversations"
  | "knowledge_base"
  | "tools_skills"
  | "workflows";

interface Props {
  activeTab: JarvisNavTab;
  onSelectTab: (tab: JarvisNavTab) => void;
  onTriggerVoice: () => void;
  onToggleFocusMode: () => void;
  focusMode: boolean;
}

export const JarvisSidebar: React.FC<Props> = ({
  activeTab,
  onSelectTab,
  onTriggerVoice,
  onToggleFocusMode,
  focusMode,
}) => {
  const [isHoveredMic, setIsHoveredMic] = useState(false);

  const navItems: { id: JarvisNavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: "command_center",
      label: "Command Center",
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
        </svg>
      ),
    },
    {
      id: "ai_core",
      label: "AI Core",
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="3" />
          <line x1="12" y1="3" x2="12" y2="6" />
          <line x1="12" y1="18" x2="12" y2="21" />
          <line x1="3" y1="12" x2="6" y2="12" />
          <line x1="18" y1="12" x2="21" y2="12" />
        </svg>
      ),
    },
    {
      id: "agents",
      label: "Agents",
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="4" y="8" width="16" height="12" rx="2" />
          <circle cx="9" cy="13" r="1" />
          <circle cx="15" cy="13" r="1" />
          <line x1="12" y1="4" x2="12" y2="8" />
          <line x1="8" y1="4" x2="16" y2="4" />
        </svg>
      ),
    },
    {
      id: "tasks",
      label: "Tasks",
      badge: 3,
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
      ),
    },
    {
      id: "calendar",
      label: "Calendar",
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
    },
    {
      id: "memory",
      label: "Memory",
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
          <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
        </svg>
      ),
    },
    {
      id: "conversations",
      label: "Conversations",
      badge: 12,
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      ),
    },
    {
      id: "knowledge_base",
      label: "Knowledge Base",
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      ),
    },
    {
      id: "tools_skills",
      label: "Tools & Skills",
      badge: 15,
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      ),
    },
    {
      id: "workflows",
      label: "Workflows",
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="6" cy="6" r="3" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="12" r="3" />
          <line x1="8.5" y1="7.5" x2="15.5" y2="10.5" />
          <line x1="8.5" y1="16.5" x2="15.5" y2="13.5" />
        </svg>
      ),
    },
  ];

  return (
    <aside className="jarvisSidebar">
      {/* Navigation list */}
      <nav className="navSectionList">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              className={`navItemBtn ${isActive ? "active" : ""}`}
              onClick={() => onSelectTab(item.id)}
            >
              <div className="navItemLeft">
                <span className="navIcon">{item.icon}</span>
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span className="navBadge">{item.badge}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Voice Status HUD Widget */}
      <div className="sidebarVoiceWidget">
        <div className="voiceWidgetTitle">Voice Status</div>

        {/* Dynamic Soundwave Visualizer */}
        <div className="voiceWaveformMini" aria-hidden="true">
          {[4, 12, 18, 24, 14, 8, 20, 26, 16, 10, 22, 18, 12, 6].map((baseHeight, i) => (
            <div
              key={i}
              className="waveformBar"
              style={{
                animationDelay: `${(i * 0.08).toFixed(2)}s`,
                height: `${baseHeight}px`,
              }}
            />
          ))}
        </div>

        {/* Central Circular Mic with pulse & radar effect */}
        <div
          className="voiceMicCircleBtn"
          onClick={onTriggerVoice}
          onMouseEnter={() => setIsHoveredMic(true)}
          onMouseLeave={() => setIsHoveredMic(false)}
          title="Talk to JARVIS (Voice Interaction)"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke={isHoveredMic ? "#00f0ff" : "#ffffff"}
            strokeWidth="2"
            style={{ filter: "drop-shadow(0 0 4px #00f0ff)" }}
          >
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="23" />
            <line x1="8" y1="23" x2="16" y2="23" />
          </svg>
        </div>

        <span className="tapToSpeakLabel">Tap to Speak</span>

        {/* Focus Mode button */}
        <button
          className="focusModeBtn"
          onClick={onToggleFocusMode}
          style={
            focusMode
              ? {
                  borderColor: "var(--j-cyan)",
                  color: "#ffffff",
                  background: "rgba(0, 240, 255, 0.2)",
                  boxShadow: "0 0 10px rgba(0, 240, 255, 0.4)",
                }
              : {}
          }
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z" />
          </svg>
          <span>{focusMode ? "Focus Active" : "Focus Mode"}</span>
        </button>
      </div>
    </aside>
  );
};
