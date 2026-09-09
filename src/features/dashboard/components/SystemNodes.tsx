/**
 * System nodes — the OS's subsystems as telemetry on a line, not seven cards.
 *
 * The node glyph encodes liveness honestly: a filled node is wired to real data, a
 * hollow one is not implemented yet. That makes the strip informative rather than
 * decorative, and it cannot drift out of date without someone noticing.
 */

const SYSTEMS = [
  { name: "Money", live: false },
  { name: "واجهة", live: false },
  { name: "Content", live: false },
  { name: "Social", live: false },
  { name: "Heart", live: false },
  { name: "Body", live: false },
  { name: "Kopy", live: false },
] as const;

export function SystemNodes() {
  return (
    <ul className="nodes">
      {SYSTEMS.map((system) => (
        <li className={`node${system.live ? " live" : ""}`} key={system.name}>
          <span className="nodeDot" aria-hidden="true">
            {system.live ? "●" : "◌"}
          </span>
          <span className="nodeName" dir="auto">
            {system.name}
          </span>
          <span className="srOnly">{system.live ? "live" : "not implemented yet"}</span>
        </li>
      ))}
    </ul>
  );
}
