/**
 * Sidebar — a fixed grid column of the shell. It never scrolls with content,
 * so it does not need `position: sticky`.
 *
 * The active indicator is a 2px rule animated with `transform: scaleY()`
 * (see docs/UI_UX_DIRECTION.md §5) rather than a moving element.
 */

import type { CanonicalSyncState } from "../../features/dashboard/useDashboard";

export const NAV_ITEMS = [
  { id: "Home", glyph: "◈" },
  { id: "Today", glyph: "◷" },
  { id: "Money", glyph: "₤" },
  { id: "Projects", glyph: "▣" },
  { id: "واجهة", glyph: "↗" },
  { id: "Content", glyph: "▶" },
  { id: "Heart", glyph: "♡" },
  { id: "Body", glyph: "◐" },
  { id: "Review", glyph: "⟲" },
] as const;

export type Tab = (typeof NAV_ITEMS)[number]["id"];

interface Props {
  active: Tab;
  onSelect: (tab: Tab) => void;
  /** Same canonical object the top bar renders, so the two cannot disagree. */
  syncState: CanonicalSyncState;
}

export function Sidebar({ active, onSelect, syncState }: Props) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brandMark" aria-hidden="true">
          E
        </span>
        <span>
          <span className="brandName">Elfekky OS</span>
          <span className="brandNote">Personal command center</span>
        </span>
      </div>

      <nav className="nav" aria-label="Sections">
        {NAV_ITEMS.map((item) => (
          <button
            type="button"
            key={item.id}
            className="navItem"
            aria-current={active === item.id ? "page" : undefined}
            onClick={() => onSelect(item.id)}
          >
            <span aria-hidden="true">{item.glyph}</span>
            <span className="navLabel" dir="auto">
              {item.id}
            </span>
          </button>
        ))}
      </nav>

      <div className="sidebarFoot">
        <span className="sourceLine">
          <span className={`dot ${syncState.tone}`} aria-hidden="true" />
          {syncState.sourceLabel}
        </span>
        <span>Phase 2.2 · read cache</span>
      </div>
    </aside>
  );
}
