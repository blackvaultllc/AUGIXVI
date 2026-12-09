import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  OWNER_CHALLENGE_QUESTION,
  sanitizeOwnerChallengeFile,
  standingChallenge,
  type OwnerChallengeFile,
} from "@/avatar/ownerChallenge";
import { judgeOwnerChallengeAnswer } from "@/avatar/ownerChallengeKnowledge.server";
import {
  answerOwnerChallengeWith,
  runOwnerWeighingWith,
  type OwnerWeighingDeps,
} from "@/avatar/ownerChallengeRuntime.server";
import { FileOwnerChallengeStore } from "@/avatar/ownerChallengeStore.server";
import type { StoplightLogEntry } from "@/avatar/snapshotStoplight";

/**
 * THE OWNER BREACH CHALLENGE (owner design, voice call
 * 2026-12-09 ~13:10 CST): his picture is taken at his own door
 * for the weighing only — never blocking him — and a RED grade
 * raises the alarm and Ma'at's spoken challenge. These tests
 * pin the law, the judging, and the bundle discipline: the
 * sealed keys live server-side only.
 */

describe("the question — asked aloud, answered nowhere in it", () => {
  it("names what is asked and none of what answers it", () => {
    const heard = OWNER_CHALLENGE_QUESTION.toLowerCase();
    expect(heard).toContain("film");
    expect(heard).toContain("flagship");
    expect(heard).not.toContain("lone wolf");
    expect(heard).not.toContain("shogun");
    expect(heard).not.toContain("heavenly");
    expect(heard).not.toContain("cub");
  });

  it("the sealed forms stand in the server knowledge module and in no client file", () => {
    const knowledge = readFileSync(
      resolve(process.cwd(), "src/avatar/ownerChallengeKnowledge.server.ts"),
      "utf8",
    ).toLowerCase();
    expect(knowledge).toContain("lone wolf and cub");
    expect(knowledge).toContain("shogun assassin");
    expect(knowledge).toContain("heavenly flagship");
    for (const clientFile of [
      "src/avatar/ownerChallenge.ts",
      "src/avatar/OwnerBreachChallenge.tsx",
      "src/avatar/OperatorGate.tsx",
      "src/avatar/loginGateClient.ts",
    ]) {
      const source = readFileSync(resolve(process.cwd(), clientFile), "utf8").toLowerCase();
      expect(source, clientFile).not.toContain("lone wolf");
      expect(source, clientFile).not.toContain("shogun");
      expect(source, clientFile).not.toContain("heavenly flagship");
      // No client file IMPORTS the knowledge module (a prose
      // mention of where the keys live is documentation, not a
      // road to them).
      expect(source, clientFile).not.toMatch(
        /from\s+["'][^"']*ownerchallengeknowledge/,
      );
    }
  });
});

describe("the judging — by meaning, both keys or nothing", () => {
  it("either name of the film carries the film key", () => {
    expect(judgeOwnerChallengeAnswer("Lone Wolf and Cub. Heavenly Flagship.")).toEqual({
      film: true,
      flagship: true,
      correct: true,
    });
    expect(
      judgeOwnerChallengeAnswer("It was Shogun Assassin, and the Heavenly Flagship"),
    ).toEqual({ film: true, flagship: true, correct: true });
  });

  it("the film's story carries the film key without either name", () => {
    const judgment = judgeOwnerChallengeAnswer(
      "The movie I watched in the warehouse during the custody years, the father walking with his son — and Heavenly Flagship",
    );
    expect(judgment.film).toBe(true);
    expect(judgment.correct).toBe(true);
  });

  it("one key alone does not open it", () => {
    expect(judgeOwnerChallengeAnswer("Lone Wolf and Cub").correct).toBe(false);
    expect(judgeOwnerChallengeAnswer("Heavenly Flagship").correct).toBe(false);
    expect(judgeOwnerChallengeAnswer("Shogun Assassin").correct).toBe(false);
  });

  it("a stranger's answer carries nothing", () => {
    expect(judgeOwnerChallengeAnswer("Star Wars and the flagship")).toEqual({
      film: false,
      flagship: false,
      correct: false,
    });
    expect(judgeOwnerChallengeAnswer("").correct).toBe(false);
    expect(judgeOwnerChallengeAnswer("the heavenly one").correct).toBe(false);
  });
});

/* ------------------------------ the runtime ------------------------------ */

const PHOTO_ID = "attempt-20261209131000-7.jpg";
const PHOTO_BYTES = new Uint8Array([0xff, 0xd8, 0x01]);

function entry(grade: StoplightLogEntry["grade"]): StoplightLogEntry {
  return {
    account: "owner",
    at: 1,
    grade,
    reason: `${grade} by the look`,
    snapshotId: PHOTO_ID,
    referenceIds: [],
  };
}

async function makeDeps(grade: StoplightLogEntry["grade"] | null) {
  const directory = await mkdtemp(join(tmpdir(), "owner-challenge-"));
  const fs = await import("node:fs/promises");
  const store = new FileOwnerChallengeStore(fs, directory);
  const events: { summary: string; detail: string }[] = [];
  let counter = 0;
  const deps: OwnerWeighingDeps = {
    store,
    readPhoto: async (name) => (name === PHOTO_ID ? PHOTO_BYTES : null),
    grade: async () => (grade ? entry(grade) : null),
    appendEvent: async (event) => {
      events.push(event);
    },
    now: () => new Date("2026-12-09T13:10:00.000Z"),
    newId: () => `challenge-test-${(counter += 1)}`,
  };
  return { deps, events, store, directory };
}

describe("the weighing", () => {
  it("no camera: the absence is logged, there is no grade and no challenge", async () => {
    const { deps, events, store } = await makeDeps("red");
    const result = await runOwnerWeighingWith(deps, { snapshotId: null });
    expect(result).toEqual({ grade: "no-photo", challengeId: null });
    expect(events).toEqual([]);
    const file = await store.read();
    expect(file.weighings).toHaveLength(1);
    expect(file.weighings[0]?.grade).toBe("no-photo");
    expect(file.weighings[0]?.snapshotId).toBeNull();
    expect(file.challenges).toEqual([]);
  });

  it("green and yellow end the matter — no challenge, no alarm", async () => {
    for (const grade of ["green", "yellow"] as const) {
      const { deps, events, store } = await makeDeps(grade);
      const result = await runOwnerWeighingWith(deps, { snapshotId: PHOTO_ID });
      expect(result).toEqual({ grade, challengeId: null });
      expect(events).toEqual([]);
      const file = await store.read();
      expect(file.weighings[0]?.grade).toBe(grade);
      expect(file.challenges).toEqual([]);
    }
  });

  it("a first picture (ungraded, seeding his references) raises nothing", async () => {
    const { deps, events } = await makeDeps("ungraded");
    const result = await runOwnerWeighingWith(deps, { snapshotId: PHOTO_ID });
    expect(result.challengeId).toBeNull();
    expect(events).toEqual([]);
  });

  it("red raises the alarm in the Ledger and the flagged challenge", async () => {
    const { deps, events, store } = await makeDeps("red");
    const result = await runOwnerWeighingWith(deps, { snapshotId: PHOTO_ID });
    expect(result.grade).toBe("red");
    expect(result.challengeId).toBe("challenge-test-1");
    expect(events).toHaveLength(1);
    expect(events[0]?.summary).toContain("OWNER BREACH ALARM");
    const file = await store.read();
    expect(file.weighings[0]?.challengeId).toBe("challenge-test-1");
    expect(file.challenges).toHaveLength(1);
    expect(file.challenges[0]?.status).toBe("pending");
    expect(standingChallenge(file)?.id).toBe("challenge-test-1");
  });

  it("a snapshot that cannot be read back is stated unavailable, never graded", async () => {
    const { deps, events } = await makeDeps("red");
    const result = await runOwnerWeighingWith(deps, {
      snapshotId: "attempt-20261209131000-99.jpg",
    });
    expect(result).toEqual({ grade: "unavailable", challengeId: null });
    expect(events).toEqual([]);
  });
});

describe("the answer", () => {
  it("the keys stand the session down, and the record says so", async () => {
    const { deps, events, store } = await makeDeps("red");
    const { challengeId } = await runOwnerWeighingWith(deps, { snapshotId: PHOTO_ID });
    const answered = await answerOwnerChallengeWith(deps, {
      challengeId: challengeId!,
      answer: "Shogun Assassin — Lone Wolf and Cub, same film. Heavenly Flagship.",
    });
    expect(answered).toEqual({ found: true, correct: true, status: "stood-down" });
    const file = await store.read();
    expect(file.challenges[0]?.status).toBe("stood-down");
    expect(file.challenges[0]?.answeredAt).not.toBeNull();
    expect(standingChallenge(file)).toBeNull();
    expect(events.at(-1)?.summary).toContain("stood down");
  });

  it("a wrong answer keeps the flag and the alarm — and the keys still open it after", async () => {
    const { deps, events, store } = await makeDeps("red");
    const { challengeId } = await runOwnerWeighingWith(deps, { snapshotId: PHOTO_ID });
    const wrong = await answerOwnerChallengeWith(deps, {
      challengeId: challengeId!,
      answer: "I do not know what you mean",
    });
    expect(wrong).toEqual({ found: true, correct: false, status: "flagged" });
    let file = await store.read();
    expect(file.challenges[0]?.status).toBe("flagged");
    expect(file.challenges[0]?.attempts).toBe(1);
    expect(standingChallenge(file)?.id).toBe(challengeId);
    expect(events.at(-1)?.summary).toContain("alarm stands");

    const right = await answerOwnerChallengeWith(deps, {
      challengeId: challengeId!,
      answer: "Lone Wolf and Cub. Heavenly Flagship.",
    });
    expect(right.correct).toBe(true);
    file = await store.read();
    expect(file.challenges[0]?.status).toBe("stood-down");
    expect(file.challenges[0]?.attempts).toBe(2);
  });

  it("an unknown challenge is answered plainly: not found", async () => {
    const { deps } = await makeDeps("red");
    const answered = await answerOwnerChallengeWith(deps, {
      challengeId: "challenge-nope",
      answer: "Lone Wolf and Cub. Heavenly Flagship.",
    });
    expect(answered).toEqual({ found: false, correct: false, status: null });
  });

  it("the store file on disk holds standing and verdicts — and never an answer", async () => {
    const { deps, directory } = await makeDeps("red");
    const { challengeId } = await runOwnerWeighingWith(deps, { snapshotId: PHOTO_ID });
    await answerOwnerChallengeWith(deps, {
      challengeId: challengeId!,
      answer: "Lone Wolf and Cub. Heavenly Flagship.",
    });
    const raw = await readFile(join(directory, "owner-challenge.json"), "utf8");
    expect(raw.toLowerCase()).not.toContain("lone wolf");
    expect(raw.toLowerCase()).not.toContain("heavenly flagship");
    const parsed = sanitizeOwnerChallengeFile(JSON.parse(raw) as OwnerChallengeFile);
    expect(parsed.challenges[0]?.status).toBe("stood-down");
  });
});
