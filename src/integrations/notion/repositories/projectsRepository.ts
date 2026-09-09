/**
 * Projects repository.
 *
 * `Status = Active` is filtered client-side for the same reason as Actions: the
 * property may be a `select` or a native `status`, and guessing wrong is a 400.
 * The project list is small, so the whole page is read and narrowed here.
 */

import { queryDataSource } from "../client";
import { toProjectItem } from "../mappers";
import type { ProjectItem } from "../../../types/domain";

export async function fetchProjects(dataSourceId: string, pageSize = 50): Promise<ProjectItem[]> {
  const response = await queryDataSource(dataSourceId, { pageSize });
  return response.results.map(toProjectItem);
}
