/**
 * App configuration, read once from the environment.
 *
 * Data source IDs are configuration, not secrets (see the master brief §13), so
 * they are safe in the frontend bundle. The Notion token is not here and must
 * never be — it lives in `.env` and is read only by Rust.
 */

import { NOTION_DATA_SOURCES } from "../integrations/notion/config";

const flag = (v: string | undefined): boolean => v?.trim().toLowerCase() === "true";

/** 90-day sprint start. Override with `VITE_SPRINT_START=YYYY-MM-DD` in `.env`. */
const SPRINT_START_FALLBACK = "2026-09-07";

/** North star: 250,000 EGP cash collected (master brief §2). */
export const NORTH_STAR_EGP = 250_000;

export const SPRINT_LENGTH_DAYS = 90;

export const config = {
  useMock: flag(import.meta.env.VITE_USE_MOCK),
  sprintStart: import.meta.env.VITE_SPRINT_START?.trim() || SPRINT_START_FALLBACK,
  actionsDataSourceId:
    import.meta.env.VITE_NOTION_ACTIONS_DATA_SOURCE_ID?.trim() || NOTION_DATA_SOURCES.actions,
  projectsDataSourceId:
    import.meta.env.VITE_NOTION_PROJECTS_DATA_SOURCE_ID?.trim() || NOTION_DATA_SOURCES.projects,
} as const;

/** Day N of the 90-day sprint, clamped to 1..90. */
export function sprintDay(now: Date = new Date()): number {
  const start = new Date(`${config.sprintStart}T00:00:00`);
  if (Number.isNaN(start.getTime())) return 1;
  const dayMs = 86_400_000;
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const elapsed = Math.floor((midnight - start.getTime()) / dayMs) + 1;
  return Math.min(Math.max(elapsed, 1), SPRINT_LENGTH_DAYS);
}

export function greeting(now: Date = new Date()): string {
  const h = now.getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

/** Elapsed share of the 90-day sprint, 0–100. */
export function sprintPercent(now: Date = new Date()): number {
  return Math.round((sprintDay(now) / SPRINT_LENGTH_DAYS) * 100);
}

/**
 * Next weekly review — Sunday, per the master brief's review cadence.
 *
 * Computed locally on purpose. The Feedback database is a Phase 2.4 module, so
 * the *current experiment* is deliberately NOT invented here; only the date,
 * which is a calendar fact rather than project data.
 */
export function nextReview(now: Date = new Date()): { label: string; daysAway: number } {
  const day = now.getDay(); // 0 = Sunday
  const daysAway = day === 0 ? 0 : 7 - day;
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysAway);
  const label =
    daysAway === 0
      ? "Today"
      : daysAway === 1
        ? "Tomorrow"
        : date.toLocaleDateString([], { weekday: "long" });
  return { label, daysAway };
}
