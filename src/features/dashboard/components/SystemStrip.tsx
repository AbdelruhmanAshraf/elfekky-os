/**
 * System summaries — peripheral awareness, hierarchy slot 7.
 *
 * These are static labels, not Notion reads: each becomes a live module in
 * Phase 2.3. They are shown so the shape of the OS is visible, and they
 * deliberately display no numbers, because inventing a figure here would be
 * worse than showing none.
 *
 * The glyph is laid out with grid (`grid-row: span 2`), replacing the previous
 * `margin-top: -15px` / `margin-left: 20px` hack that broke on label wrap.
 */

const SYSTEMS = [
  { glyph: "♡", name: "Heart", note: "Quran · Adhkar · Duha · Witr" },
  { glyph: "◐", name: "Body", note: "4 resistance · Core · Cardio" },
  { glyph: "↗", name: "واجهة", note: "Research → PSL → VSL → Close" },
  { glyph: "▶", name: "Content", note: "Trust · Leads · Products · Affiliates" },
] as const;

export function SystemStrip() {
  return (
    <ul className="systems">
      {SYSTEMS.map((system) => (
        <li className="system" key={system.name}>
          <span className="systemGlyph" aria-hidden="true">
            {system.glyph}
          </span>
          <span className="systemName" dir="auto">
            {system.name}
          </span>
          <span className="systemNote" dir="auto">
            {system.note}
          </span>
        </li>
      ))}
    </ul>
  );
}
