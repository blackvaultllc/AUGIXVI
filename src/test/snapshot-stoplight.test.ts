/**
 * THE STOPLIGHT (owner order 2026-12-07): snapshot
 * cross-reference grading with NO biometrics — a vision
 * model's judgment in words (llava, the house's existing
 * vision path), graded GREEN / YELLOW / RED, recorded in
 * the security log, and never — ever — blocking a sign-in.
 * These tests pin the pure law: the strict answer read, the
 * reference-set admission (green only; red never; a
 * non-matching picture never displaces the references), the
 * first-snapshot seeding, the honest ungraded fallback, and
 * the door record's account discipline (non-owner flows
 * only; the owner override untouched).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  applyStoplightOutcome,
  emptyStoplightFile,
  isStoplightAccount,
  parseStoplightAnswer,
  sanitizeStoplightFile,
  stoplightPrompt,
  FIRST_SNAPSHOT_REASON,
  STOPLIGHT_REFERENCE_CAP,
  UNGRADED_VISION_REASON,
  type StoplightFile,
} from "../avatar/snapshotStoplight";
import { parseGateAttempts, serializeGateAttempt, type GateAttemptRecord } from "../avatar/loginGate";

const ACCOUNT = "violetmhernandez@gmail.com";

function seed(at = 1000): StoplightFile {
  return applyStoplightOutcome({
    file: emptyStoplightFile(),
    account: ACCOUNT,
    at,
    snapshotId: "attempt-1.jpg",
    outcome: null,
  }).file;
}

describe("the stoplight — the answer read", () => {
  it("reads the three lights strictly, with the reason in words", () => {
    expect(parseStoplightAnswer("GREEN — same face shape, same hair.")).toEqual({
      grade: "green",
      reason: "same face shape, same hair.",
    });
    expect(parseStoplightAnswer("yellow: the picture is blurry")?.grade).toBe("yellow");
    expect(parseStoplightAnswer("RED — a different person entirely")?.grade).toBe("red");
  });

  it("anything else is no judgment at all — never a dressed-up guess", () => {
    expect(parseStoplightAnswer(null)).toBeNull();
    expect(parseStoplightAnswer("")).toBeNull();
    expect(parseStoplightAnswer("I think it might be the same person")).toBeNull();
    expect(parseStoplightAnswer("The person appears similar overall")).toBeNull();
  });

  it("the prompt asks for a logical look in words — the light first, no biometrics", () => {
    const prompt = stoplightPrompt(2);
    expect(prompt).toContain("GREEN, YELLOW, or RED");
    expect(prompt).toContain("looks like the same person");
    expect(prompt.toLowerCase()).not.toContain("embedding");
    expect(prompt.toLowerCase()).not.toContain("template");
  });
});

describe("the stoplight — the reference-set law", () => {
  it("the first snapshot seeds the set and takes no grade", () => {
    const { file, entry } = applyStoplightOutcome({
      file: emptyStoplightFile(),
      account: ACCOUNT,
      at: 1000,
      snapshotId: "attempt-1.jpg",
      outcome: { grade: "green", reason: "ignored — no set yet" },
    });
    expect(entry.grade).toBe("ungraded");
    expect(entry.reason).toBe(FIRST_SNAPSHOT_REASON);
    expect(entry.referenceIds).toEqual([]);
    expect(file.accounts[0]?.references).toEqual([{ snapshotId: "attempt-1.jpg", at: 1000 }]);
  });

  it("GREEN joins the references; the log entry names the pairing", () => {
    const { file, entry } = applyStoplightOutcome({
      file: seed(),
      account: ACCOUNT,
      at: 2000,
      snapshotId: "attempt-2.jpg",
      outcome: { grade: "green", reason: "same person" },
    });
    expect(entry.grade).toBe("green");
    expect(entry.referenceIds).toEqual(["attempt-1.jpg"]);
    expect(entry.snapshotId).toBe("attempt-2.jpg");
    expect(file.accounts[0]?.references.map((r) => r.snapshotId)).toEqual([
      "attempt-1.jpg",
      "attempt-2.jpg",
    ]);
  });

  it("YELLOW is logged only — the set does not move", () => {
    const { file, entry } = applyStoplightOutcome({
      file: seed(),
      account: ACCOUNT,
      at: 2000,
      snapshotId: "attempt-2.jpg",
      outcome: { grade: "yellow", reason: "blurry" },
    });
    expect(entry.grade).toBe("yellow");
    expect(file.accounts[0]?.references.map((r) => r.snapshotId)).toEqual(["attempt-1.jpg"]);
  });

  it("RED is logged only and NEVER becomes a reference — a non-matching picture displaces nothing", () => {
    const { file, entry } = applyStoplightOutcome({
      file: seed(),
      account: ACCOUNT,
      at: 2000,
      snapshotId: "attempt-2.jpg",
      outcome: { grade: "red", reason: "a different person" },
    });
    expect(entry.grade).toBe("red");
    expect(file.accounts[0]?.references.map((r) => r.snapshotId)).toEqual(["attempt-1.jpg"]);
    // And the NEXT picture still grades against the true reference.
    const next = applyStoplightOutcome({
      file,
      account: ACCOUNT,
      at: 3000,
      snapshotId: "attempt-3.jpg",
      outcome: { grade: "green", reason: "same person" },
    });
    expect(next.entry.referenceIds).toEqual(["attempt-1.jpg"]);
  });

  it("the set is capped — the newest greens are kept", () => {
    let file = seed(0);
    for (let i = 1; i <= STOPLIGHT_REFERENCE_CAP + 2; i++) {
      file = applyStoplightOutcome({
        file,
        account: ACCOUNT,
        at: i * 1000,
        snapshotId: `attempt-${i + 1}.jpg`,
        outcome: { grade: "green", reason: "same person" },
      }).file;
    }
    const refs = file.accounts[0]?.references ?? [];
    expect(refs.length).toBe(STOPLIGHT_REFERENCE_CAP);
    expect(refs[refs.length - 1]?.snapshotId).toBe(`attempt-${STOPLIGHT_REFERENCE_CAP + 3}.jpg`);
  });

  it("vision unavailable: the entry is UNGRADED with the honest reason, and the set does not move", () => {
    const { file, entry } = applyStoplightOutcome({
      file: seed(),
      account: ACCOUNT,
      at: 2000,
      snapshotId: "attempt-2.jpg",
      outcome: null,
    });
    expect(entry.grade).toBe("ungraded");
    expect(entry.reason).toBe(UNGRADED_VISION_REASON);
    expect(file.accounts[0]?.references.map((r) => r.snapshotId)).toEqual(["attempt-1.jpg"]);
  });

  it("accounts are separate houses — one account's pictures never grade another's", () => {
    const { file } = applyStoplightOutcome({
      file: seed(),
      account: "brittnyr@gmail.com",
      at: 2000,
      snapshotId: "attempt-9.jpg",
      outcome: null,
    });
    expect(file.accounts).toHaveLength(2);
    expect(file.accounts.find((a) => a.account === ACCOUNT)?.references).toHaveLength(1);
    expect(file.accounts.find((a) => a.account === "brittnyr@gmail.com")?.references).toEqual([
      { snapshotId: "attempt-9.jpg", at: 2000 },
    ]);
  });

  it("the stored file survives its sanitizer in shape; a false grade does not", () => {
    const file = seed();
    expect(sanitizeStoplightFile(file)).toEqual(file);
    const forged = sanitizeStoplightFile({
      accounts: [],
      log: [{ account: ACCOUNT, at: 1, grade: "purple", reason: "x", snapshotId: "a.jpg", referenceIds: [] }],
    });
    expect(forged.log).toEqual([]);
    expect(sanitizeStoplightFile(null)).toEqual({ accounts: [], log: [] });
  });
});

describe("the stoplight — the door discipline", () => {
  it("an account claim survives only in email shape", () => {
    expect(isStoplightAccount("violetmhernandez@gmail.com")).toBe(true);
    expect(isStoplightAccount("not-an-email")).toBe(false);
    expect(isStoplightAccount("a b@c.d")).toBe(false);
    expect(isStoplightAccount(42)).toBe(false);
    expect(isStoplightAccount(null)).toBe(false);
  });

  it("the gate record carries the account for a non-owner flow — and old records parse with none", () => {
    const record: GateAttemptRecord = {
      ts: "2026-12-07T12:00:00.000Z",
      door: "operator",
      result: "credentials-fallback",
      namedAs: null,
      note: "Credentials carried the entry.",
      photoFile: "attempt-20261207120000-1.jpg",
      account: ACCOUNT,
    };
    const roundTripped = parseGateAttempts(serializeGateAttempt(record));
    expect(roundTripped[0]?.account).toBe(ACCOUNT);
    const legacy = parseGateAttempts(
      JSON.stringify({
        ts: record.ts,
        door: "operator",
        result: "owner-entry",
        namedAs: null,
        note: "Owner entry.",
        photoFile: null,
      }) + "\n",
    );
    expect(legacy[0]?.account).toBeNull();
    expect(legacy[0]?.result).toBe("owner-entry");
  });

  it("the wiring pins: grading is queued off the recorded attempt, and the owner seat sends no account", () => {
    const server = readFileSync(resolve(process.cwd(), "src/avatar/loginGate.server.ts"), "utf8");
    expect(server).toContain("void gradeSnapshotForAccount({");
    expect(server).toContain('stored.result === "credentials-fallback"');
    const gate = readFileSync(resolve(process.cwd(), "src/avatar/OperatorGate.tsx"), "utf8");
    expect(gate).toContain("doorMatchRef.current?.seat !== OWNER_SEAT");
    const runtime = readFileSync(
      resolve(process.cwd(), "src/avatar/snapshotStoplightRuntime.server.ts"),
      "utf8",
    );
    expect(runtime).toContain("askVisionText");
    // The grade never gates: the runtime exports no verdict
    // the door could wait on, and the module says so.
    expect(runtime).toContain("the light informs the human, it never");
  });
});
