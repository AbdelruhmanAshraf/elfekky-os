import { Notice } from "../../components/ui";
import { nextReview } from "../../config/app";
import { selectActiveProjects, selectBig3, sumCashCollected } from "../../types/domain";
import { CoreField } from "./components/CoreField";
import { MissionList } from "./components/MissionList";
import { ProjectSignals } from "./components/ProjectSignals";
import { SystemNodes } from "./components/SystemNodes";
import type { useDashboard } from "./useDashboard";

interface Props {
  dashboard: ReturnType<typeof useDashboard>;
}

/**
 * Home — a situational overview, not a vertical stack of cards.
 *
 * The core field answers "where do I stand", the missions answer "what do I do
 * now", and the context column carries live signals. Section boundaries are
 * hairlines with a micro caption riding them, never boxes.
 *
 * Renders TWO grid areas of the shell (`.coreField` and `.context`), which is why
 * it returns a fragment rather than a wrapper element — a wrapper would break the
 * spatial grid.
 */
export function HomeView({ dashboard }: Props) {
  const { phase, snapshot, error, degradedReason, pending, writeError, sync, completeAction } =
    dashboard;

  const loading = phase === "loading";
  const big3 = selectBig3(snapshot?.actions ?? []);
  const activeProjects = selectActiveProjects(snapshot?.projects ?? []);
  const collected = sumCashCollected(snapshot?.projects ?? []);
  const review = nextReview();

  const conflicts = dashboard.queue.filter((m) => m.state === "conflict");
  const failures = dashboard.queue.filter((m) => m.state === "failed");

  const hasNotices =
    Boolean(error || writeError || degradedReason) ||
    (snapshot?.warnings.length ?? 0) > 0 ||
    conflicts.length > 0 ||
    failures.length > 0;

  return (
    <>
      <div className="coreField">
        <div className="stack">
          {hasNotices ? (
            <div className="notices">
              {error ? (
                <Notice tone="error" title="Notion unreachable." onRetry={() => void sync()}>
                  {error}
                </Notice>
              ) : null}

              {degradedReason ? (
                <Notice
                  tone="warn"
                  title={`${dashboard.syncState.label} — showing the last data Notion returned.`}
                  onRetry={() => void sync()}
                  retryLabel="retry"
                >
                  {degradedReason}
                </Notice>
              ) : null}

              {conflicts.map((m) => (
                <Notice tone="warn" key={m.id} title="Completion conflicts with Notion.">
                  {m.lastError ??
                    `Notion changed since this completion was queued from "${m.baseStatus ?? "unknown"}".`}
                </Notice>
              ))}

              {failures.map((m) => (
                <Notice
                  tone="error"
                  key={m.id}
                  title="Completion could not be synced."
                  onRetry={() => void sync()}
                  retryLabel="retry"
                >
                  {m.lastError ?? "Notion rejected this completion repeatedly."}
                </Notice>
              ))}

              {writeError ? (
                <Notice tone="error" title="That completion was not accepted.">
                  {writeError}
                </Notice>
              ) : null}

              {snapshot?.warnings.map((warning) => (
                <Notice tone="warn" key={warning}>
                  {warning}
                </Notice>
              ))}
            </div>
          ) : null}

          <CoreField collected={collected} syncState={dashboard.syncState} />

          <section>
            <div className="sectionRule">
              <span className="tick">execute · big 3</span>
              <span className="tick">max three</span>
            </div>
            <MissionList
              actions={big3}
              loading={loading}
              pending={pending}
              pendingCompletions={dashboard.pendingCompletions}
              conflictedPages={dashboard.conflictedPages}
              failedPages={dashboard.failedPages}
              onComplete={(id) => void completeAction(id)}
            />
          </section>

          <section>
            <div className="sectionRule">
              <span className="tick">systems</span>
              <span className="tick">live in 2.3</span>
            </div>
            <SystemNodes />
          </section>
        </div>
      </div>

      <aside className="context" aria-label="Context">
        <section>
          <div className="sectionRule">
            <span className="tick">project signals</span>
            <span className="tick">active</span>
          </div>
          <ProjectSignals projects={activeProjects} loading={loading} />
        </section>

        <section>
          <div className="sectionRule">
            <span className="tick">feedback loop</span>
            <span className="tick" />
          </div>
          <div className="signal">
            <div className="signalHead">
              <strong className="signalName">Next review</strong>
              <span className="signalCash">{review.label}</span>
            </div>
            <div className="signalMeta">
              <span className="marker" aria-hidden="true" />
              <span>experiment not set</span>
            </div>
            <p className="signalNext">
              Reads the Feedback database once the Phase 2.4 engine lands. The review
              date is calendar-derived; the experiment is left blank rather than
              guessed.
            </p>
          </div>
        </section>
      </aside>
    </>
  );
}
