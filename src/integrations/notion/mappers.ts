/**
 * Notion page -> domain model. The only file that knows both shapes.
 */

import {
  ACTION_STATUSES,
  PRIORITIES,
  type ActionItem,
  type ActionStatus,
  type Priority,
  type ProjectItem,
} from "../../types/domain";
import { ACTION_PROPS, PROJECT_PROPS } from "./config";
import {
  readCheckbox,
  readChoice,
  readDate,
  readNumber,
  readText,
  type NotionPage,
} from "./schema";

/** Coerce a Notion choice onto the domain union, tolerating case differences. */
function toActionStatus(raw: string | null): ActionStatus {
  const match = ACTION_STATUSES.find((s) => s.toLowerCase() === raw?.trim().toLowerCase());
  return match ?? "Next";
}

/**
 * Priority tolerates `P0`, `p0`, and `P0 — Critical`-style labels, because Notion
 * selects often carry a human suffix.
 */
function toPriority(raw: string | null): Priority {
  const value = raw?.trim().toUpperCase() ?? "";
  const match = PRIORITIES.find((p) => value.startsWith(p));
  return match ?? "P2";
}

export function toActionItem(page: NotionPage): ActionItem {
  return {
    id: page.id,
    title: readText(page, ACTION_PROPS.title) || "Untitled action",
    area: readChoice(page, ACTION_PROPS.area) ?? "Unsorted",
    status: toActionStatus(readChoice(page, ACTION_PROPS.status)),
    priority: toPriority(readChoice(page, ACTION_PROPS.priority)),
    big3: readCheckbox(page, ACTION_PROPS.big3),
    deepWork: readCheckbox(page, ACTION_PROPS.deepWork),
    due: readDate(page, ACTION_PROPS.due),
    energy: readChoice(page, ACTION_PROPS.energy),
    projectName: readText(page, ACTION_PROPS.projectName) || null,
  };
}

export function toProjectItem(page: NotionPage): ProjectItem {
  return {
    id: page.id,
    title: readText(page, PROJECT_PROPS.title) || "Untitled project",
    area: readChoice(page, PROJECT_PROPS.area) ?? "Unsorted",
    status: readChoice(page, PROJECT_PROPS.status) ?? "Backlog",
    priority: toPriority(readChoice(page, PROJECT_PROPS.priority)),
    nextAction: readText(page, PROJECT_PROPS.nextAction),
    waitingFor: readText(page, PROJECT_PROPS.waitingFor),
    cashCollected: readNumber(page, PROJECT_PROPS.cashCollected),
    revenuePotential: readNumber(page, PROJECT_PROPS.revenuePotential),
  };
}
