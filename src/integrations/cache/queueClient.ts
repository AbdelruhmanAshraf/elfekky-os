/**
 * Transport for the durable pending-mutation queue.
 *
 * Unlike the read cache, failures here are NOT swallowed. The cache is an
 * optimisation, so losing it costs a network round trip; the queue records a
 * completion the user already performed, so losing it silently would be a lie.
 * Errors propagate and the UI surfaces them.
 */

import { invoke } from "@tauri-apps/api/core";

export const MAX_ATTEMPTS = 5;

export type MutationState = "pending" | "replaying" | "conflict" | "failed";

export interface PendingMutation {
  id: string;
  mutationType: string;
  pageId: string;
  /** Status the user acted FROM — the basis for conflict detection. */
  baseStatus: string | null;
  desiredStatus: string;
  createdAt: string;
  attempts: number;
  lastAttemptAt: string | null;
  lastError: string | null;
  state: MutationState;
}

/** Every unresolved mutation. Resolved rows are deleted, not flagged. */
export async function listPending(): Promise<PendingMutation[]> {
  return invoke<PendingMutation[]>("queue_list");
}

/**
 * Queue a completion, or return the one that already exists for this page.
 * Idempotency lives in Rust, keyed on `page_id`, so a double-click is a no-op
 * no matter how many components can trigger it.
 */
export async function enqueueComplete(
  pageId: string,
  baseStatus: string | null,
): Promise<PendingMutation> {
  return invoke<PendingMutation>("queue_enqueue_complete_action", {
    pageId,
    baseStatus,
    now: new Date().toISOString(),
  });
}

export async function setState(
  id: string,
  state: MutationState,
  options: { lastError?: string | null; countAttempt?: boolean } = {},
): Promise<PendingMutation> {
  return invoke<PendingMutation>("queue_set_state", {
    id,
    state,
    lastError: options.lastError ?? null,
    countAttempt: options.countAttempt ?? false,
    now: new Date().toISOString(),
  });
}

export async function resolve(id: string): Promise<void> {
  await invoke("queue_resolve", { id });
}

/**
 * Return mutations abandoned mid-replay to `pending`. Call once at startup.
 * Best-effort: if the queue cannot be opened, the caller's own read will report
 * it, and there is nothing useful to add here.
 */
export async function recoverStale(): Promise<number> {
  try {
    return await invoke<number>("queue_recover_stale");
  } catch {
    return 0;
  }
}

/** Read a page's current single-choice property. Used for conflict detection. */
export async function readRemoteChoice(
  pageId: string,
  property: string,
): Promise<string | null> {
  return invoke<string | null>("notion_get_choice_property", { pageId, property });
}
