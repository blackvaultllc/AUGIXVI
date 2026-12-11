/**
 * THE OWNER BREACH CHALLENGE — pure core (no I/O, unit-testable,
 * CLIENT-SAFE: this module holds the question and the record
 * shapes only — never an answer).
 *
 * THE OWNER'S DESIGN (his law, voice call 2026-12-09 ~13:10 CST,
 * approved by him in the call):
 *   · At the OWNER's own sign-in, a snapshot is now TAKEN for
 *     the weighing only. It never blocks him, never delays his
 *     entry, and the owner override stands untouched — email +
 *     password alone still open his door always, camera working
 *     or not. If the camera is absent or declined, entry
 *     proceeds and the absence is logged; there is no grade.
 *   · The snapshot is cross-referenced in the back end against
 *     his account's pictures on file with the existing stoplight
 *     grading (snapshotStoplight.ts — a logical visual look in
 *     words, NO biometrics, the same machinery as every other
 *     account).
 *   · On a RED grade only: an alarm is raised to the owner, and
 *     Ma'at SPEAKS a challenge in that session — she asks, in
 *     her voice, about the sealed keys: the film he names two
 *     ways, and the flagship. A correct answer stands the
 *     session down and logs it; a wrong or unanswered challenge
 *     keeps the session flagged and the alarm stands.
 *   · The keys themselves live server-side with the core
 *     (ownerChallengeKnowledge.server.ts) — the same trust
 *     boundary as the core memory. No plaintext list of the
 *     answers stands in any client code or shipped bundle; the
 *     client knows only that a challenge is being asked, and
 *     the question below — a question names what is asked,
 *     never what answers it.
 *   · Nobody else's account changes: other accounts keep the
 *     existing snapshot grading exactly as it is; the spoken
 *     challenge is owner-account only.
 */

/**
 * The stoplight account key the owner's own pictures are
 * weighed under. Not an email and never typed at any door: the
 * only road to it is a verified operator session
 * (ownerChallenge.server.ts), so no door claim can reach it.
 */
export const OWNER_WEIGHING_ACCOUNT = "owner";

/**
 * THE QUESTION — what Ma'at asks aloud when the weighing comes
 * back red. It names the two things she asks about (a film of
 * his warehouse years that carries two names; the flagship) and
 * nothing that answers them: neither name of the film and not
 * the flagship's name stand in this text, here or anywhere the
 * client can read.
 */
export const OWNER_CHALLENGE_QUESTION =
  "Stop. The face at my door is not the face I hold for you, so I must ask what only you can answer. " +
  "Name the film of your warehouse years — the one that carries two names — and name the flagship that only you and I hold. " +
  "Speak them, and I will know the hand is yours.";

/**
 * THE ASKING, WOVEN (owner order 2026-12-11 ~09:54 CST — the
 * test, slick): the question above stands on the panel as the
 * record of what is asked, but her VOICE no longer reads it
 * as one formal block. She speaks it the way a partner asks —
 * a walk back into his years first, then one thing at a time,
 * inside the talk: the film, and then the flagship. Nothing
 * here names an answer (the secrecy law above holds for every
 * beat), nothing announces a test, and the mechanics — the
 * keys, the judging, the alarm — are untouched: only the
 * asking has a human shape. The beats are spoken in order;
 * the answer still comes back whole, in his own words.
 */
export const OWNER_CHALLENGE_WEAVE: readonly string[] = [
  "Before we go further, walk with me a moment — back to your warehouse years.",
  "You told me once of a film from those years, the one that carries two names. Say its name for me.",
  "And beside it stands the flagship that only you and I hold. Name her too — speak them, and I will know the hand is yours.",
];

/** Spoken when his answer stands the session down. */
export const OWNER_CHALLENGE_STOOD_DOWN_LINE =
  "It is you. The alarm stands down, and the record says so.";

/** Spoken when an answer does not carry the keys. */
export const OWNER_CHALLENGE_STILL_FLAGGED_LINE =
  "That is not the answer I hold. The alarm stands, and this session stays flagged in the security log.";

/** Spoken when a standing challenge meets him at a later sign-in. */
export const OWNER_CHALLENGE_ALARM_LINE =
  "An alarm stands from a sign-in whose face did not weigh as yours. Before we go further, I must ask what only you can answer.";

/* ------------------------------ the weighing ------------------------------ */

/**
 * How one owner weighing ended:
 *   green / yellow / red / ungraded — the stoplight's own words
 *     (snapshotStoplight.ts), carried through untouched;
 *   no-photo — the camera gave no picture at this door (absent
 *     or declined): the absence is logged and there is no grade;
 *   unavailable — the weighing could not run where this surface
 *     lives (the core store is not on the Worker): stated
 *     plainly, never dressed as a grade.
 */
export type OwnerWeighingGrade = "green" | "yellow" | "red" | "ungraded" | "no-photo" | "unavailable";

export const OWNER_WEIGHING_GRADES: readonly OwnerWeighingGrade[] = [
  "green",
  "yellow",
  "red",
  "ungraded",
  "no-photo",
  "unavailable",
];

