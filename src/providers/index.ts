import { config } from "../config/app";
import { createCachedProvider } from "./cachedProvider";
import { mockProvider } from "./mockProvider";
import { notionProvider } from "./notionProvider";
import type { DashboardProvider } from "../types/domain";

/**
 * Resolved once at module load.
 *
 * `VITE_USE_MOCK=true` -> demo data, deliberately **uncached**: the master brief
 * (§20) forbids fake data appearing once real sync is on, and caching it would
 * let demo rows survive into a live session.
 *
 * Otherwise -> Notion, wrapped in the SQLite read cache.
 */
export const dashboardProvider: DashboardProvider = config.useMock
  ? mockProvider
  : createCachedProvider(notionProvider);

export { mockProvider, notionProvider, createCachedProvider };
