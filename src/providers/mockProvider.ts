/**
 * Demo provider. Used only when `VITE_USE_MOCK=true`.
 *
 * This exists so the shell is inspectable without a token. Per the master brief
 * (§20), fake data must never appear once real sync is on — the UI labels the
 * source, and `VITE_USE_MOCK=false` removes this path entirely.
 */

import type { ActionItem, DashboardProvider, DashboardSnapshot, ProjectItem } from "../types/domain";

const action = (
  id: string,
  title: string,
  area: string,
  extra: Partial<ActionItem> = {},
): ActionItem => ({
  id,
  title,
  area,
  status: "Next",
  priority: "P0",
  big3: true,
  deepWork: false,
  due: null,
  energy: null,
  projectName: null,
  ...extra,
});

const project = (
  id: string,
  title: string,
  area: string,
  nextAction: string,
  extra: Partial<ProjectItem> = {},
): ProjectItem => ({
  id,
  title,
  area,
  status: "Active",
  priority: "P0",
  nextAction,
  waitingFor: "",
  cashCollected: null,
  revenuePotential: null,
  ...extra,
});

const seed: Pick<DashboardSnapshot, "actions" | "projects"> = {
  actions: [
    action("a1", "Trado — send UI preview + consolidated feedback request", "Client Delivery", {
      deepWork: true,
    }),
    action("a2", "Z-Group — send V1 for UI approval", "Client Delivery"),
    action("a3", "واجهة — publish developer hiring form", "Wajha"),
    action("a4", "RedotPay — shoot Reel #1", "Content", { big3: false, priority: "P1" }),
  ],
  projects: [
    project(
      "p1",
      "Trado",
      "Client Delivery",
      "Close the feedback loop, collect the remaining payment, price Phase 2 separately.",
      { cashCollected: 20_500, revenuePotential: 41_000 },
    ),
    project(
      "p2",
      "Z-Group",
      "Client Delivery",
      "Get V1 UI approved; keep shipping/driver/notifications as a separate Phase 2.",
      { cashCollected: 15_000, revenuePotential: 15_000 },
    ),
    project("p3", "واجهة", "Wajha", "Run the first Research → PSL → VSL outreach batch.", {
      cashCollected: 0,
    }),
    project("p4", "Kopy", "Kopy", "Keep work time-boxed around the sellable shadowing core.", {
      status: "Backlog",
      priority: "P1",
    }),
  ],
};

/** Mutated in-memory so "Complete" behaves like a real write during a demo. */
let state = structuredClone(seed);

export const mockProvider: DashboardProvider = {
  source: "mock",

  async load(): Promise<DashboardSnapshot> {
    return {
      ...structuredClone(state),
      source: "mock",
      syncedAt: new Date().toISOString(),
      warnings: [],
    };
  },

  async completeAction(actionId: string): Promise<void> {
    state = {
      ...state,
      actions: state.actions.map((a) => (a.id === actionId ? { ...a, status: "Done" } : a)),
    };
  },
};
