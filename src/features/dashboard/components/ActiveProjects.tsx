import { AutoText, Badge, Empty, Skeleton } from "../../../components/ui";
import type { ProjectItem } from "../../../types/domain";

interface Props {
  projects: ProjectItem[];
  loading: boolean;
}

const egp = new Intl.NumberFormat("en-US");

/**
 * Active projects.
 *
 * Blocked work reads differently at a glance (per the milestone brief): a
 * project with a `Waiting For` value gets an amber left rule plus a `Blocked`
 * badge naming who is being waited on. The rule and the badge are redundant on
 * purpose — colour is never the only signal.
 *
 * `Waiting For` is frequently empty in Notion today, so the treatment activates
 * itself when the field starts being populated rather than needing a revisit.
 */
export function ActiveProjects({ projects, loading }: Props) {
  if (loading && projects.length === 0) {
    return (
      <div className="projects" aria-busy="true">
        {[0, 1].map((i) => (
          <div className="project" key={i} aria-hidden="true">
            <Skeleton variant="title" />
            <Skeleton variant="text" />
          </div>
        ))}
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <Empty title="No active projects.">
        Set a project's <code>Status</code> to <code>Active</code> in Notion to see it
        here. Waiting work stays out of the way on purpose.
      </Empty>
    );
  }

  return (
    <ul className="projects">
      {projects.map((project) => {
        const blocked = project.waitingFor.trim().length > 0;

        return (
          <li className={`project${blocked ? " blocked" : ""}`} key={project.id}>
            <div className="projectHead">
              <AutoText as="strong" className="projectTitle">
                {project.title}
              </AutoText>
              <Badge tone={blocked ? "warn" : "accent"} upper>
                {blocked ? "Blocked" : project.status}
              </Badge>
            </div>

            <AutoText as="p" className="projectNext">
              {project.nextAction || "No next action recorded in Notion."}
            </AutoText>

            {blocked ? (
              <AutoText as="p" className="projectNext">
                <Badge tone="warn">Waiting on</Badge> {project.waitingFor}
              </AutoText>
            ) : null}

            <div className="projectFoot">
              <Badge tone={project.priority === "P0" ? "accent" : "quiet"}>
                {project.priority}
              </Badge>
              <AutoText className="meta">{project.area}</AutoText>
              {typeof project.cashCollected === "number" ? (
                <span className="cash" style={{ marginInlineStart: "auto" }}>
                  {egp.format(project.cashCollected)} EGP
                </span>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
