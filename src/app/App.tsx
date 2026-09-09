import { useEffect, useState } from "react";
import { greeting, SPRINT_LENGTH_DAYS, sprintDay } from "../config/app";
import { HomeView } from "../features/dashboard/HomeView";
import { useDashboard } from "../features/dashboard/useDashboard";
import { CommandConsole } from "./components/CommandConsole";
import { SystemRail, type Tab } from "./components/SystemRail";
import { TelemetryBar } from "./components/TelemetryBar";

/**
 * App shell — four spatial regions on one fixed-viewport grid:
 *
 *   rail (56px) | telemetry (56px row)
 *               | core field  +  context column
 *               | command console (64px row)
 *
 * Regions are separated by hairlines, not by nested containers. The console is a
 * real grid row, which is what makes content-under-console overlap structurally
 * impossible — the one invariant worth carrying over from the previous shell.
 *
 * `useDashboard` still lives here, so the telemetry bar shows sync state on every
 * tab and switching tabs does not re-fetch. No data logic changed in this redesign.
 */
export default function App() {
  const [tab, setTab] = useState<Tab>("Home");
  const dashboard = useDashboard();

  /* Clock ticks once a minute — a system readout, not an animation. */
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  );
  useEffect(() => {
    const id = window.setInterval(
      () => setClock(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })),
      60_000,
    );
    return () => window.clearInterval(id);
  }, []);

  const isHome = tab === "Home";

  return (
    <div className="shell">
      <SystemRail active={tab} onSelect={setTab} />

      <TelemetryBar
        syncState={dashboard.syncState}
        day={sprintDay()}
        totalDays={SPRINT_LENGTH_DAYS}
        greeting={`${greeting()}, Abdelrahman`}
        clock={clock}
        onSync={() => void dashboard.sync()}
      />

      {isHome ? (
        <HomeView dashboard={dashboard} />
      ) : (
        <>
          <div className="coreField">
            <div className="stack" key={tab}>
              <section className="coming">
                <span className="tick">module</span>
                <h2 dir="auto">{tab}</h2>
                <p>
                  Not built yet. Home stays the only deep surface until the data layer
                  is finished — the read cache and the offline queue landed first on
                  purpose.
                </p>
              </section>
            </div>
          </div>
          <aside className="context" aria-label="Context" />
        </>
      )}

      <CommandConsole />
    </div>
  );
}
