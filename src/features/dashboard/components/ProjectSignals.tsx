/**
 * Project signals — live context, not the Projects database.
 *
 * Name, cash, a hairline, then one compact status line. Blocked work gets an amber
 * diamond and an explicit "waiting on" line, so a blocker is legible at a glance
 * without a card wrapped around it.
 */

import { AutoText, Empty, Skeleton } from "../../../components/ui";
import type { ProjectItem } from "../../../types/domain";

interface Props {
  projects: ProjectItem[];
  loading: boolean;
}

const egp = new Intl.NumberFormat("en-US");

/** Home shows signals; enumerating the database is the Projects module's job. */
const VISIBLE = 4;

export function ProjectSignals({ projects, loading }: Props) {
  if (loading && projects.length === 0) {
    return (
      <ul className="signals" aria-busy="true">
        {[0, 1].map((i) => (
          <li className="signal" key={i} aria-hidden="true">
            <Skeleton variant="title" />
            <Skeleton variant="text" />
          </li>
        ))}
      </ul>
    );
  }

  if (projects.length === 0) {
    return (
      <Empty title="No active projects.">
        Set a project&rsquo;s <code>Status</code> to <code>Active</code> in Notion.
      </Empty>
    );
  }

  return (
    <ul className="signals">
      {projects.slice(0, VISIBLE).map((project) => {
        const blocked = project.waitingFor.trim().length > 0;
        return (
          <li className="signal" key={project.id}>
            <div className="signalHead">
              <AutoText as="strong" className="signalName">
                {project.title}
              </AutoText>
              {typeof project.cashCollected === "number" && project.cashCollected > 0 ? (
                <span className="signalCash">{egp.format(project.cashCollected)}</span>
              ) : null}
            </div>

            <div className="signalMeta">
              <span className={`marker ${blocked ? "pending" : "active"}`} aria-hidden="true" />
              <span>{blocked ? "waiting" : project.status.toLowerCase()}</span>
              <span>{project.priority}</span>
              <AutoText>{project.area}</AutoText>
            </div>

            {project.nextAction ? (
              <AutoText as="p" className="signalNext">
                {project.nextAction}
              </AutoText>
            ) : null}

            {blocked ? (
              <AutoText as="p" className="signalWait">
                waiting on {project.waitingFor}
              </AutoText>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
