import { useCallback, useEffect, useRef, useState } from "react";
import { dashboardProvider } from "../../providers";
import {
  enqueueComplete,
  listPending,
  recoverStale,
  resolve as resolveMutation,
  type PendingMutation,
} from "../../integrations/cache/queueClient";
import { replayQueue, type ReplayOutcome } from "./replay";
import {
  isCacheAware,
  sameDomainData,
  type DashboardSnapshot,
  type DataSource,
} from "../../types/domain";

/**
 * `loading`    — nothing to show yet; waiting on cache then Notion.
 * `refreshing` — cached data on screen, Notion revalidating in the background.
 * `ready`      — Notion answered; what is on screen is live.
 * `degraded`   — Notion failed but cached data is still on screen.
 * `error`      — Notion failed and there is no cache. Fatal.
 */
export type SyncPhase = "loading" | "refreshing" | "ready" | "degraded" | "error";

export interface DashboardState {
  phase: SyncPhase;
  snapshot: DashboardSnapshot | null;
  error: string | null;
  degradedReason: string | null;
  /** Action IDs with an in-flight write. */
  pending: ReadonlySet<string>;
  writeError: string | null;
  /** Durable queue of local intent Notion has not confirmed yet. */
  queue: PendingMutation[];
}

const describe = (cause: unknown): string =>
  cause instanceof Error ? cause.message : String(cause);

/** States that a replay pass is allowed to pick up. */
const isReplayable = (m: PendingMutation) => m.state === "pending" || m.state === "replaying";

