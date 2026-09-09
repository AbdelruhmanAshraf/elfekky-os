import { config } from "../config/app";
import { setChoiceProperty } from "../integrations/notion/client";
import { ACTION_PROPS, DONE_STATUS } from "../integrations/notion/config";
import { fetchBig3Candidates } from "../integrations/notion/repositories/actionsRepository";
import { fetchProjects } from "../integrations/notion/repositories/projectsRepository";
import type { DashboardProvider, DashboardSnapshot } from "../types/domain";

const message = (reason: unknown): string =>
  reason instanceof Error ? reason.message : String(reason);

/**
 * Reads Actions and Projects concurrently.
 *
 * `allSettled`, not `all`: if Projects is misconfigured the Big 3 should still
 * render, with the Projects failure shown as a warning. A half-working
 * dashboard beats a blank one, as long as the gap is visible.
 */
export const notionProvider: DashboardProvider = {
  source: "notion",

  async load(): Promise<DashboardSnapshot> {
    const [actionsResult, projectsResult] = await Promise.allSettled([
      fetchBig3Candidates(config.actionsDataSourceId),
      fetchProjects(config.projectsDataSourceId),
    ]);

    if (actionsResult.status === "rejected" && projectsResult.status === "rejected") {
      throw new Error(message(actionsResult.reason));
    }

    const warnings: string[] = [];
    if (actionsResult.status === "rejected") {
      warnings.push(`Actions did not load: ${message(actionsResult.reason)}`);
    }
    if (projectsResult.status === "rejected") {
      warnings.push(`Projects did not load: ${message(projectsResult.reason)}`);
    }

    return {
      actions: actionsResult.status === "fulfilled" ? actionsResult.value : [],
      projects: projectsResult.status === "fulfilled" ? projectsResult.value : [],
      source: "notion",
      syncedAt: new Date().toISOString(),
      warnings,
    };
  },

  async completeAction(actionId: string): Promise<void> {
    await setChoiceProperty(actionId, ACTION_PROPS.status, DONE_STATUS);
  },
};
