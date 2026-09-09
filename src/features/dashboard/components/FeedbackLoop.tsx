import { nextReview } from "../../../config/app";
import { Badge } from "../../../components/ui";

/**
 * Feedback loop — hierarchy slot 6 (current experiment / next review).
 *
 * The Feedback database (master brief §13) is a Phase 2.4 module and is not
 * wired into this slice. So this panel shows the review date, which is a
 * calendar fact, and an explicit empty state for the current experiment.
 *
 * It does NOT fabricate an experiment. An invented "current experiment" would
 * be worse than an honest gap, because the whole point of the loop is that the
 * figures are real.
 */
export function FeedbackLoop() {
  const review = nextReview();

  return (
    <div className="panel">
      <span className="eyebrow">Feedback loop</span>

      <div className="metricHead">
        <span className="metricValue" style={{ fontSize: "var(--fs-h2)" }}>
          Next review
        </span>
        <span className="metricUnit">
          {review.label}
          {review.daysAway > 1 ? ` · in ${review.daysAway} days` : ""}
        </span>
      </div>

      <dl className="metricRow">
        <div className="metricCell">
          <dt>Current experiment</dt>
          <dd style={{ fontSize: "var(--fs-sm)", fontWeight: 500, color: "var(--muted)" }}>
            Not set in Notion
          </dd>
        </div>
        <div className="metricCell">
          <dt>Loop</dt>
          <dd style={{ fontSize: "var(--fs-sm)", fontWeight: 500 }}>
            <Badge tone="quiet">Goal → Gap → Experiment → Result</Badge>
          </dd>
        </div>
      </dl>

      <p className="metricNote">
        Reads the Feedback database once the Phase 2.4 engine lands. Until then the
        review date is calendar-derived and the experiment is left blank rather than
        guessed.
      </p>
    </div>
  );
}
