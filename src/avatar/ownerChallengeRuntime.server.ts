/**
 * OWNER BREACH CHALLENGE — runtime, node-only.
 *
 * The living half of the owner's design (ownerChallenge.ts
 * carries the law; ownerChallengeKnowledge.server.ts the
 * sealed keys). Three movements:
 *
 *   THE WEIGHING — after the owner's entry has ALREADY
 *   concluded (his override is untouched; nothing here stands
 *   on his road in), the snapshot his door saved is graded
 *   against his own pictures on file through the stoplight's
 *   own runtime, under the server-side owner key. Green and
 *   yellow end the matter. No snapshot ends it too: the
 *   absence is written in the weighing record, no grade.
 *
 *   THE ALARM — on a RED grade only, two records are raised:
 *   the challenge itself, flagged in the challenge store (the
 *   security record), and an entry in the Ledger (the core
 *   events log), which the notifications derivation carries
 *   into his inbox as a system entry — the house's existing
 *   road for reaching him. The challenge id rides back to the
 *   session so Ma'at can speak it there; a standing challenge
 *   also resurfaces at his next sign-in (getOwnerChallenge)
 *   and is spoken then.
 *
 *   THE ANSWER — judged by meaning against the sealed keys,
 *   server-side. Correct: the challenge stands down, the
 *   stand-down is written to the store and the Ledger. Wrong:
 *   the attempt is counted, the challenge's standing becomes
 *   FLAGGED, and the alarm stands. The answer itself is never
 *   written anywhere — only its verdict.
 *
 * The core is dependency-injected (runOwnerWeighingWith /
 * answerOwnerChallengeWith) so the tests can weigh fakes
 * against a real store in a temp directory; the production
 * exports wire the house's real grading, gate store, and
 * Ledger.
 */
import { appendAugieEvent } from "./eventsLog.server";
import { readGateAttemptPhoto } from "./loginGateStore.server";
import {
  OWNER_CHALLENGE_LOG_MAX,
  OWNER_WEIGHING_ACCOUNT,
  OWNER_WEIGHING_LOG_MAX,
  standingChallenge,
  type OwnerChallengeFile,
  type OwnerChallengeRecord,
  type OwnerWeighingGrade,
} from "./ownerChallenge";
import { judgeOwnerChallengeAnswer } from "./ownerChallengeKnowledge.server";
import {
  getOwnerChallengeStore,
  type FileOwnerChallengeStore,
} from "./ownerChallengeStore.server";
import { gradeSnapshotOutcome } from "./snapshotStoplightRuntime.server";
import type { StoplightLogEntry } from "./snapshotStoplight";

export interface OwnerWeighingDeps {
  store: FileOwnerChallengeStore;
  /** Read a gate snapshot's bytes by its core-made name. */
  readPhoto: (photoFile: string) => Promise<Uint8Array | null>;
  /** Grade a snapshot under an account key; the entry, or null. */
  grade: (input: {
    account: string;
    snapshotId: string;
    snapshotBytes: Uint8Array;
  }) => Promise<StoplightLogEntry | null>;
  /** Raise a line in the Ledger — the owner's alert road. */
  appendEvent: (event: { type: "note"; summary: string; detail: string }) => Promise<unknown>;
  now: () => Date;
  newId: () => string;
}

export interface OwnerWeighingResult {
  grade: OwnerWeighingGrade;
  /** The challenge this weighing raised, when it raised one. */
  challengeId: string | null;
}

const NO_PHOTO_REASON =
  "No snapshot at the owner's door — the camera was absent or declined. The absence is logged; there is no grade.";
const UNAVAILABLE_REASON =
  "The weighing could not run — the snapshot the door saved could not be read back on the core.";
const UNGRADED_NO_ENTRY_REASON =
  "Ungraded — the grading wrote no entry (the stoplight store is unavailable on this surface).";

export async function runOwnerWeighingWith(
  deps: OwnerWeighingDeps,
  input: { snapshotId: string | null },
): Promise<OwnerWeighingResult> {
  const ts = deps.now().toISOString();

  // No picture: the absence is the record. No grade, no
  // challenge — his door already let him in, as it always does.
  if (!input.snapshotId) {
    await deps.store.update((file) => ({
      weighings: [
        { ts, snapshotId: null, grade: "no-photo" as const, reason: NO_PHOTO_REASON, challengeId: null },
        ...file.weighings,
      ].slice(0, OWNER_WEIGHING_LOG_MAX),
      challenges: file.challenges,
    }));
    return { grade: "no-photo", challengeId: null };
  }

  const bytes = await deps.readPhoto(input.snapshotId);
  if (!bytes) {
    await deps.store.update((file) => ({
      weighings: [
        {
          ts,
          snapshotId: input.snapshotId,
          grade: "unavailable" as const,
          reason: UNAVAILABLE_REASON,
          challengeId: null,
        },
        ...file.weighings,
      ].slice(0, OWNER_WEIGHING_LOG_MAX),
      challenges: file.challenges,
    }));
    return { grade: "unavailable", challengeId: null };
  }

  const entry = await deps.grade({
    account: OWNER_WEIGHING_ACCOUNT,
    snapshotId: input.snapshotId,
    snapshotBytes: bytes,
  });
  const grade: OwnerWeighingGrade = entry ? entry.grade : "ungraded";
  const reason = entry ? entry.reason : UNGRADED_NO_ENTRY_REASON;

  if (grade !== "red") {
    await deps.store.update((file) => ({
      weighings: [
        { ts, snapshotId: input.snapshotId, grade, reason, challengeId: null },
        ...file.weighings,
      ].slice(0, OWNER_WEIGHING_LOG_MAX),
      challenges: file.challenges,
    }));
    return { grade, challengeId: null };
  }

  // RED — the alarm and the challenge. The challenge record is
  // written first (the security record), then the Ledger line
  // that carries the alarm into his inbox.
  const challenge: OwnerChallengeRecord = {
    id: deps.newId(),
    ts,
    snapshotId: input.snapshotId,
    status: "pending",
    attempts: 0,
    answeredAt: null,
  };
  await deps.store.update((file) => ({
    weighings: [
      { ts, snapshotId: input.snapshotId, grade, reason, challengeId: challenge.id },
      ...file.weighings,
    ].slice(0, OWNER_WEIGHING_LOG_MAX),
    challenges: [challenge, ...file.challenges].slice(0, OWNER_CHALLENGE_LOG_MAX),
  }));
  await deps.appendEvent({
    type: "note",
    summary: "OWNER BREACH ALARM — a sign-in snapshot weighed RED against the owner's pictures",
    detail:
      `At ${ts} the snapshot saved at the owner's door was graded RED: ${reason} ` +
      "Ma'at has raised her spoken challenge in that session; until it is answered with the sealed keys, " +
      "the session stands flagged in the security record (owner-challenge) and this alarm stands.",
  }).catch(() => undefined);
  return { grade, challengeId: challenge.id };
}

