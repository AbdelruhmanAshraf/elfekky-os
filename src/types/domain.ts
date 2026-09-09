/**
 * Domain model for Elfekky OS.
 *
 * These types are what the UI consumes. They deliberately do NOT mirror Notion's
 * JSON shape — mapping happens once, in `src/integrations/notion/mappers.ts`.
 * Nothing in `features/` should ever touch a raw Notion property.
 */

export const ACTION_STATUSES = ["Next", "Doing", "Waiting", "Done"] as const;
export type ActionStatus = (typeof ACTION_STATUSES)[number];

export const PRIORITIES = ["P0", "P1", "P2", "P3"] as const;
export type Priority = (typeof PRIORITIES)[number];

export interface ActionItem {
  id: string;
  title: string;
  area: string;
  status: ActionStatus;
  priority: Priority;
  big3: boolean;
  deepWork: boolean;
  /** ISO date string, or null when the Notion `Due` property is empty. */
  due: string | null;
  energy: string | null;
  projectName: string | null;
}

export interface ProjectItem {
  id: string;
  title: string;
  area: string;
  status: string;
  priority: Priority;
  nextAction: string;
  waitingFor: string;
  /** EGP. `null` when the Notion property is absent or empty. */
  cashCollected: number | null;
  revenuePotential: number | null;
}

export type DataSource = "notion" | "mock" | "cache";

export interface DashboardSnapshot {
  actions: ActionItem[];
  projects: ProjectItem[];
  source: DataSource;
  /** When this snapshot was produced, as an ISO timestamp. */
  syncedAt: string;
  /**
   * Non-fatal problems: e.g. Projects loaded but Actions did not. The snapshot
   * is still shown, with the failure surfaced rather than silently swallowed.
   */
  warnings: string[];
}

/**
 * Every data path (real Notion, or mock) implements this. Swapping one for the
 * other is a config change, not a UI change.
 */
export interface DashboardProvider {
  readonly source: DataSource;
  load(): Promise<DashboardSnapshot>;
  completeAction(actionId: string): Promise<void>;
}

/**
 * A provider that can also serve a locally cached snapshot.
 *
 * `loadCached` is what makes stale-while-revalidate possible: the UI renders
 * from it instantly, then `load()` revalidates against Notion in the
 * background. Notion remains the only source of truth — the cache never
 * decides anything, it only shortens the wait.
 */
export interface CacheAwareProvider extends DashboardProvider {
  loadCached(): Promise<{ snapshot: DashboardSnapshot | null; degradedReason: string | null }>;
  persist(snapshot: DashboardSnapshot): Promise<void>;
  reportSyncError(message: string): Promise<void>;
}

export function isCacheAware(p: DashboardProvider): p is CacheAwareProvider {
  return typeof (p as CacheAwareProvider).loadCached === "function";
}

/**
 * Compare two snapshots by their DOMAIN data only.
 *
 * This is what stops a completed network request from re-rendering the UI on
 * its own. It deliberately ignores `syncedAt`, `source`, `warnings`, and any
 * Notion metadata, and it sorts by id first so Notion's result ordering cannot
 * masquerade as a change.
 */
export function sameDomainData(a: DashboardSnapshot, b: DashboardSnapshot): boolean {
  return (
    sameList(a.actions, b.actions, actionKey) && sameList(a.projects, b.projects, projectKey)
  );
}

function sameList<T extends { id: string }>(
  left: readonly T[],
  right: readonly T[],
  key: (item: T) => string,
): boolean {
  if (left.length !== right.length) return false;
  const l = [...left].sort((x, y) => x.id.localeCompare(y.id)).map(key);
  const r = [...right].sort((x, y) => x.id.localeCompare(y.id)).map(key);
  return l.every((value, i) => value === r[i]);
}

/** Every field the UI actually renders, in a fixed order. */
const actionKey = (a: ActionItem): string =>
  [
    a.id,
    a.title,
    a.area,
    a.status,
    a.priority,
    a.big3 ? "1" : "0",
    a.deepWork ? "1" : "0",
    a.due ?? "",
    a.energy ?? "",
    a.projectName ?? "",
  ].join("\u0000");

const projectKey = (p: ProjectItem): string =>
  [
    p.id,
    p.title,
    p.area,
    p.status,
    p.priority,
    p.nextAction,
    p.waitingFor,
    p.cashCollected ?? "",
    p.revenuePotential ?? "",
  ].join("\u0000");

/** Big 3 = the only three things that matter today, and not already finished. */
export function selectBig3(actions: readonly ActionItem[]): ActionItem[] {
  return actions.filter((a) => a.big3 && a.status !== "Done").slice(0, 3);
}

export function selectActiveProjects(projects: readonly ProjectItem[]): ProjectItem[] {
  const rank: Record<Priority, number> = { P0: 0, P1: 1, P2: 2, P3: 3 };
  return projects
    .filter((p) => p.status.toLowerCase() === "active")
    .sort((a, b) => rank[a.priority] - rank[b.priority]);
}

/** Sum of collected cash across projects, or null when nothing reported it. */
export function sumCashCollected(projects: readonly ProjectItem[]): number | null {
  const values = projects
    .map((p) => p.cashCollected)
    .filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  return values.length ? values.reduce((total, v) => total + v, 0) : null;
}
