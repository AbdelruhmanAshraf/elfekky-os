import { nextReview, SPRINT_LENGTH_DAYS, sprintDay, sprintPercent } from "../../../config/app";
import { Progress } from "../../../components/ui";

/**
 * Current sprint panel.
 *
 * This exists to fix issue C in docs/UI_UX_DIRECTION.md: the old right-hand
 * panel held a label, a number and one line, leaving a visible dead area beside
 * the much denser North Star. It now carries a matching structure — figure,
 * progress, metric row — so the two top panels read as a pair.
 *
 * Every value here is either Notion-independent (calendar) or a constant. It
 * invents no project data.
 */
export function SprintPanel() {
  const day = sprintDay();
  const percent = sprintPercent();
  const remaining = SPRINT_LENGTH_DAYS - day;
  const review = nextReview();

  return (
    <div className="panel">
      <span className="eyebrow">Current sprint</span>

      <div className="metricHead">
        <span className="metricValue">Day {day}</span>
        <span className="metricUnit">of {SPRINT_LENGTH_DAYS}</span>
      </div>

      <Progress percent={percent} label={`Day ${day} of ${SPRINT_LENGTH_DAYS}`} thin neutral />

      <dl className="metricRow">
        <div className="metricCell">
          <dt>Elapsed</dt>
          <dd>{percent}%</dd>
        </div>
        <div className="metricCell">
          <dt>Days left</dt>
          <dd>{remaining}</dd>
        </div>
        <div className="metricCell">
          <dt>Review</dt>
          <dd>{review.label}</dd>
        </div>
      </dl>

      <p className="metricNote">Cash flow · Client delivery · Distribution</p>
    </div>
  );
}
