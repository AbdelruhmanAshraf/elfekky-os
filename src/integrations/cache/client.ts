/**
 * Transport for the local SQLite read cache.
 *
 * The only place the frontend talks to the cache. No SQL crosses this boundary
 * — React asks Rust for domain rows, exactly as it does for Notion.
 *
 * Every function here is total: the cache is an optimisation, so a failure
 * degrades to "no cache" rather than propagating an error into the UI.
 */

import { invoke } from "@tauri-apps/api/core";
import {
  ACTION_STATUSES,
  PRIORITIES,
  type ActionItem,
  type ActionStatus,
  type DashboardSnapshot,
  type Priority,
  type ProjectItem,
} from "../../types/domain";

/** Shape returned by the Rust `cache_read_snapshot` command. */
interface RawCachedSnapshot {
  actions: unknown[];
  projects: unknown[];
  syncedAt: string | null;
  cacheAvailable: boolean;
  degradedReason: string | null;
}

export interface CacheReadResult {
  snapshot: DashboardSnapshot | null;
  /** Set when the cache existed but could not be read. */
  degradedReason: string | null;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const str = (v: unknown, fallback = ""): string => (typeof v === "string" ? v : fallback);
const nullableStr = (v: unknown): string | null => (typeof v === "string" ? v : null);
const num = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) ? v : null;

/**
 * Coerce a cached status back onto the domain union.
 *
 * The cache stores whatever Notion last returned, so a value renamed in Notion
 * since the last sync must not produce an invalid domain model.
 */
const toStatus = (v: unknown): ActionStatus =>
  ACTION_STATUSES.find((s) => s.toLowerCase() === str(v).trim().toLowerCase()) ?? "Next";

const toPriority = (v: unknown): Priority => {
  const value = str(v).trim().toUpperCase();
  return PRIORITIES.find((p) => value.startsWith(p)) ?? "P2";
};

function toAction(raw: unknown): ActionItem | null {
  if (!isRecord(raw) || typeof raw.id !== "string") return null;
  return {
    id: raw.id,
    title: str(raw.title, "Untitled action"),
    area: str(raw.area, "Unsorted"),
    status: toStatus(raw.status),
    priority: toPriority(raw.priority),
    big3: raw.big3 === true,
    deepWork: raw.deepWork === true,
    due: nullableStr(raw.due),
    energy: nullableStr(raw.energy),
    projectName: nullableStr(raw.projectName),
  };
}

function toProject(raw: unknown): ProjectItem | null {
  if (!isRecord(raw) || typeof raw.id !== "string") return null;
  return {
    id: raw.id,
    title: str(raw.title, "Untitled project"),
    area: str(raw.area, "Unsorted"),
    status: str(raw.status, "Backlog"),
    priority: toPriority(raw.priority),
    nextAction: str(raw.nextAction),
    waitingFor: str(raw.waitingFor),
    cashCollected: num(raw.cashCollected),
    revenuePotential: num(raw.revenuePotential),
  };
}

/** Read the last cached snapshot. Returns `null` when there is nothing usable. */
export async function readCachedSnapshot(): Promise<CacheReadResult> {
  try {
    const raw = await invoke<RawCachedSnapshot>("cache_read_snapshot");

    if (!raw?.cacheAvailable || !raw.syncedAt) {
      return { snapshot: null, degradedReason: raw?.degradedReason ?? null };
    }

    const actions = (raw.actions ?? []).map(toAction).filter((a): a is ActionItem => a !== null);
    const projects = (raw.projects ?? [])
      .map(toProject)
      .filter((p): p is ProjectItem => p !== null);

    return {
      snapshot: {
        actions,
        projects,
        source: "cache",
        syncedAt: raw.syncedAt,
        warnings: [],
      },
      degradedReason: raw.degradedReason ?? null,
    };
  } catch (cause) {
    /* The cache is an optimisation — never let it break a cold start. */
    return {
      snapshot: null,
      degradedReason: cause instanceof Error ? cause.message : String(cause),
    };
  }
}

/** Persist a fresh snapshot. Best-effort: a failure is logged, never surfaced. */
export async function writeCachedSnapshot(snapshot: DashboardSnapshot): Promise<void> {
  try {
    await invoke("cache_write_snapshot", {
      actions: snapshot.actions,
      projects: snapshot.projects,
      syncedAt: snapshot.syncedAt,
    });
  } catch (cause) {
    console.warn("[cache] could not persist the snapshot:", cause);
  }
}

/** Record why the last refresh failed. Best-effort. */
export async function recordSyncError(message: string): Promise<void> {
  try {
    await invoke("cache_record_sync_error", { message });
  } catch {
    /* Nothing useful to do — the UI already knows the refresh failed. */
  }
}