export interface OwnerAnswerResult {
  /** The challenge was found in the store. */
  found: boolean;
  /** The answer carried both sealed keys. */
  correct: boolean;
  /** The challenge's standing after this answer. */
  status: OwnerChallengeRecord["status"] | null;
}

export async function answerOwnerChallengeWith(
  deps: OwnerWeighingDeps,
  input: { challengeId: string; answer: string },
): Promise<OwnerAnswerResult> {
  const file = await deps.store.read();
  const challenge = file.challenges.find((c) => c.id === input.challengeId);
  if (!challenge) return { found: false, correct: false, status: null };
  if (challenge.status === "stood-down") {
    return { found: true, correct: true, status: "stood-down" };
  }
  const judgment = judgeOwnerChallengeAnswer(input.answer);
  const answeredAt = deps.now().toISOString();
  const next: OwnerChallengeRecord = judgment.correct
    ? { ...challenge, status: "stood-down", attempts: challenge.attempts + 1, answeredAt }
    : { ...challenge, status: "flagged", attempts: challenge.attempts + 1 };
  await deps.store.update((current) => ({
    weighings: current.weighings,
    challenges: current.challenges.map((c) => (c.id === next.id ? next : c)),
  }));
  if (judgment.correct) {
    await deps.appendEvent({
      type: "note",
      summary: "Owner breach challenge stood down — the sealed keys were spoken",
      detail:
        `At ${answeredAt} the challenge raised on the red weighing of ${challenge.ts} was answered ` +
        "with the keys only the owner holds. The session stands down; the alarm is cleared in the record.",
    }).catch(() => undefined);
  } else {
    await deps.appendEvent({
      type: "note",
      summary: "Owner breach challenge answered without the keys — the alarm stands",
      detail:
        `At ${answeredAt} an answer was given against the challenge raised on ${challenge.ts} and it did not ` +
        "carry the sealed keys. The session stays flagged in the security record and the alarm stands.",
    }).catch(() => undefined);
  }
  return { found: true, correct: judgment.correct, status: next.status };
}

/* ------------------------- production wiring ------------------------- */

let idCounter = Math.floor(Math.random() * 1_000_000);

function productionDeps(store: FileOwnerChallengeStore): OwnerWeighingDeps {
  return {
    store,
    readPhoto: readGateAttemptPhoto,
    grade: gradeSnapshotOutcome,
    appendEvent: (event) => appendAugieEvent(event),
    now: () => new Date(),
    newId: () => {
      idCounter += 1;
      return `challenge-${Date.now()}-${idCounter}`;
    },
  };
}

/** Weigh the owner's sign-in snapshot. Null where the core
 *  store does not live (the Worker) — the weighing is a
 *  core-machine act, like the gate log itself. */
export async function runOwnerWeighing(input: {
  snapshotId: string | null;
}): Promise<OwnerWeighingResult | null> {
  const store = await getOwnerChallengeStore();
  if (!store) return null;
  return runOwnerWeighingWith(productionDeps(store), input);
}

export async function answerOwnerChallenge(input: {
  challengeId: string;
  answer: string;
}): Promise<OwnerAnswerResult | null> {
  const store = await getOwnerChallengeStore();
  if (!store) return null;
  return answerOwnerChallengeWith(productionDeps(store), input);
}

/** The challenge that still stands, if any — for the spoken
 *  alert when he next truly signs in. */
export async function getStandingOwnerChallenge(): Promise<OwnerChallengeRecord | null> {
  const store = await getOwnerChallengeStore();
  if (!store) return null;
  return standingChallenge(await store.read());
}

/** The whole weighing record — operator eyes only, behind the
 *  endpoints' session check. */
export async function readOwnerChallengeFile(): Promise<OwnerChallengeFile | null> {
  const store = await getOwnerChallengeStore();
  if (!store) return null;
  return store.read();
}
