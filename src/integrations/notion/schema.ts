/**
 * Boundary parsing for raw Notion JSON.
 *
 * This is the one layer allowed to deal in `unknown` and defensive checks — the
 * master brief permits it for adapter/boundary code (§19.2). Everything above
 * this file works with the typed domain model instead.
 *
 * Every reader is total: a missing, renamed, or unexpectedly-typed property
 * yields a fallback rather than throwing, so one bad row cannot blank the
 * dashboard.
 */

export interface NotionPage {
  id: string;
  properties: Record<string, unknown>;
}

export interface NotionQueryResponse {
  results: NotionPage[];
  has_more: boolean;
  next_cursor: string | null;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Narrow an arbitrary Tauri command result into a Notion query response. */
export function asQueryResponse(raw: unknown): NotionQueryResponse {
  if (!isRecord(raw)) return { results: [], has_more: false, next_cursor: null };
  const results = Array.isArray(raw.results) ? raw.results : [];
  return {
    results: results.filter(isPage),
    has_more: raw.has_more === true,
    next_cursor: typeof raw.next_cursor === "string" ? raw.next_cursor : null,
  };
}

function isPage(v: unknown): v is NotionPage {
  return isRecord(v) && typeof v.id === "string" && isRecord(v.properties);
}

const prop = (page: NotionPage, name: string): Record<string, unknown> | null => {
  const p = page.properties[name];
  return isRecord(p) ? p : null;
};

/** Concatenated plain text of a `title` or `rich_text` property. */
export function readText(page: NotionPage, name: string): string {
  const p = prop(page, name);
  if (!p) return "";
  const runs = Array.isArray(p.title) ? p.title : Array.isArray(p.rich_text) ? p.rich_text : [];
  return runs
    .map((run) => {
      if (!isRecord(run)) return "";
      if (typeof run.plain_text === "string") return run.plain_text;
      const text = run.text;
      return isRecord(text) && typeof text.content === "string" ? text.content : "";
    })
    .join("")
    .trim();
}

/** Name of a `select` or native `status` property. */
export function readChoice(page: NotionPage, name: string): string | null {
  const p = prop(page, name);
  if (!p) return null;
  for (const key of ["select", "status"] as const) {
    const box = p[key];
    if (isRecord(box) && typeof box.name === "string") return box.name;
  }
  return null;
}

export function readCheckbox(page: NotionPage, name: string): boolean {
  const p = prop(page, name);
  return p?.checkbox === true;
}

/** Start date of a `date` property, as an ISO string. */
export function readDate(page: NotionPage, name: string): string | null {
  const p = prop(page, name);
  const date = p?.date;
  if (!isRecord(date)) return null;
  return typeof date.start === "string" ? date.start : null;
}

/** A `number` property, or a `formula`/`rollup` that resolves to a number. */
export function readNumber(page: NotionPage, name: string): number | null {
  const p = prop(page, name);
  if (!p) return null;
  if (typeof p.number === "number") return p.number;
  const formula = p.formula;
  if (isRecord(formula) && typeof formula.number === "number") return formula.number;
  const rollup = p.rollup;
  if (isRecord(rollup) && typeof rollup.number === "number") return rollup.number;
  return null;
}

/** True when the page carries this property at all — used to detect renames. */
export function hasProperty(page: NotionPage, name: string): boolean {
  return prop(page, name) !== null;
}
