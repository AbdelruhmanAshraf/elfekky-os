import React from "react";

interface Props {
  onTalkToJarvis: () => void;
  onExecutiveBriefing: () => void;
}

export const JarvisBottomBar: React.FC<Props> = ({
  onTalkToJarvis,
  onExecutiveBriefing,
}) => {
  return (
    <footer className="jarvisBottomBar">
      {/* Left: Telemetry Data */}
      <div className="bottomLeftTelemetry">
        <div className="telemItem" title="Current Geolocation">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--j-cyan)" strokeWidth="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span>Cairo, Egypt</span>
        </div>

        <div className="telemItem" title="Atmospheric Conditions">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--j-amber)" strokeWidth="2">
            <circle cx="12" cy="12" r="5" />
            <line x1="12" y1="1" x2="12" y2="3" />
            <line x1="12" y1="21" x2="12" y2="23" />
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
            <line x1="1" y1="12" x2="3" y2="12" />
            <line x1="21" y1="12" x2="23" y2="12" />
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
          </svg>
          <span>28°C Overcast</span>
        </div>

        <div className="telemItem" title="Subspace Link Latency: 12ms">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--j-green)" strokeWidth="2">
            <path d="M5 12.55a11 11 0 0 1 14.08 0" />
            <path d="M1.42 9a16 16 0 0 1 21.16 0" />
            <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
            <line x1="12" y1="20" x2="12.01" y2="20" strokeWidth="3" />
          </svg>
          <span style={{ color: "var(--j-green)" }}>Excellent</span>
        </div>
      </div>

      {/* Center: Glowing Talk to Jarvis Capsule */}
      <div className="centerTalkCapsuleWrapper">
        <div
          className="talkToJarvisCapsule"
          onClick={onTalkToJarvis}
          title="Click to talk with JARVIS Voice Assistant"
        >
          {/* Left wave bars */}
          <div className="capsuleAudioWaves" aria-hidden="true">
            {[6, 12, 18, 14, 8].map((h, idx) => (
              <div
                key={idx}
                className="capsuleWaveBar"
                style={{
                  animationDelay: `${idx * 0.1}s`,
                  height: `${h}px`,
                }}
              />
            ))}
          </div>

          <div className="capsuleTextGroup">
            <span className="capsuleMainText">TALK TO JARVIS</span>
            <span className="capsuleSubText">I am listening...</span>
          </div>

          {/* Right wave bars */}
          <div className="capsuleAudioWaves" aria-hidden="true">
            {[8, 14, 18, 12, 6].map((h, idx) => (
              <div
                key={idx}
                className="capsuleWaveBar"
                style={{
                  animationDelay: `${idx * 0.1 + 0.2}s`,
                  height: `${h}px`,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Right: Dot Visualizer & Executive Briefing */}
      <div className="bottomRightActions">
        {/* Dot pattern */}
        <div style={{ display: "flex", gap: 3 }} aria-hidden="true">
          {[...Array(10)].map((_, i) => (
            <div
              key={i}
              style={{
                width: 3,
                height: 3,
                borderRadius: "50%",
                backgroundColor: i % 3 === 0 ? "var(--j-cyan)" : "rgba(56, 189, 248, 0.25)",
              }}
            />
          ))}
        </div>

        <button className="execBriefingBtn" onClick={onExecutiveBriefing}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="5 3 19 12 5 21 5 3" />
          </svg>
          <span>Executive Briefing</span>
        </button>
      </div>
    </footer>
  );
};