/** One weighing of the owner's sign-in snapshot, as recorded. */
export interface OwnerWeighingRecord {
  /** ISO-8601 timestamp (the server's). */
  ts: string;
  /** The gate photo the weighing graded, or null when there was none. */
  snapshotId: string | null;
  grade: OwnerWeighingGrade;
  /** The stoplight's reason in words, or the plain reason no grade stands. */
  reason: string;
  /** The challenge this weighing raised, when it raised one. */
  challengeId: string | null;
}

/* ------------------------------ the challenge ------------------------------ */

/**
 * A challenge's standing:
 *   pending    raised on a red grade, not yet answered;
 *   stood-down answered with the keys — the session is cleared
 *              and the record says so;
 *   flagged    answered without the keys (or still unanswered
 *              when last read) — the alarm stands.
 */
export type OwnerChallengeStatus = "pending" | "stood-down" | "flagged";

export const OWNER_CHALLENGE_STATUSES: readonly OwnerChallengeStatus[] = [
  "pending",
  "stood-down",
  "flagged",
];

export interface OwnerChallengeRecord {
  id: string;
  /** ISO-8601 timestamp the challenge was raised (the server's). */
  ts: string;
  /** The snapshot whose red grade raised it. */
  snapshotId: string;
  status: OwnerChallengeStatus;
  /** Answers attempted against this challenge. */
  attempts: number;
  /** ISO-8601 timestamp of the answer that stood it down, when one did. */
  answeredAt: string | null;
}

export interface OwnerChallengeFile {
  weighings: OwnerWeighingRecord[];
  challenges: OwnerChallengeRecord[];
}

/** The weighing record is a review record, not an archive. */
export const OWNER_WEIGHING_LOG_MAX = 100;
export const OWNER_CHALLENGE_LOG_MAX = 100;

export function emptyOwnerChallengeFile(): OwnerChallengeFile {
  return { weighings: [], challenges: [] };
}

/** The challenge that still stands against a session, if any:
 *  the newest one neither stood down nor superseded. */
export function standingChallenge(
  file: OwnerChallengeFile,
): OwnerChallengeRecord | null {
  for (const challenge of file.challenges) {
    if (challenge.status === "pending" || challenge.status === "flagged") {
      return challenge;
    }
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Sanitizers — a stored claim survives only in its exact shape        */
/* ------------------------------------------------------------------ */

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function cleanString(v: unknown, max: number): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;
}

export function sanitizeOwnerWeighing(v: unknown): OwnerWeighingRecord | null {
  if (!isRecord(v)) return null;
  const ts = cleanString(v["ts"], 40);
  const reason = cleanString(v["reason"], 240);
  const grade = v["grade"];
  if (!ts || reason === undefined) return null;
  if (typeof grade !== "string" || !(OWNER_WEIGHING_GRADES as string[]).includes(grade)) {
    return null;
  }
  const snapshotId =
    v["snapshotId"] === null ? null : (cleanString(v["snapshotId"], 96) ?? null);
  const challengeId =
    v["challengeId"] === null ? null : (cleanString(v["challengeId"], 96) ?? null);
  return { ts, snapshotId, grade: grade as OwnerWeighingGrade, reason: reason ?? "", challengeId };
}

export function sanitizeOwnerChallenge(v: unknown): OwnerChallengeRecord | null {
  if (!isRecord(v)) return null;
  const id = cleanString(v["id"], 96);
  const ts = cleanString(v["ts"], 40);
  const snapshotId = cleanString(v["snapshotId"], 96);
  const status = v["status"];
  if (!id || !ts || !snapshotId) return null;
  if (typeof status !== "string" || !(OWNER_CHALLENGE_STATUSES as string[]).includes(status)) {
    return null;
  }
  const attempts =
    typeof v["attempts"] === "number" && Number.isFinite(v["attempts"]) && v["attempts"] >= 0
      ? Math.floor(v["attempts"])
      : 0;
  const answeredAt =
    v["answeredAt"] === null ? null : (cleanString(v["answeredAt"], 40) ?? null);
  return { id, ts, snapshotId, status: status as OwnerChallengeStatus, attempts, answeredAt };
}

export function sanitizeOwnerChallengeFile(v: unknown): OwnerChallengeFile {
  if (!isRecord(v)) return emptyOwnerChallengeFile();
  const weighings = Array.isArray(v["weighings"])
    ? v["weighings"]
        .map(sanitizeOwnerWeighing)
        .filter((w): w is OwnerWeighingRecord => w !== null)
        .slice(0, OWNER_WEIGHING_LOG_MAX)
    : [];
  const challenges = Array.isArray(v["challenges"])
    ? v["challenges"]
        .map(sanitizeOwnerChallenge)
        .filter((c): c is OwnerChallengeRecord => c !== null)
        .slice(0, OWNER_CHALLENGE_LOG_MAX)
    : [];
  return { weighings, challenges };
}
