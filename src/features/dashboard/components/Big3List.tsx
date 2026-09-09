import { AutoText, Badge, Empty, Skeleton } from "../../../components/ui";
import type { ActionItem } from "../../../types/domain";

interface Props {
  actions: ActionItem[];
  loading: boolean;
  pending: ReadonlySet<string>;
  /** Completed locally, not yet confirmed by Notion. */
  pendingCompletions: ReadonlySet<string>;
  /** Queued completion that hit a conflict — remote state is authoritative. */
  conflictedPages: ReadonlySet<string>;
  onComplete: (actionId: string) => void;
}

function dueLabel(due: string | null): string | null {
  if (!due) return null;
  const date = new Date(due);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

/**
 * Today's Big 3 — the typographic peak of Home, because it is the answer to
 * "what should I do now?".
 *
 * Scannability without clutter (per the milestone brief):
 * - `P0` earns an accent left rule on the card AND an accent badge, so priority
 *   is readable at a glance and does not depend on colour alone.
 * - `Deep Work` is its own quiet badge rather than being buried in a run-on
 *   metadata sentence.
 * - Area, project and due date stay as low-contrast metadata.
 */
export function Big3List({
  actions,
  loading,
  pending,
  pendingCompletions,
  conflictedPages,
  onComplete,
}: Props) {
  if (loading && actions.length === 0) {
    return (
      <div className="list" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <div className="task" key={i} aria-hidden="true">
            <span className="rank" />
            <Skeleton variant="box" />
            <div className="taskBody">
              <Skeleton variant="title" />
              <Skeleton variant="text" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (actions.length === 0) {
    return (
      <Empty title="No Big 3 set for today.">
        Tick <code>Big 3</code> on three actions in Notion, then sync. Three is the
        maximum — the constraint is the feature.
      </Empty>
    );
  }

  return (
    <ul className="list">
      {actions.map((action, index) => {
        const busy = pending.has(action.id);
        const due = dueLabel(action.due);
        const isP0 = action.priority === "P0";
        /* Completed locally but NOT yet confirmed by Notion. Deliberately not
           styled like a confirmed Done item: the tick is filled, but the row
           stays visible and carries an explicit unconfirmed badge, because
           claiming Notion accepted a write it has not is the one thing this
           state must never do. */
        const awaitingSync = pendingCompletions.has(action.id);
        const conflicted = conflictedPages.has(action.id);

        return (
          <li
            className={`task${busy ? " busy" : ""}${isP0 ? " p0" : ""}${
              awaitingSync ? " awaitingSync" : ""
            }${conflicted ? " conflicted" : ""}`}
            key={action.id}
          >
            <span className="rank" aria-hidden="true">
              {index + 1}
            </span>

            <button
              type="button"
              className={`check${awaitingSync ? " localDone" : ""}`}
              onClick={() => onComplete(action.id)}
              disabled={busy || awaitingSync}
              aria-busy={busy}
              aria-label={
                awaitingSync
                  ? `"${action.title}" is completed locally and waiting for Notion`
                  : `Mark "${action.title}" as done`
              }
            >
              {busy ? (
                <span className="spinner" aria-hidden="true" />
              ) : awaitingSync ? (
                <span aria-hidden="true">✓</span>
              ) : null}
            </button>

            <div className="taskBody">
              <AutoText as="strong" className="taskTitle">
                {action.title}
              </AutoText>

              <div className="metaRow">
                {awaitingSync ? (
                  <Badge tone="warn" title="Saved locally — Notion has not confirmed it yet.">
                    Pending sync
                  </Badge>
                ) : null}
                {conflicted ? (
                  <Badge tone="danger" title="Notion changed underneath this completion.">
                    Conflict
                  </Badge>
                ) : null}
                <Badge tone={isP0 ? "accent" : "quiet"}>{action.priority}</Badge>
                {action.deepWork ? <Badge tone="quiet">Deep Work</Badge> : null}
                <AutoText className="meta">{action.area}</AutoText>
                {action.projectName ? (
                  <>
                    <span className="meta" aria-hidden="true">
                      ·
                    </span>
                    <AutoText className="meta">{action.projectName}</AutoText>
                  </>
                ) : null}
                {due ? (
                  <>
                    <span className="meta" aria-hidden="true">
                      ·
                    </span>
                    <span className="meta">due {due}</span>
                  </>
                ) : null}
              </div>
            </div>

            <Badge
              tone={action.status === "Doing" ? "accent" : action.status === "Waiting" ? "warn" : "neutral"}
              upper
            >
              {action.status}
            </Badge>
          </li>
        );
      })}
    </ul>
  );
}
