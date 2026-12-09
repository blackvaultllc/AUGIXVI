/**
 * OWNER BREACH CHALLENGE — endpoints.
 *
 * Every function here re-verifies the operator session with
 * the same check the gate log uses (verifySupabaseOperatorSession
 * — registry ownership): the weighing, the standing challenge,
 * and the answer exist only for the owner's own verified
 * session. That is also the weighing's fence: the snapshot it
 * grades is named by the session's own door record, and only
 * the owner can call the weighing at all, so no stranger's
 * claim can point the light at the owner's pictures.
 *
 * NOTHING here can block a door: postOwnerWeighing is called
 * after the owner's entry has already concluded, and it only
 * weighs, records, and — on red — raises the alarm and the
 * challenge. The answer's judging happens server-side against
 * the sealed keys (ownerChallengeKnowledge.server.ts); the
 * answer text itself is never stored.
 */
import { createServerFn } from "@tanstack/react-start";
import { verifySupabaseOperatorSession } from "./operatorAuth.server";
import { isGatePhotoName } from "./loginGate";
import {
  OWNER_CHALLENGE_QUESTION,
  type OwnerWeighingGrade,
} from "./ownerChallenge";
import {
  answerOwnerChallenge,
  getStandingOwnerChallenge,
  runOwnerWeighing,
} from "./ownerChallengeRuntime.server";

type AccessTokenInput = { accessToken: string };

function isAccessTokenInput(input: unknown): input is AccessTokenInput {
  return (
    typeof input === "object" &&
    input !== null &&
    "accessToken" in input &&
    typeof input.accessToken === "string" &&
    input.accessToken.length > 0 &&
    input.accessToken.length <= 16_384
  );
}

async function authorized(accessToken: string): Promise<boolean> {
  const verification = await verifySupabaseOperatorSession({ data: { accessToken } });
  return verification.authorized;
}

/* ------------------------------ the weighing ------------------------------ */

type WeighingInput = AccessTokenInput & { snapshotId: string | null };

function isWeighingInput(input: unknown): input is WeighingInput {
  if (!isAccessTokenInput(input)) return false;
  const p = input as Record<string, unknown>;
  return (
    p["snapshotId"] === null ||
    (typeof p["snapshotId"] === "string" && isGatePhotoName(p["snapshotId"]))
  );
}

export interface OwnerWeighingView {
  authorized: boolean;
  /** False where the core store does not exist (e.g. the Worker). */
  available: boolean;
  grade: OwnerWeighingGrade | null;
  /** Set only on a red grade: the challenge Ma'at speaks. */
  challengeId: string | null;
  question: string | null;
}

export const postOwnerWeighing = createServerFn({ method: "POST" })
  .validator((input: unknown): WeighingInput => {
    if (!isWeighingInput(input)) {
      throw new Error("Invalid owner weighing request.");
    }
    return input;
  })
  .handler(async ({ data }): Promise<OwnerWeighingView> => {
    if (!(await authorized(data.accessToken))) {
      return { authorized: false, available: false, grade: null, challengeId: null, question: null };
    }
    const result = await runOwnerWeighing({ snapshotId: data.snapshotId });
    if (!result) {
      return {
        authorized: true,
        available: false,
        grade: "unavailable",
        challengeId: null,
        question: null,
      };
    }
    return {
      authorized: true,
      available: true,
      grade: result.grade,
      challengeId: result.challengeId,
      question: result.challengeId ? OWNER_CHALLENGE_QUESTION : null,
    };
  });

/* --------------------------- the standing challenge --------------------------- */

export interface OwnerChallengeView {
  authorized: boolean;
  available: boolean;
  challengeId: string | null;
  question: string | null;
  /** True when the challenge already carries a failed answer. */
  flagged: boolean;
}

export const getOwnerChallenge = createServerFn({ method: "POST" })
  .validator((input: unknown): AccessTokenInput => {
    if (!isAccessTokenInput(input)) {
      throw new Error("Invalid owner challenge request.");
    }
    return input;
  })
  .handler(async ({ data }): Promise<OwnerChallengeView> => {
    if (!(await authorized(data.accessToken))) {
      return { authorized: false, available: false, challengeId: null, question: null, flagged: false };
    }
    const standing = await getStandingOwnerChallenge();
    if (!standing) {
      return { authorized: true, available: true, challengeId: null, question: null, flagged: false };
    }
    return {
      authorized: true,
      available: true,
      challengeId: standing.id,
      question: OWNER_CHALLENGE_QUESTION,
      flagged: standing.status === "flagged",
    };
  });

/* ------------------------------ the answer ------------------------------ */

type AnswerInput = AccessTokenInput & { challengeId: string; answer: string };

const ANSWER_MAX_CHARS = 1024;

function isAnswerInput(input: unknown): input is AnswerInput {
  if (!isAccessTokenInput(input)) return false;
  const p = input as Record<string, unknown>;
  return (
    typeof p["challengeId"] === "string" &&
    p["challengeId"].length > 0 &&
    p["challengeId"].length <= 96 &&
    typeof p["answer"] === "string" &&
    p["answer"].length <= ANSWER_MAX_CHARS
  );
}

export interface OwnerAnswerView {
  authorized: boolean;
  available: boolean;
  found: boolean;
  correct: boolean;
  status: "pending" | "stood-down" | "flagged" | null;
}

export const answerOwnerChallengeFn = createServerFn({ method: "POST" })
  .validator((input: unknown): AnswerInput => {
    if (!isAnswerInput(input)) {
      throw new Error("Invalid owner challenge answer.");
    }
    return input;
  })
  .handler(async ({ data }): Promise<OwnerAnswerView> => {
    if (!(await authorized(data.accessToken))) {
      return { authorized: false, available: false, found: false, correct: false, status: null };
    }
    const result = await answerOwnerChallenge({
      challengeId: data.challengeId,
      answer: data.answer,
    });
    if (!result) {
      return { authorized: true, available: false, found: false, correct: false, status: null };
    }
    return {
      authorized: true,
      available: true,
      found: result.found,
      correct: result.correct,
      status: result.status,
    };
  });
