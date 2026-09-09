import type { CanonicalSyncState } from "../useDashboard";

interface Props {
  /** THE canonical sync state — this component decides nothing itself. */
  state: CanonicalSyncState;
  degradedReason: string | null;
  onSync: () => void;
}

/**
 * Sync state, in the shell top bar.
 *
 * All wording and colour now come from `deriveSyncState` in `useDashboard`, so
 * this component and the sidebar footer cannot disagree. Visual language is
 * unchanged from Phase 2.1 — one dot, one label, one button.
 *
 * The dot animates only while a sync is in flight (bounded, per
 * docs/UI_UX_DIRECTION.md §5), and every state is legible from its text alone,
 * so colour is never the only signal.
 */
export function SyncStatus({ state, degradedReason, onSync }: Props) {
  return (
    <div className="sync">
      <span className={`dot ${state.tone}`} aria-hidden="true" />
      <span className="syncLabel" title={degradedReason ?? undefined}>
        {state.label}
        {state.detail ? ` · ${state.detail}` : ""}
      </span>
      {/* Queue status is derived once in `deriveSyncState`, never recomputed here. */}
      {state.queueLabel ? (
        <span
          className={`badge ${state.conflictCount > 0 || state.failedCount > 0 ? "danger" : "warn"}`}
        >
          {state.queueLabel}
        </span>
      ) : null}
      <button
        type="button"
        className="btn"
        onClick={onSync}
        disabled={state.busy}
        aria-busy={state.busy}
      >
        {state.busy ? "Syncing…" : "Sync now"}
      </button>
    </div>
  );
}
