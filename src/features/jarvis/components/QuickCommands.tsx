import React from "react";

interface Props {
  onStartTask: () => void;
  onOpenCalendar: () => void;
  onStartVoice: () => void;
  onRunWorkflow: () => void;
}

export const QuickCommands: React.FC<Props> = ({
  onStartTask,
  onOpenCalendar,
  onStartVoice,
  onRunWorkflow,
}) => {
  return (
    <div className="hudCard">
      <div className="hudCardHeader">
        <div className="hudCardTitle">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
          <span>Quick Commands</span>
        </div>
      </div>

      <div className="quickCommandsGrid">
        <button className="quickCmdBtn" onClick={onStartTask}>
          <div className="cmdIconCircle">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </div>
          <span>Start New Task</span>
        </button>

        <button className="quickCmdBtn" onClick={onOpenCalendar}>
          <div className="cmdIconCircle">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <span>Open Calendar</span>
        </button>

        <button className="quickCmdBtn" onClick={onStartVoice}>
          <div className="cmdIconCircle">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            </svg>
          </div>
          <span>Start Voice Chat</span>
        </button>

        <button className="quickCmdBtn" onClick={onRunWorkflow}>
          <div className="cmdIconCircle">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          </div>
          <span>Run Workflow</span>
        </button>
      </div>
    </div>
  );
};
