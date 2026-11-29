import { nextReview, NORTH_STAR_EGP } from "../../../config/app";
import { selectActiveProjects, sumCashCollected } from "../../../types/domain";
import type { ActionItem, ProjectItem } from "../../../types/domain";
import type { CanonicalSyncState } from "../useDashboard";

export type SignalSeverity = "critical" | "warn" | "info";

export interface LiveSignal {
  id: string;
  severity: SignalSeverity;
  glyph: string;
  title: string;
  detail?: string;
}

interface Input {
  actions: readonly ActionItem[];
  projects: readonly ProjectItem[];
  syncState: CanonicalSyncState;
  now?: Date;
}

/** Deterministic signals from existing snapshot data; never AI reasoning. */
export function deriveLiveSignals({ actions, projects, syncState, now = new Date() }: Input): LiveSignal[] {
  const signals: LiveSignal[] = [];

  if (syncState.conflictCount > 0) {
    signals.push({
      id: "queue-conflict",
      severity: "critical",
      glyph: "⚠",
      title: "Completion conflict needs review",
      detail: `${syncState.conflictCount} queued change${syncState.conflictCount === 1 ? "" : "s"} is waiting for a decision.`,
    });
  }

  if (syncState.failedCount > 0) {
    signals.push({
      id: "queue-failed",
      severity: "critical",
      glyph: "✕",
      title: "Completion never reached Notion",
      detail: `${syncState.failedCount} queued change${syncState.failedCount === 1 ? "" : "s"} exhausted its retries.`,
    });
  }

  const activeProjects = selectActiveProjects(projects);
  const blocked = activeProjects.find((project) => project.waitingFor.trim().length > 0);
  if (blocked) {
    signals.push({
      id: `blocked-${blocked.id}`,
      severity: "warn",
      glyph: "◇",
      title: `${blocked.title} is blocked`,
      detail: `waiting on ${blocked.waitingFor}`,
    });
  }

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const overdue = actions.find((action) => {
    if (!action.due || action.status === "Done") return false;
    const due = new Date(action.due).getTime();
    return !Number.isNaN(due) && due < today;
  });
  if (overdue) {
    signals.push({ id: `overdue-${overdue.id}`, severity: "warn", glyph: "↗", title: "Overdue action", detail: overdue.title });
  }

  const p0Count = actions.filter((action) => action.priority === "P0" && action.status !== "Done").length;
  if (p0Count > 0) {
    signals.push({ id: "p0-count", severity: "warn", glyph: "◆", title: `${p0Count} P0 action${p0Count === 1 ? "" : "s"} remain` });
  }

  const cashCritical = activeProjects.find(
    (project) => (project.revenuePotential ?? 0) > 0 && (project.cashCollected ?? 0) === 0,
  );
  if (cashCritical) {
    signals.push({ id: `cash-${cashCritical.id}`, severity: "critical", glyph: "₤", title: "Cash-critical project", detail: cashCritical.title });
  }

  const collected = sumCashCollected(projects);
  if (collected !== null && collected < NORTH_STAR_EGP) {
    signals.push({
      id: "north-star-gap",
      severity: "info",
      glyph: "◎",
      title: `${new Intl.NumberFormat("en-US").format(NORTH_STAR_EGP - collected)} EGP to target`,
    });
  }

  signals.push({ id: "next-review", severity: "info", glyph: "⟲", title: `Next review: ${nextReview(now).label}` });

  if (syncState.pendingCount > 0) {
    signals.push({
      id: "queue-pending",
      severity: "warn",
      glyph: "⧗",
      title: `${syncState.pendingCount} change${syncState.pendingCount === 1 ? "" : "s"} waiting to sync`,
    });
  } else if (signals.length === 0) {
    signals.push({ id: "queue-clear", severity: "info", glyph: "●", title: "Queue clear" });
  }

  return signals;
}
