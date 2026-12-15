/**
 * ABSENCE + CONFIG DRIFT (Grid Phase 3, item 3, in the order
 * decided 2026-12-14). Phase 2 taught the grid to judge what
 * reports; Phase 3 judges what goes MISSING and what quietly
 * CHANGES:
 *
 *  - Absence: a known device that stops talking, a watched camera
 *    with no sign of life for a day, a job that doesn't run (the
 *    producers' own freshness verdicts carry that leg) — silence
 *    from an established subject is an incident, fired ONCE per
 *    episode, never as a repeating nag.
 *  - Drift: the house's own configuration (DNS record, hosts,
 *    firewall ruleset where readable, the watch's own units) is
 *    hashed on a cycle. The first hash is the baseline; any later
 *    difference stands as drift until the OWNER accepts it through
 *    the approval gate (accept-config-baseline) — the baseline
 *    never moves on its own, so a change he didn't make stays an
 *    open incident, not a new normal.
 *
 * The passive RF baseline rides this item as a HARDWARE WAIT: no
 * SDR receiver is fitted on the box, the spectrum is not watched,
 * and the words below say exactly that wherever the panel speaks.
 */

export interface ConfigSurfaceReport {
  sha256: string;
  readable: boolean;
}

export type DriftMap = Record<string, ConfigSurfaceReport>;

export type DriftChangeKind = "changed" | "unreadable" | "restored" | "resolved" | "new-surface";

export interface DriftChange {
  name: string;
  kind: DriftChangeKind;
}

function surfaceKey(v: ConfigSurfaceReport | undefined): string {
  if (!v) return "ABSENT";
  return v.readable ? `sha:${v.sha256}` : "UNREADABLE";
}

/**
 * Judge the current drift report against the standing baseline and
 * the last report. Events fire on TRANSITIONS of the difference —
 * a surface that newly differs from baseline, one that becomes
 * unreadable, one that comes back, one that returns to baseline.
 * A standing difference does not re-fire.
 */
export function judgeDrift(
  baseline: DriftMap | null,
  last: DriftMap,
  current: DriftMap,
): { changes: DriftChange[]; baseline: DriftMap | null } {
  if (baseline === null) {
    // First report: it BECOMES the baseline, silently.
    return { changes: [], baseline: { ...current } };
  }
  const changes: DriftChange[] = [];
  const names = new Set([...Object.keys(baseline), ...Object.keys(current)]);
  for (const name of names) {
    const base = surfaceKey(baseline[name]);
    const prev = surfaceKey(last[name]);
    const cur = surfaceKey(current[name]);
    if (cur === prev) continue; // no transition since the last report
    if (cur === base) {
      if (prev !== base) changes.push({ name, kind: "resolved" });
      continue;
    }
    if (!(name in baseline)) changes.push({ name, kind: "new-surface" });
    else if (cur === "UNREADABLE") changes.push({ name, kind: "unreadable" });
    else if (prev === "UNREADABLE" || base === "UNREADABLE") changes.push({ name, kind: "restored" });
    else changes.push({ name, kind: "changed" });
  }
  return { changes, baseline };
}

/* ------------------------------ absence ------------------------------ */

export interface AbsenceSubject {
  /** Stable key, e.g. device:<hash> or camera:<id>. */
  key: string;
  label: string;
  lastSeenMs: number;
  /** When the subject first became known. */
  knownSinceMs: number;
}

export interface AbsenceRules {
  /** Silence longer than this is an episode. */
  silentMs: number;
  /** A subject must be known at least this long before its silence judges. */
  establishedMs: number;
}

/**
 * Which subjects are absent NOW, and the fired-set for the next
 * call. `fired` maps subject key → the lastSeenMs the episode
 * fired for: the same silence never fires twice, but a subject
 * that returns and goes silent again fires anew.
 */
export function judgeAbsence(
  subjects: AbsenceSubject[],
  fired: Record<string, number>,
  nowMs: number,
  rules: AbsenceRules,
): { absent: AbsenceSubject[]; fired: Record<string, number> } {
  const next: Record<string, number> = { ...fired };
  const absent: AbsenceSubject[] = [];
  for (const s of subjects) {
    if (nowMs - s.knownSinceMs < rules.establishedMs) continue;
    if (nowMs - s.lastSeenMs <= rules.silentMs) continue;
    if (next[s.key] === s.lastSeenMs) continue;
    next[s.key] = s.lastSeenMs;
    absent.push(s);
  }
  // Forget episodes for subjects that are talking again.
  for (const s of subjects) {
    if (nowMs - s.lastSeenMs <= rules.silentMs && next[s.key] !== undefined && next[s.key] !== s.lastSeenMs) {
      delete next[s.key];
    }
  }
  return { absent, fired: next };
}

export const RF_HARDWARE_WAIT_WORDS =
  "Passive RF baseline (RTL-SDR): HARDWARE WAIT — no SDR receiver is fitted on this box, so the property's spectrum is not baselined or watched. Nothing is faked in its place; the leg stands the day a receiver is fitted.";

export const DRIFT_WORDS =
  "Drift law: the first hash of the house's configuration is the baseline. Any later difference stands as drift — an open incident — until the owner accepts the new state through the approval gate. The baseline never moves on its own.";
