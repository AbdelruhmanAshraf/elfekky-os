import React from "react";
import type { TimelineTask } from "../types";

interface Props {
  onViewSchedule?: () => void;
}

export const MissionTimeline: React.FC<Props> = ({ onViewSchedule }) => {
  const tasks: TimelineTask[] = [
    {
      id: "task-1",
      time: "09:00 am",
      title: "Daily Standup",
      status: "done",
      eta: "Done",
      progressPercent: 100,
    },
    {
      id: "task-2",
      time: "11:30 am",
      title: "Finalize HUD panel spacing",
      status: "active",
      eta: "in 42 min",
      progressPercent: 65,
    },
    {
      id: "task-3",
      time: "01:00 pm",
      title: "Deep-work block: Voice pipeline",
      status: "upcoming",
      eta: "in 2h 45m",
      progressPercent: 0,
    },
    {
      id: "task-4",
      time: "03:00 pm",
      title: "Design Review — Command Center V1",
      status: "upcoming",
      eta: "in 4h 12m",
      progressPercent: 0,
    },
  ];

  return (
    <div className="hudCard">
      <div className="hudCardHeader">
        <div className="hudCardTitle">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <span>Mission Timeline</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--j-text-dim)" }}>
          <span>Today</span>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </div>

      <div className="timelineList">
        {tasks.map((task) => (
          <div key={task.id} className="timelineRow">
            <span className="timelineTime">{task.time}</span>
            <div
              className={`timelineTrackNode ${
                task.status === "active" ? "active" : task.status === "done" ? "done" : ""
              }`}
            />
            <div className="timelineContent">
              <span
                className="timelineTitle"
                style={{
                  color: task.status === "done" ? "var(--j-text-dim)" : "var(--j-text)",
                  textDecoration: task.status === "done" ? "line-through" : "none",
                }}
              >
                {task.title}
              </span>
              <span
                className="timelineEta"
                style={{
                  color:
                    task.status === "done"
                      ? "var(--j-green)"
                      : task.status === "active"
                      ? "var(--j-cyan)"
                      : "var(--j-text-muted)",
                }}
              >
                {task.eta}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ padding: "0 16px 12px 16px", textAlign: "right" }}>
        <button className="hudCardActionLink" onClick={onViewSchedule}>
          <span>View Full Schedule</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </div>
  );
};
