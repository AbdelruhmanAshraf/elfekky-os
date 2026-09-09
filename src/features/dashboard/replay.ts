/**
 * Replay of queued completions.
 *
 * Conflict detection is PROPERTY-LEVEL, not record-level, because this slice
 * only ever writes `Status` and the app does not persist Notion's
 * `last_edited_time`. Comparing the one property being written is honest about
 * what we actually know, rather than pretending to have record versioning.
 *
 * Decision table on replay, against the CURRENT remote status:
 *
 *   remote === desired ("Done")  -> already satisfied; resolve (idempotent)
 *   remote === baseStatus        -> safe to write; PATCH then resolve
 *   remote is anything else      -> CONFLICT; write nothing, keep remote truth
 *
 * The third branch is the whole point: a completion queued from `Next` must
 * never clobber a remote value that has since become `Waiting`.
 */

import { ACTION_PROPS, DONE_STATUS } from "../../integrations/notion/config";
import { setChoiceProperty } from "../../integrations/notion/client";
import {
  readRemoteChoice,
  resolve,
  setState,
  type PendingMutation,
} from "../../integrations/cache/queueClient";

export type ReplayOutcome =
  | { kind: "resolved"; pageId: string; alreadyDone: boolean }
  | { kind: "conflict"; pageId: string; remoteStatus: string | null; baseStatus: string | null }
  | { kind: "retry"; pageId: string; error: string; attempts: number }
  | { kind: "exhausted"; pageId: string; error: string };

/**
 * Replay exactly one mutation.
 *
 * One at a time by design for this slice: sequential replay means a crash can
 * only ever strand a single row, and `queue_recover_stale` returns that row to
 * `pending` on the next launch.
 */
export async function replayOne(mutation: PendingMutation): Promise<ReplayOutcome> {
  /* Claim it first. If the process dies after this point the row is left as
     `replaying`, which startup recovery converts back to `pending`. */
  await setState(mutation.id, "replaying");

  let remote: string | null;
  try {
    remote = await readRemoteChoice(mutation.pageId, ACTION_PROPS.status);
  } catch (cause) {
    const error = cause instanceof Error ? cause.message : String(cause);
    const updated = await setState(mutation.id, "pending", { lastError: error, countAttempt: true });
    return updated.state === "failed"
      ? { kind: "exhausted", pageId: mutation.pageId, error }
      : { kind: "retry", pageId: mutation.pageId, error, attempts: updated.attempts };
  }

  /* Already satisfied — someone (or a previous partial replay) got there first.
     This is a success, not a conflict, and it is what makes replay idempotent. */
  if (remote === mutation.desiredStatus) {
    await resolve(mutation.id);
    return { kind: "resolved", pageId: mutation.pageId, alreadyDone: true };
  }

  /* Remote moved somewhere we did not act from: refuse to overwrite. */
  if (remote !== mutation.baseStatus) {
    await setState(mutation.id, "conflict", {
      lastError: `Notion now shows "${remote ?? "(empty)"}" but this completion was made from "${
        mutation.baseStatus ?? "(unknown)"
      }". Elfekky OS did not overwrite it.`,
    });
    return {
      kind: "conflict",
      pageId: mutation.pageId,
      remoteStatus: remote,
      baseStatus: mutation.baseStatus,
    };
  }

  /* Remote still matches what the user acted from — safe to apply. */
  try {
    await setChoiceProperty(mutation.pageId, ACTION_PROPS.status, DONE_STATUS);
    await resolve(mutation.id);
    return { kind: "resolved", pageId: mutation.pageId, alreadyDone: false };
  } catch (cause) {
    const error = cause instanceof Error ? cause.message : String(cause);
    const updated = await setState(mutation.id, "pending", { lastError: error, countAttempt: true });
    return updated.state === "failed"
      ? { kind: "exhausted", pageId: mutation.pageId, error }
      : { kind: "retry", pageId: mutation.pageId, error, attempts: updated.attempts };
  }
}

/**
 * Replay the queue, oldest first, stopping at the first one that cannot proceed.
 *
 * Stopping early is deliberate: if Notion is unreachable for one mutation it
 * will be unreachable for the next, and hammering the API to collect identical
 * failures would only burn every mutation's retry budget at once.
 */
export async function replayQueue(pending: PendingMutation[]): Promise<ReplayOutcome[]> {
  const outcomes: ReplayOutcome[] = [];

  for (const mutation of pending) {
    /* `conflict` needs a human decision; `failed` has spent its budget. */
    if (mutation.state === "conflict" || mutation.state === "failed") continue;

    const outcome = await replayOne(mutation);
    outcomes.push(outcome);

    if (outcome.kind === "retry" || outcome.kind === "exhausted") break;
  }

  return outcomes;
}
