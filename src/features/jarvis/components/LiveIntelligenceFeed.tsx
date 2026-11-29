import React from "react";
import type { FeedItem } from "../types";

interface Props {
  onViewTasks?: () => void;
  onViewAll?: () => void;
}

export const LiveIntelligenceFeed: React.FC<Props> = ({ onViewTasks, onViewAll }) => {
  const feedItems: FeedItem[] = [
    {
      id: "feed-1",
      category: "Meeting",
      title: "Design review with the product team...",
      subtitle: "Meeting room alpha • in 15m",
      tag: "LIVE",
      tagType: "LIVE",
      time: "Just now",
    },
    {
      id: "feed-2",
      category: "Overdue",
      title: '2 tasks are overdue — "Polish voice..."',
      subtitle: "Sprint milestone 2.4 priority",
      tag: "WARN",
      tagType: "WARN",
      time: "12m ago",
    },
    {
      id: "feed-3",
      category: "Github",
      title: "3 pull requests are awaiting your review",
      subtitle: "tauri-v2-integration, hud-refactor",
      tag: "TIP",
      tagType: "TIP",
      time: "45m ago",
    },
    {
      id: "feed-4",
      category: "Focus",
      title: "Your deep-work block is 2-4 PM. Noti...",
      subtitle: "Notifications silenced automatically",
      tag: "TIP",
      tagType: "TIP",
      time: "1h ago",
    },
    {
      id: "feed-5",
      category: "System",
      title: "CPU usage at 10%",
      subtitle: "System load balanced across 8 cores",
      tag: "LIVE",
      tagType: "LIVE",
      time: "2m ago",
    },
  ];

  return (
    <div className="hudCard">
      <div className="hudCardHeader">
        <div className="hudCardTitle">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
          <span>Live Intelligence Feed</span>
        </div>
        <div className="tagPill tag-LIVE" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          <span className="statusPulseDot" style={{ width: 4, height: 4 }} />
          LIVE
        </div>
      </div>

      <div className="feedList">
        {feedItems.map((item) => (
          <div key={item.id} className="feedItemRow">
            <div className="feedIconBox">
              {item.category === "Meeting" && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              )}
              {item.category === "Overdue" && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              )}
              {item.category === "Github" && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#00f0ff" strokeWidth="2">
                  <circle cx="18" cy="18" r="3" />
                  <circle cx="6" cy="6" r="3" />
                  <path d="M13 6h3a2 2 0 0 1 2 2v7" />
                  <line x1="6" y1="9" x2="6" y2="21" />
                </svg>
              )}
              {item.category === "Focus" && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <circle cx="12" cy="12" r="4" />
                </svg>
              )}
              {item.category === "System" && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                  <path d="M18 20V10M12 20V4M6 20v-6" />
                </svg>
              )}
            </div>

            <div className="feedContent">
              <div className="feedHeadLine">
                <span className="feedTitle" title={item.title}>
                  {item.title}
                </span>
                <span className={`tagPill tag-${item.tagType}`}>{item.tag}</span>
              </div>
              <div className="feedSubtitle">{item.subtitle}</div>
            </div>
          </div>
        ))}

        {/* Action Prompt for overdue tasks */}
        <div
          className="feedItemRow"
          style={{
            background: "rgba(239, 68, 68, 0.08)",
            borderColor: "rgba(239, 68, 68, 0.3)",
          }}
        >
          <div className="feedContent">
            <div className="feedHeadLine">
              <span className="feedTitle" style={{ color: "#ff7b72" }}>
                2 tasks overdue
              </span>
              <button
                className="kbdBadge"
                style={{
                  background: "rgba(239, 68, 68, 0.2)",
                  borderColor: "rgba(239, 68, 68, 0.4)",
                  color: "#ffffff",
                  cursor: "pointer",
                }}
                onClick={onViewTasks}
              >
                View Tasks
              </button>
            </div>
            <div className="feedSubtitle">Review the board and reschedule</div>
          </div>
        </div>
      </div>

      <div style={{ padding: "0 14px 10px 14px", textAlign: "right" }}>
        <button className="hudCardActionLink" onClick={onViewAll}>
          <span>View All Intelligence</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </div>
  );
};
