/**
 * Actions repository.
 *
 * Filtering happens in Notion, not in React: the app asks for `Big 3 = true`
 * rather than pulling 50 arbitrary rows and hoping the right ones are present.
 *
 * `Status != Done` is applied client-side on purpose. `Status` may be either a
 * `select` or a native `status` property depending on how the database was
 * built, and those need different filter bodies — a mismatch is a hard 400. The
 * checkbox filter already cuts the result set to a handful of rows, so the
 * remaining exclusion is free.
 */

import { ACTION_PROPS, DONE_STATUS } from "../config";
import { queryDataSource, type NotionFilter } from "../client";
import { toActionItem } from "../mappers";
import type { ActionItem } from "../../../types/domain";

const BIG3_FILTER: NotionFilter = {
  property: ACTION_PROPS.big3,
  checkbox: { equals: true },
};

export async function fetchBig3Candidates(dataSourceId: string): Promise<ActionItem[]> {
  const response = await queryDataSource(dataSourceId, {
    pageSize: 25,
    filter: BIG3_FILTER,
  });
  return response.results.map(toActionItem).filter((a) => a.status !== DONE_STATUS);
}

/** Unfiltered read, kept for the Today module in Phase 2.3. */
export async function fetchRecentActions(dataSourceId: string, pageSize = 50): Promise<ActionItem[]> {
  const response = await queryDataSource(dataSourceId, { pageSize });
  return response.results.map(toActionItem);
}
