import React, { useEffect, useState } from "react";
import type { useDashboard } from "../dashboard/useDashboard";
import type { LocalTelemetry } from "../../integrations/localTelemetry";
import type { AgentItem } from "./types";
import { JarvisHeader } from "./components/JarvisHeader";
import { JarvisSidebar, type JarvisNavTab } from "./components/JarvisSidebar";
import { JarvisHologramCore } from "./components/JarvisHologramCore";
import { AiCoreOverview } from "./components/AiCoreOverview";
import { LiveIntelligenceFeed } from "./components/LiveIntelligenceFeed";
import { ActiveAgentsPanel } from "./components/ActiveAgentsPanel";
import { MissionTimeline } from "./components/MissionTimeline";
import { QuickCommands } from "./components/QuickCommands";
import { SystemMonitorGauges } from "./components/SystemMonitorGauges";
import { MemoryInsightsGraph } from "./components/MemoryInsightsGraph";
import { LlmStatusGrid } from "./components/LlmStatusGrid";
import { JarvisBottomBar } from "./components/JarvisBottomBar";
import {
  JarvisSearchModal,
  JarvisAgentModal,
  JarvisBriefingModal,
} from "./components/JarvisModals";
import "./jarvis.css";

interface Props {
  dashboard: ReturnType<typeof useDashboard>;
  localTelemetry: LocalTelemetry | null;
  onOpenJarvisVoice: () => void;
}

export const JarvisDashboard: React.FC<Props> = ({
  dashboard,
  localTelemetry,
  onOpenJarvisVoice,
}) => {
  const [activeTab, setActiveTab] = useState<JarvisNavTab>("command_center");
  const [focusMode, setFocusMode] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<AgentItem | null>(null);
  const [briefingOpen, setBriefingOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Listen for keyboard shortcut (⌘K or Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setSelectedAgent(null);
        setBriefingOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleExecuteCommand = (cmd: string) => {
    showToast(`Command executed: "${cmd}"`);
    if (cmd.includes("Sync")) {
      void dashboard.sync();
    } else if (cmd.includes("Briefing")) {
      setBriefingOpen(true);
    } else if (cmd.includes("Focus")) {
      setFocusMode((prev) => !prev);
    }
  };

  return (
    <div className="jarvisRoot">
      {/* Toast popup */}
      {toastMessage && (
        <div className="jarvisToast">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--j-cyan)" strokeWidth="2">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header HUD */}
      <JarvisHeader
        onOpenSearch={() => setSearchOpen(true)}
        onOpenNotifications={() => showToast("Notification panel: All signals nominal")}
        onOpenSettings={() => showToast("Settings opened: Profile Commander")}
        onProfileClick={() => showToast("Operator: Abdelrahman Elfekky (Commander)")}
      />

      {/* Main Area: Sidebar + HUD Content Grid */}
      <div className="jarvisMainArea">
        <JarvisSidebar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            if (tab !== "command_center") {
              showToast(`Navigated to subsystem: ${tab.replace("_", " ").toUpperCase()}`);
            }
          }}
          onTriggerVoice={onOpenJarvisVoice}
          onToggleFocusMode={() => {
            const next = !focusMode;
            setFocusMode(next);
            showToast(next ? "Focus Mode ENABLED. DND active." : "Focus Mode DISABLED.");
          }}
          focusMode={focusMode}
        />

        {/* Content Workspace Grid */}
        <main className="jarvisContentGrid">
          {/* Row 1: AI Core Overview + 3D Hologram + Live Intelligence */}
          <section className="jarvisRowHero">
            <AiCoreOverview />
            <JarvisHologramCore />
            <LiveIntelligenceFeed
              onViewTasks={() => showToast("Opening Notion tasks view...")}
              onViewAll={() => showToast("Loading all intelligence streams...")}
            />
          </section>

          {/* Row 2: Active Agents + Mission Timeline + Quick Commands */}
          <section className="jarvisRowMiddle">
            <ActiveAgentsPanel
              onSelectAgent={(agent) => setSelectedAgent(agent)}
              onViewAll={() => showToast("Displaying all 6 agent clusters")}
            />
            <MissionTimeline
              onViewSchedule={() => showToast("Opening full calendar schedule...")}
            />
            <QuickCommands
              onStartTask={() => showToast("Opening task creation sequence...")}
              onOpenCalendar={() => showToast("Opening calendar grid...")}
              onStartVoice={onOpenJarvisVoice}
              onRunWorkflow={() => showToast("Executing workflow pipeline: Sprint Sync")}
            />
          </section>

          {/* Row 3: System Monitor + Memory Insights + LLM Status */}
          <section className="jarvisRowBottom">
            <SystemMonitorGauges telemetry={localTelemetry} />
            <MemoryInsightsGraph
              onViewMap={() => showToast("Rendering 3D Memory Vector Map...")}
            />
            <LlmStatusGrid
              onManageProviders={() => showToast("Opening LLM API Key Configuration...")}
            />
          </section>
        </main>
      </div>

      {/* Bottom Status Bar with Glowing Talk Capsule */}
      <JarvisBottomBar
        onTalkToJarvis={onOpenJarvisVoice}
        onExecutiveBriefing={() => setBriefingOpen(true)}
      />

      {/* Modals & Overlays */}
      <JarvisSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onExecuteCommand={handleExecuteCommand}
      />

      <JarvisAgentModal
        agent={selectedAgent}
        onClose={() => setSelectedAgent(null)}
        onToggleStatus={(agentId) => {
          showToast(`Toggled status for agent ${agentId}`);
          setSelectedAgent(null);
        }}
      />

      <JarvisBriefingModal
        open={briefingOpen}
        onClose={() => setBriefingOpen(false)}
      />
    </div>
  );
};
