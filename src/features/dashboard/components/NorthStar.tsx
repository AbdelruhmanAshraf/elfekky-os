import { NORTH_STAR_EGP } from "../../../config/app";
import { Progress, Skeleton } from "../../../components/ui";

interface Props {
  /** Sum of `Cash Collected` across projects, or null when unavailable. */
  collected: number | null;
  loading: boolean;
}

const egp = new Intl.NumberFormat("en-US");

/**
 * North Star — the 250K EGP objective.
 *
 * The headline figure is now what has been **collected**, not the target: the
 * target is a constant and does not need the largest type on the page. Target,
 * percentage and — most actionably — the remaining gap sit in a metric row
 * beneath it.
 *
 * Progress comes from the Projects `Cash Collected` property, which this slice
 * already reads. The Money database is a Phase 2.3 module, so this is labelled
 * as a project-level figure rather than pretending to be full bookkeeping.
 */
export function NorthStar({ collected, loading }: Props) {
  if (loading && collected === null) {
    return (
      <div className="panel">
        <span className="eyebrow">North star</span>
        <div className="metricHead">
          <Skeleton variant="title" />
        </div>
        <div className="track" aria-hidden="true" />
        <p className="metricNote">Reading project figures…</p>
      </div>
    );
  }

  const known = collected !== null;
  const percent = known ? Math.min(100, (collected / NORTH_STAR_EGP) * 100) : 0;
  const remaining = known ? Math.max(0, NORTH_STAR_EGP - collected) : null;

  return (
    <div className="panel">
      <span className="eyebrow">North star</span>

      <div className="metricHead">
        <span className="metricValue">{known ? egp.format(collected) : "—"}</span>
        <span className="metricUnit">EGP collected</span>
      </div>

      <Progress
        percent={percent}
        label={`Cash collected toward the ${egp.format(NORTH_STAR_EGP)} EGP target`}
      />

      <dl className="metricRow">
        <div className="metricCell">
          <dt>Target</dt>
          <dd>{egp.format(NORTH_STAR_EGP)}</dd>
        </div>
        <div className="metricCell">
          <dt>Progress</dt>
          <dd className="accent">{known ? `${percent.toFixed(1)}%` : "—"}</dd>
        </div>
        <div className="metricCell">
          <dt>Gap</dt>
          <dd>{remaining === null ? "—" : egp.format(remaining)}</dd>
        </div>
      </dl>

      <p className="metricNote">
        {known
          ? "Across project Cash Collected · stable income target ≥ 20K EGP/month"
          : "No Cash Collected values on projects yet — full money tracking arrives in Phase 2.3."}
      </p>
    </div>
  );
}
