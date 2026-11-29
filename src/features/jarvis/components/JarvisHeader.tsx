import React, { useEffect, useState } from "react";

interface Props {
  onOpenSearch: () => void;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
  onProfileClick: () => void;
}

export const JarvisHeader: React.FC<Props> = ({
  onOpenSearch,
  onOpenNotifications,
  onOpenSettings,
  onProfileClick,
}) => {
  const [timeStr, setTimeStr] = useState("");
  const [dateStr, setDateStr] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Format: 11:18:21 am
      const hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, "0");
      const seconds = String(now.getSeconds()).padStart(2, "0");
      const ampm = hours >= 12 ? "pm" : "am";
      const displayHours = String(hours % 12 || 12).padStart(2, "0");
      setTimeStr(`${displayHours}:${minutes}:${seconds} ${ampm}`);

      // Format: Monday, 15 June 2026 (or current date)
      const options: Intl.DateTimeFormatOptions = {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      };
      setDateStr(now.toLocaleDateString("en-US", options));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="jarvisHeader">
      {/* Left: Brand & Status */}
      <div className="jarvisBrandGroup">
        <div className="jarvisLogoIcon" title="JARVIS Arc Reactor">
          <svg viewBox="0 0 40 40" width="38" height="38" fill="none">
            {/* Outer concentric tech rings */}
            <circle
              cx="20"
              cy="20"
              r="18"
              stroke="#00f0ff"
              strokeWidth="1.5"
              strokeDasharray="4 2"
              opacity="0.8"
            />
            <circle
              cx="20"
              cy="20"
              r="13"
              stroke="#38bdf8"
              strokeWidth="1.2"
              strokeDasharray="18 6"
              opacity="0.9"
            />
            <circle
              cx="20"
              cy="20"
              r="8"
              stroke="#00f0ff"
              strokeWidth="1.5"
            />
            <circle cx="20" cy="20" r="4" fill="#00f0ff" />
            {/* Crosshairs */}
            <line x1="20" y1="2" x2="20" y2="7" stroke="#00f0ff" strokeWidth="1.5" />
            <line x1="20" y1="33" x2="20" y2="38" stroke="#00f0ff" strokeWidth="1.5" />
            <line x1="2" y1="20" x2="7" y2="20" stroke="#00f0ff" strokeWidth="1.5" />
            <line x1="33" y1="20" x2="38" y2="20" stroke="#00f0ff" strokeWidth="1.5" />
          </svg>
        </div>

        <div className="jarvisBrandTitles">
          <span className="jarvisMainTitle">JARVIS</span>
          <span className="jarvisSubTitle">COMMAND CENTER</span>
        </div>

        <div className="systemStatusPill" title="All Subsystems Operating Normally">
          <span>SYSTEM STATUS</span>
          <div className="statusPulseDot" />
          <span>OPTIMAL</span>
        </div>
      </div>

      {/* Center: Live Date & Glowing Digital Clock */}
      <div className="jarvisClockCenter">
        <span className="jarvisDateDisplay">{dateStr || "Monday, 15 June 2026"}</span>
        <span className="jarvisDigitalClock">{timeStr || "11:18:21 am"}</span>
      </div>

      {/* Right: Search, Actions, Profile */}
      <div className="jarvisHeaderRight">
        <button
          className="jarvisSearchBtn"
          onClick={onOpenSearch}
          title="Search Command Palette (Ctrl+K or Cmd+K)"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <span>Search...</span>
          <span className="kbdBadge">⌘K</span>
        </button>

        <button className="iconActionBtn" onClick={onOpenNotifications} title="Notifications">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <span className="notifBadge" />
        </button>

        <button className="iconActionBtn" onClick={onOpenSettings} title="Settings">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </button>

        <div className="jarvisUserBadge" onClick={onProfileClick} title="Commander Abdelrahman">
          <div className="userAvatarCircle">OP</div>
          <div className="userRoleInfo">
            <span className="userNameLabel">Operator</span>
            <span className="userRankLabel">Commander</span>
          </div>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </div>
    </header>
  );
};