export function useDashboard() {
  const [state, setState] = useState<DashboardState>({
    phase: "loading",
    snapshot: null,
    error: null,
    degradedReason: null,
    pending: new Set(),
    writeError: null,
    queue: [],
  });

  const requestId = useRef(0);
  const mounted = useRef(true);
  /** Startup recovery must run once, not on every manual sync. */
  const recovered = useRef(false);
  /**
   * Guards the replay step. Without it a single cold start can burn several
   * attempts: the mount effect and the reconnect effect both call `run`, and in
   * development StrictMode invokes each of them twice. The retry cap is meant to
   * count real failed attempts against Notion, not how many times the app
   * happened to ask.
   */
  const replaying = useRef(false);
  /**
   * Automatic (cold-start) replay happens at most ONCE per app session. A manual
   * `Sync now` or a real reconnect still replays every time.
   *
   * Without this the attempt counter measured how many times the app internally
   * re-ran its cold start — StrictMode alone double-mounts in development — rather
   * than how many times Notion actually rejected the write, which is the only
   * thing the retry cap is meant to bound.
   */
  const autoReplayed = useRef(false);
  /** Previous connectivity, so the reconnect effect fires on a TRANSITION only. */
  const wasOnline = useRef<boolean | null>(null);

  /**
   * Live connectivity, not a one-off sample: the difference between "offline"
   * and "reachable but failed" is something the user can act on differently, so
   * the label has to follow the real state rather than whatever it was at mount.
   */
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const refreshQueue = useCallback(async (): Promise<PendingMutation[]> => {
    try {
      const queue = await listPending();
      if (mounted.current) setState((s) => ({ ...s, queue }));
      return queue;
    } catch (cause) {
      /* The queue is durable, so a read failure is worth surfacing rather than
         hiding — but it must not block the dashboard from rendering. */
      console.warn("[queue] could not be read:", describe(cause));
      return [];
    }
  }, []);

  /**
   * Revalidate against Notion, replaying queued intent first.
   *
   * Order matters: replay BEFORE reading the snapshot, so the snapshot that
   * lands on screen already reflects the writes we just made. Reading first
   * would show a stale "not done yet" state for an action we had just confirmed.
   */
  const run = useCallback(
    async (useCache: boolean) => {
      const id = ++requestId.current;
      const alive = () => mounted.current && id === requestId.current;

      let cached: DashboardSnapshot | null = null;

      /* ── 1. Cache first, so Home paints without waiting for the network ── */
      if (useCache && isCacheAware(dashboardProvider)) {
        const result = await dashboardProvider.loadCached();
        if (!alive()) return;
        cached = result.snapshot;

        if (cached) {
          setState((s) => ({
            ...s,
            phase: "refreshing",
            snapshot: cached,
            error: null,
            degradedReason: null,
          }));
        } else if (result.degradedReason) {
          console.warn("[cache] unavailable:", result.degradedReason);
        }
      }

      /* ── 2. Recover anything stranded mid-replay by a crash, then read ── */
      if (!recovered.current) {
        recovered.current = true;
        await recoverStale();
      }
      const queue = await refreshQueue();
      if (!alive()) return;

      setState((s) => ({
        ...s,
        phase: s.snapshot ? "refreshing" : "loading",
        error: null,
        writeError: null,
      }));

      /* ── 3. Replay queued intent, but never while knowingly offline ──
         Attempting a write we know cannot succeed would burn the retry budget
         for a reason that is not the mutation's fault. */
      let outcomes: ReplayOutcome[] = [];
      /* `useCache` marks the automatic cold-start path; an explicit sync or a
         reconnect passes false and is always allowed to retry. */
      const automatic = useCache;
      const mayReplay = automatic ? !autoReplayed.current : true;

      if (online && mayReplay && !replaying.current && queue.some(isReplayable)) {
        replaying.current = true;
        if (automatic) autoReplayed.current = true;
        try {
          outcomes = await replayQueue(queue);
        } finally {
          replaying.current = false;
        }
        await refreshQueue();
        if (!alive()) return;
      }

      /* ── 4. Read the canonical snapshot ── */
      try {
        const remote = await dashboardProvider.load();
        if (!alive()) return;

        setState((s) => {
          /* Compare DOMAIN data, not the fact that a request finished. When
             nothing changed the existing array references are reused, so the
             lists are not reconciled — only the sync label moves. */
          const unchanged = s.snapshot ? sameDomainData(s.snapshot, remote) : false;

          const next: DashboardSnapshot = unchanged
            ? {
                ...s.snapshot!,
                source: remote.source,
                syncedAt: remote.syncedAt,
                warnings: remote.warnings,
              }
            : remote;

          return { ...s, phase: "ready", snapshot: next, error: null, degradedReason: null };
        });

        if (isCacheAware(dashboardProvider)) {
          const changed = !cached || !sameDomainData(cached, remote) || outcomes.length > 0;
          if (changed) void dashboardProvider.persist(remote);
        }
      } catch (cause) {
        if (!alive()) return;
        const message = describe(cause);

        if (isCacheAware(dashboardProvider)) void dashboardProvider.reportSyncError(message);

        setState((s) =>
          s.snapshot
            ? { ...s, phase: "degraded", degradedReason: message, error: null }
            : { ...s, phase: "error", error: message, degradedReason: null },
        );
      }
    },
    [online, refreshQueue],
  );

  /** Manual refresh — replays the queue, then re-reads Notion. */
  const sync = useCallback(() => run(false), [run]);

  useEffect(() => {
    void run(true);
    /* Intentionally mount-only: `run` changes with `online`, and re-running the
       whole cold start on every connectivity blip would be worse than waiting
       for the reconnect effect below. */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Reconnecting is the natural moment to drain the queue — but only on a real
      offline -> online TRANSITION. Firing on mount as well would duplicate the
      cold-start replay and spend two attempts for one launch. */
  useEffect(() => {
    const previous = wasOnline.current;
    wasOnline.current = online;
    if (previous === false && online && state.queue.some(isReplayable)) void run(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  /**
   * Complete an action.
   *
   * Online: write to Notion, then re-read — unchanged from Phase 2.1, so the
   * normal path keeps its exact behaviour. Only when the write cannot reach
   * Notion (or we already know we are offline) is the intent queued instead.
   */
  const completeAction = useCallback(
    async (actionId: string) => {
      const action = state.snapshot?.actions.find((a) => a.id === actionId);
      const baseStatus = action?.status ?? null;

      setState((s) => {
        const pending = new Set(s.pending);
        pending.add(actionId);
        return { ...s, pending, writeError: null };
      });

      const queueIt = async (reason: string | null) => {
        try {
          await enqueueComplete(actionId, baseStatus);
          await refreshQueue();
          if (mounted.current && reason) {
            setState((s) => ({ ...s, degradedReason: reason, phase: s.snapshot ? "degraded" : s.phase }));
          }
        } catch (cause) {
          if (mounted.current) setState((s) => ({ ...s, writeError: describe(cause) }));
        }
      };

      try {
        if (!online) {
          /* Known offline: queue without a doomed request. */
          await queueIt("You are offline — this completion is queued for Notion.");
        } else {
          await dashboardProvider.completeAction(actionId);
          /* Belt and braces: if a queued row existed for this page, the direct
             write has just satisfied it. */
          const existing = state.queue.find((m) => m.pageId === actionId);
          if (existing) {
            await resolveMutation(existing.id);
            await refreshQueue();
          }
          await run(false);
        }
      } catch (cause) {
        /* The write did not reach Notion — keep the intent instead of losing it. */
        await queueIt(`Notion did not accept that completion yet: ${describe(cause)}`);
      } finally {
        if (mounted.current) {
          setState((s) => {
            const pending = new Set(s.pending);
            pending.delete(actionId);
            return { ...s, pending };
          });
        }
      }
    },
    [online, refreshQueue, run, state.queue, state.snapshot],
  );

  const renderedFrom = state.snapshot?.source ?? null;

  return {
    ...state,
    sync,
    completeAction,
    /** The configured truth source (`notion` / `mock`). */
    source: dashboardProvider.source,
    /** Where what is currently on screen actually came from. */
    renderedFrom,
    /** Page IDs with an unconfirmed local completion — drives the pending badge. */
    pendingCompletions: new Set(
      state.queue.filter(isReplayable).map((m) => m.pageId),
    ) as ReadonlySet<string>,
    /** Page IDs whose queued completion hit a conflict. */
    conflictedPages: new Set(
      state.queue.filter((m) => m.state === "conflict").map((m) => m.pageId),
    ) as ReadonlySet<string>,
    /**
     * Page IDs whose queued completion has exhausted its retry budget.
     *
     * Without this the row rendered completely unmarked once the cap was hit, so
     * the one state the user must act on was the only one invisible on the line.
     */
    failedPages: new Set(
      state.queue.filter((m) => m.state === "failed").map((m) => m.pageId),
    ) as ReadonlySet<string>,
    /** THE canonical sync state. Every consumer renders fields off this. */
    syncState: deriveSyncState({
      phase: state.phase,
      source: dashboardProvider.source,
      renderedFrom,
      syncedAt: state.snapshot?.syncedAt ?? null,
      online,
      queue: state.queue,
    }),
  } as const;
}

/* ══ Canonical sync state ══════════════════════════════════════════════════
   The top bar, the sidebar footer and Home's notices all render fields off ONE
   object. They used to each decide for themselves, which is how the sidebar
   ended up saying "Notion live" while the top bar said the sync had failed.

     live                -> Notion live
     cached + refreshing -> Cached · refreshing…
     offline + cache     -> Offline · cached
     failed + cache      -> Sync failed · cached
     failed + no cache   -> No cached data

   Queue counts are derived HERE, never recomputed per component.              */

export type SyncKind =
  | "loading"
  | "live"
  | "cachedRefreshing"
  | "offlineCached"
  | "failedCached"
  | "failedNoCache"
  | "demo";

export interface CanonicalSyncState {
  kind: SyncKind;
  label: string;
  detail: string | null;
  sourceLabel: string;
  tone: "" | "loading" | "warn" | "error";
  showingCache: boolean;
  busy: boolean;
  /** Unconfirmed local completions. */
  pendingCount: number;
  conflictCount: number;
  failedCount: number;
  /** e.g. "1 change waiting to sync". Null when the queue is clear. */
  queueLabel: string | null;
}

export function relativeTime(iso: string, now: number = Date.now()): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "unknown";
  const seconds = Math.max(0, Math.round((now - then) / 1000));
  if (seconds < 10) return "just now";
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return new Date(iso).toLocaleDateString([], { month: "short", day: "numeric" });
}

export function deriveSyncState(input: {
  phase: SyncPhase;
  source: DataSource;
  renderedFrom: DataSource | null;
  syncedAt: string | null;
  online: boolean;
  queue: PendingMutation[];
}): CanonicalSyncState {
  const { phase, source, renderedFrom, syncedAt, online, queue } = input;
  const stamp = syncedAt ? relativeTime(syncedAt) : null;
  const cached = renderedFrom === "cache";

  const pendingCount = queue.filter(isReplayable).length;
  const conflictCount = queue.filter((m) => m.state === "conflict").length;
  const failedCount = queue.filter((m) => m.state === "failed").length;

  const plural = (n: number) => (n === 1 ? "change" : "changes");
  const queueLabel =
    conflictCount > 0
      ? `${conflictCount} ${plural(conflictCount)} need${conflictCount === 1 ? "s" : ""} review`
      : failedCount > 0
        ? `${failedCount} ${plural(failedCount)} failed to sync`
        : pendingCount > 0
          ? `${pendingCount} ${plural(pendingCount)} waiting to sync`
          : null;

  const counts = { pendingCount, conflictCount, failedCount, queueLabel };

  if (source === "mock") {
    return {
      kind: "demo",
      label: "Demo data",
      detail: stamp,
      sourceLabel: "Demo data",
      tone: "error",
      showingCache: false,
      busy: phase === "loading",
      ...counts,
    };
  }

  switch (phase) {
    case "loading":
      return {
        kind: "loading",
        label: "Syncing…",
        detail: null,
        sourceLabel: "Connecting…",
        tone: "loading",
        showingCache: false,
        busy: true,
        ...counts,
      };

    case "refreshing":
      return cached
        ? {
            kind: "cachedRefreshing",
            label: "Cached · refreshing…",
            detail: stamp ? `from ${stamp}` : null,
            sourceLabel: "Cached data",
            tone: "loading",
            showingCache: true,
            busy: true,
            ...counts,
          }
        : {
            kind: "loading",
            label: "Syncing…",
            detail: null,
            sourceLabel: "Notion live",
            tone: "loading",
            showingCache: false,
            busy: true,
            ...counts,
          };

    case "degraded":
      return online
        ? {
            kind: "failedCached",
            label: "Sync failed · cached",
            detail: stamp ? `from ${stamp}` : null,
            sourceLabel: "Cached data",
            tone: "warn",
            showingCache: true,
            busy: false,
            ...counts,
          }
        : {
            kind: "offlineCached",
            label: "Offline · cached",
            detail: stamp ? `from ${stamp}` : null,
            sourceLabel: "Cached data",
            tone: "warn",
            showingCache: true,
            busy: false,
            ...counts,
          };

    case "error":
      return {
        kind: "failedNoCache",
        label: "No cached data",
        detail: null,
        sourceLabel: "No cached data",
        tone: "error",
        showingCache: false,
        busy: false,
        ...counts,
      };

    case "ready":
    default:
      return {
        kind: "live",
        label: "Notion live",
        detail: stamp ? `Synced ${stamp}` : null,
        sourceLabel: "Notion live",
        tone: conflictCount > 0 || failedCount > 0 ? "warn" : "",
        showingCache: false,
        busy: false,
        ...counts,
      };
  }
}
