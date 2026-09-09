/**
 * Transport layer: the only place the frontend talks to Rust.
 *
 * No token, no `Authorization` header, and no `api.notion.com` URL appears on
 * this side of the boundary. React asks Rust; Rust holds the secret.
 */

import { invoke } from "@tauri-apps/api/core";
import { asQueryResponse, type NotionQueryResponse } from "./schema";

/** A Notion query filter object, passed through to the API untouched. */
export type NotionFilter = Record<string, unknown>;
export type NotionSort = Record<string, unknown>;

export interface QueryOptions {
  pageSize?: number;
  filter?: NotionFilter;
  sorts?: NotionSort[];
}

/**
 * Tauri rejects a command by resolving to a string error. Normalise whatever
 * comes back into an `Error` so callers can rely on `error.message`.
 */
function toError(cause: unknown, fallback: string): Error {
  if (cause instanceof Error) return cause;
  if (typeof cause === "string" && cause.trim()) return new Error(cause);
  return new Error(fallback);
}

export async function queryDataSource(
  dataSourceId: string,
  options: QueryOptions = {},
): Promise<NotionQueryResponse> {
  try {
    const raw = await invoke<unknown>("notion_query_data_source", {
      dataSourceId,
      pageSize: options.pageSize ?? 50,
      filter: options.filter ?? null,
      sorts: options.sorts ?? null,
    });
    return asQueryResponse(raw);
  } catch (cause) {
    throw toError(cause, "Could not read from Notion.");
  }
}

/** Set a `select` or native `status` property by name. Rust detects which. */
export async function setChoiceProperty(
  pageId: string,
  property: string,
  value: string,
): Promise<void> {
  try {
    await invoke("notion_set_choice_property", { pageId, property, value });
  } catch (cause) {
    throw toError(cause, "Could not write to Notion.");
  }
}
