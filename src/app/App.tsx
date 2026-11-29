import { useEffect, useState } from "react";
import { useDashboard } from "../features/dashboard/useDashboard";
import { readLocalTelemetry, type LocalTelemetry } from "../integrations/localTelemetry";
import { JarvisVoiceCall } from "./components/JarvisVoiceCall";
import { JarvisDashboard } from "../features/jarvis/JarvisDashboard";

/**
 * Elfekky OS — JARVIS Command Center Shell
 *
 * Implements the futuristic cyber-glassmorphic HUD command center inspired by
 * JARVIS AI Core v3.0.0, uniting system telemetry, active agent clusters,
 * mission timelines, 3D holographic wireframe core, and local voice interaction.
 */
export default function App() {
  const [voiceOpen, setVoiceOpen] = useState(false);
  const dashboard = useDashboard();
  const [localTelemetry, setLocalTelemetry] = useState<LocalTelemetry | null>(null);

  useEffect(() => {
    let alive = true;
    const refresh = () => {
      void readLocalTelemetry()
        .then((value) => {
          if (alive) setLocalTelemetry(value);
        })
        .catch(() => {
          if (alive) setLocalTelemetry(null);
        });
    };
    refresh();
    const id = window.setInterval(refresh, 30_000);
    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, []);

  return (
    <>
      <JarvisDashboard
        dashboard={dashboard}
        localTelemetry={localTelemetry}
        onOpenJarvisVoice={() => setVoiceOpen(true)}
      />

      {/* Real Local Voice Call Overlay */}
      <JarvisVoiceCall open={voiceOpen} onOpenChange={setVoiceOpen} />
    </>
  );
}
