/**
 * System rail — 56px icon column replacing the 232px text sidebar.
 *
 * Labels overlay outward on hover OR keyboard focus, so a keyboard user gets the
 * same naming a mouse user does without any reflow. Each glyph keeps a real
 * `aria-label`; the visual label is `aria-hidden` so a screen reader announces one
 * name, not two.
 *
 * The active marker is a 2px cyan tick animated with `scaleY` — the mechanism
 * carried over from the previous sidebar, which was the one part of it worth
 * keeping.
 */

export const NAV_ITEMS = [
  { id: "Home", glyph: "⌂" },
  { id: "Today", glyph: "◷" },
  { id: "Money", glyph: "₤" },
  { id: "Projects", glyph: "▤" },
  { id: "واجهة", glyph: "↗" },
  { id: "Content", glyph: "▷" },
  { id: "Heart", glyph: "♡" },
  { id: "Body", glyph: "◐" },
  { id: "Review", glyph: "⟲" },
] as const;

export type Tab = (typeof NAV_ITEMS)[number]["id"];

interface Props {
  active: Tab;
  onSelect: (tab: Tab) => void;
}

export function SystemRail({ active, onSelect }: Props) {
  return (
    <nav className="rail" aria-label="Systems">
      <span className="railMark" aria-hidden="true">
        E
      </span>

      {NAV_ITEMS.map((item) => (
        <button
          type="button"
          key={item.id}
          className="railItem"
          aria-current={active === item.id ? "page" : undefined}
          aria-label={item.id}
          onClick={() => onSelect(item.id)}
        >
          <span aria-hidden="true">{item.glyph}</span>
          <span className="railLabel" aria-hidden="true" dir="auto">
            {item.id}
          </span>
        </button>
      ))}

      <span className="railFoot tick" aria-hidden="true">
        2.3
      </span>
    </nav>
  );
}
