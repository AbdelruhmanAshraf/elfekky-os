/**
 * Core field — the Core object plus its numerals.
 *
 * Replaces the old North Star and Current Sprint panels. The two figures are no
 * longer equal-weight cards: the 250K objective is drawn ON the Core's data ring,
 * and sprint elapsed is a subordinate inner arc. The gap becomes the dominant
 * visual fact, which at 14.2% is the honest reading.
 *
 * Core state is derived from the EXISTING canonical sync state — no new source of
 * truth is introduced.
 */

import { NORTH_STAR_EGP, SPRINT_LENGTH_DAYS, sprintDay, sprintPercent } from "../../../config/app";
import { ElfekkyCore, type CoreState } from "./ElfekkyCore";
import type { CanonicalSyncState } from "../useDashboard";

interface Props {
  collected: number | null;
  syncState: CanonicalSyncState;
}

const egp = new Intl.NumberFormat("en-US");

/** Map canonical sync state onto Core state. One direction, no duplication. */
function coreStateFrom(sync: CanonicalSyncState): CoreState {
  if (sync.conflictCount > 0) return "conflict";
  if (sync.busy) return "syncing";
  if (sync.kind === "offlineCached" || sync.kind === "failedCached") return "offline";
  if (sync.pendingCount > 0) return "pending";
  return "idle";
}

export function CoreField({ collected, syncState }: Props) {
  const known = collected !== null;
  const percent = known ? Math.min(100, (collected / NORTH_STAR_EGP) * 100) : 0;
  const remaining = known ? Math.max(0, NORTH_STAR_EGP - collected) : null;
  const day = sprintDay();
  const state = coreStateFrom(syncState);

  const spoken = known
    ? `Elfekky Core. ${syncState.label}. ${percent.toFixed(1)} percent of the 250,000 EGP objective collected. Day ${day} of ${SPRINT_LENGTH_DAYS}.`
    : `Elfekky Core. ${syncState.label}. Objective progress unknown.`;

  return (
    <div className="coreRow">
      <div className="coreArt">
        <ElfekkyCore
          state={state}
          progress={percent}
          sprintProgress={sprintPercent()}
          pending={syncState.pendingCount}
          label={spoken}
        />
        <div className="coreHub">
          {/* Day already reads in the telemetry bar; repeating it here collided
              with the nucleus. Only unconfirmed intent earns hub space. */}
          {syncState.pendingCount > 0 ? (
            <span className="hubCount">⧗ {syncState.pendingCount}</span>
          ) : null}
        </div>
      </div>

      <div className="northStar">
        <span className="tick">objective · cash collected</span>

        <div className="nsFigure">
          <span className="nsValue">{known ? egp.format(collected) : "—"}</span>
          <span className="nsTarget">/ {egp.format(NORTH_STAR_EGP)} EGP</span>
        </div>

        <div className="nsGrid">
          <div className="nsCell">
            <span className="tick">progress</span>
            <b className="hot">{known ? `${percent.toFixed(1)}%` : "—"}</b>
          </div>
          <div className="nsCell">
            <span className="tick">remaining</span>
            <b>{remaining === null ? "—" : egp.format(remaining)}</b>
          </div>
          <div className="nsCell">
            <span className="tick">sprint</span>
            <b>
              {day} / {SPRINT_LENGTH_DAYS}
            </b>
          </div>
        </div>
      </div>
    </div>
  );
}
