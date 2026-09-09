/**
 * Cache-aware wrapper around a real provider.
 *
 * Deliberately a *wrapper*: `notionProvider` is not touched, so the Phase 2.1
 * vertical slice keeps its exact behaviour and cannot regress. Remove this
 * layer and the app still works — it just waits for the network again.
 *
 * Notion stays canonical. This layer only decides *when* the UI is allowed to
 * wait, never *what* is true.
 */

import {
  readCachedSnapshot,
  recordSyncError,
  writeCachedSnapshot,
} from "../integrations/cache/client";
import type { CacheAwareProvider, DashboardProvider, DashboardSnapshot } from "../types/domain";

export function createCachedProvider(inner: DashboardProvider): CacheAwareProvider {
  return {
    /* The truth source is still Notion; a snapshot's own `source` field says
       whether a particular render came from the cache. */
    source: inner.source,

    load(): Promise<DashboardSnapshot> {
      return inner.load();
    },

    completeAction(actionId: string): Promise<void> {
      return inner.completeAction(actionId);
    },

    loadCached() {
      return readCachedSnapshot();
    },

    persist(snapshot: DashboardSnapshot): Promise<void> {
      /* Never cache anything that did not come from Notion, and never cache a
         partial snapshot: a warning means one of the two reads failed, so
         persisting it would bake a half-empty dashboard into the cache. */
      if (snapshot.source !== "notion" || snapshot.warnings.length > 0) {
        return Promise.resolve();
      }
      return writeCachedSnapshot(snapshot);
    },

    reportSyncError(message: string): Promise<void> {
      return recordSyncError(message);
    },
  };
}
