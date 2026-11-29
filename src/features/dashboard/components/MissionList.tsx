/**
 * Mission lines — the Big 3 as execution lines, not list rows.
 *
 * No container, no radius, no fill. A mono sequence index, a status diamond, a
 * hairline separator, and one micro metadata line. `NEXT` is no longer repeated on
 * every row: status is shown only when it is NOT the default, which is what makes
 * it informative.
 *
 * Pending / conflict styling and the bidi separator strategy are carried over
 * unchanged in behaviour — only the visual language differs.
 */

import { AutoText, Empty, Skeleton } from "../../../components/ui";
import type { ActionItem } from "../../../types/domain";

interface Props {
  actions: ActionItem[];
  completedBig3: number;
  loading: boolean;
  pending: ReadonlySet<string>;
  pendingCompletions: ReadonlySet<string>;
  conflictedPages: ReadonlySet<string>;
  failedPages: ReadonlySet<string>;
  onComplete: (actionId: string) => void;
}

function dueLabel(due: string | null): string | null {
  if (!due) return null;
  const date = new Date(due);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString([], { month: "short", day: "numeric" }).toUpperCase();
}

export function MissionList({
  actions,
  completedBig3,
  loading,
  pending,
  pendingCompletions,
  conflictedPages,
  failedPages,
  onComplete,
}: Props) {
  if (loading && actions.length === 0) {
    return (
      <ul className="missions" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <li className="mission" key={i} aria-hidden="true">
            <span className="mIndex">{`0${i + 1}`}</span>
            <Skeleton variant="box" />
            <div className="mBody">
              <Skeleton variant="title" />
              <Skeleton variant="text" />
            </div>
            <span />
          </li>
        ))}
      </ul>
    );
  }

  if (actions.length === 0) {
    if (completedBig3 > 0) {
      return (
        <Empty title={`${completedBig3} Big 3 marked Done in Notion.`}>
          No active missions are shown because their Notion status is <code>Done</code>.
          Restore a task to <code>Next</code> if it still needs execution.
        </Empty>
      );
    }
    return (
      <Empty title="No missions set for today.">
        Tick <code>Big 3</code> on three actions in Notion, then sync. Three is the
        maximum — the constraint is the feature.
      </Empty>
    );
  }

  return (
    <ul className="missions">
      {actions.map((action, index) => {
        const busy = pending.has(action.id);
        const awaitingSync = pendingCompletions.has(action.id);
        const conflicted = conflictedPages.has(action.id);
        const failed = failedPages.has(action.id);
        const due = dueLabel(action.due);
        const isP0 = action.priority === "P0";

        const markerClass = conflicted
          ? "conflict"
          : failed
            ? "failed"
            : awaitingSync
              ? "pending"
              : isP0
                ? "active"
                : "";

        return (
          <li
            className={`mission${awaitingSync ? " isPending" : ""}${
              conflicted ? " isConflict" : ""
            }${failed ? " isFailed" : ""}`}
            key={action.id}
          >
            <span className="mIndex" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>

            <button
              type="button"
              className="mCheck"
              onClick={() => onComplete(action.id)}
              disabled={busy || awaitingSync}
              aria-busy={busy}
              aria-label={
                awaitingSync
                  ? `"${action.title}" is completed locally and waiting for Notion`
                  : `Mark "${action.title}" as done`
              }
            >
              {awaitingSync ? <span aria-hidden="true">✓</span> : null}
            </button>

            <div className="mBody">
              <AutoText as="strong" className="mTitle">
                {action.title}
              </AutoText>

              <div className="mMeta">
                <span className={`marker ${markerClass}`} aria-hidden="true" />
                {awaitingSync ? <span className="amber">⧗ pending sync</span> : null}
                {conflicted ? <span className="red">⚠ conflict</span> : null}
                {failed && !conflicted ? <span className="red">✕ sync failed</span> : null}
                <span className={isP0 ? "hot" : undefined}>{action.priority}</span>
                {action.deepWork ? <span>⊘ deep work</span> : null}
                <AutoText>{action.area}</AutoText>
                {action.projectName ? <AutoText>{action.projectName}</AutoText> : null}
                {due ? <span>↗ {due}</span> : null}
              </div>
            </div>

            {/* Only shown when it is NOT the default value. */}
            <span className="mStatus">
              {action.status === "Next" ? "" : action.status.toUpperCase()}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
