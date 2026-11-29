import type { CanonicalSyncState } from "../useDashboard";
import type { ActionItem, ProjectItem } from "../../../types/domain";
import { deriveLiveSignals } from "./signalRules";

interface Props {
  actions: readonly ActionItem[];
  projects: readonly ProjectItem[];
  syncState: CanonicalSyncState;
}

export function LiveSignals({ actions, projects, syncState }: Props) {
  const signals = deriveLiveSignals({ actions, projects, syncState });

  return (
    <ul className="liveSignals" aria-label="Live signals">
      {signals.map((signal) => (
        <li className={`liveSignal ${signal.severity}`} key={signal.id}>
          <span className="liveSignalGlyph" aria-hidden="true">
            {signal.glyph}
          </span>
          <span className="liveSignalCopy">
            <strong>{signal.title}</strong>
            {signal.detail ? <span>{signal.detail}</span> : null}
          </span>
        </li>
      ))}
    </ul>
  );
}
