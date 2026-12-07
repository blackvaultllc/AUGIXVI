/**
 * THE STOPLIGHT — snapshot cross-reference grading (owner
 * order 2026-12-07). His words in substance: NO biometrics —
 * no face templates, no biometric processing. A LOGICAL
 * LOOK: when a sign-in snapshot is submitted, Augie compares
 * the new picture against that account's past pictures and
 * grades it like a stoplight —
 *
 *   GREEN  — the pictures look like the same person.
 *   YELLOW — maybe: blurry or unclear.
 *   RED    — it definitely does not look like any past
 *            picture on that account.
 *
 * The comparison is the house's existing vision path (the
 * local llava:7b, through askVisionText on the camera-
 * presence road): a vision model's judgment IN WORDS over
 * the pictures themselves. No embeddings are computed, no
 * template is stored, no biometric library exists in this
 * house — the only things kept are the pictures (already
 * kept by the gate), the grade, and the reason in words.
 *
 * THE LAW around the light:
 *   · The grade NEVER blocks a sign-in and never locks
 *     anything. The snapshot is a capture-and-review step,
 *     not a judgment gate (the standing law of the door,
 *     2026-12-06). The light informs the human — it stands
 *     in the security log for the security officer (Britt
 *     Britt, Head of Security) to review and flag accounts
 *     by her own judgment.
 *   · The OWNER OVERRIDE stands exactly as it is: the
 *     owner's own door carries no account into this module
 *     at all, and nothing about his entry ever waits on a
 *     grade. Only non-operator accounts are graded.
 *   · THE REFERENCE SET learns the way he described: a
 *     GREEN picture joins the account's references (the set
 *     is capped, newest greens kept); YELLOW is logged
 *     only; RED is logged only and NEVER becomes a
 *     reference — a picture that does not match never
 *     displaces the ones that do. The FIRST snapshot on an
 *     account becomes its initial reference (no grade is
 *     possible against an empty set).
 *   · When the vision path cannot answer, the snapshot
 *     still stands saved as always, and the log records
 *     grade UNGRADED (vision unavailable) — a grade is
 *     never faked.
 *
 * Every grading writes one security-log entry: the account,
 * the time, the grade, the reason, and the picture pairing
 * (the new snapshot's id and the reference ids it was
 * compared against).
 *
 * Plain TS, no I/O — the store and the runtime do the work.
 */

export type StoplightGrade = "green" | "yellow" | "red" | "ungraded";

export interface StoplightLogEntry {
  account: string;
  /** Epoch milliseconds. */
  at: number;
  grade: StoplightGrade;
  /** The vision model's reason in words, or the plain
   *  reason no grade was possible. */
  reason: string;
  /** The new snapshot's id (its gate photo file name). */
  snapshotId: string;
  /** The reference snapshot ids it was compared against
   *  (empty for a first snapshot). */
  referenceIds: string[];
}

export interface StoplightReference {
  snapshotId: string;
  at: number;
}

export interface StoplightAccountRecord {
  account: string;
  references: StoplightReference[];
}

export interface StoplightFile {
  accounts: StoplightAccountRecord[];
  log: StoplightLogEntry[];
}

/** The reference set stays small: the newest greens, this many. */
export const STOPLIGHT_REFERENCE_CAP = 5;

/** The grading log is a review record, not an archive. */
export const STOPLIGHT_LOG_MAX = 300;

export const UNGRADED_VISION_REASON = "Ungraded — the vision path was unavailable.";
export const FIRST_SNAPSHOT_REASON =
  "First snapshot on this account — it stands as the first reference; no grade is possible.";

export function emptyStoplightFile(): StoplightFile {
  return { accounts: [], log: [] };
}

/** The account key: the email as typed at the door, folded
 *  to one shape so one person is never two accounts here. */
export function stoplightAccountKey(email: string): string {
  return email.trim().toLowerCase();
}

/** A door account claim survives only in a sane shape. */
export function isStoplightAccount(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.trim().length >= 3 &&
    value.trim().length <= 120 &&
    value.includes("@") &&
    !/\s/.test(value.trim())
  );
}

/**
 * The question put to the vision model — a logical look, in
 * words, with the stoplight named so the answer can be read
 * strictly. The NEW picture is the first image; the rest are
 * the account's reference pictures.
 */
export function stoplightPrompt(referenceCount: number): string {
  return [
    `You are given ${referenceCount + 1} pictures. The FIRST picture is new.`,
    `The other ${referenceCount} picture${referenceCount === 1 ? " is" : "s are"} past pictures of the person who owns this account.`,
    "Judge by looking, in plain words, whether the person in the first picture looks like the same person as in the past pictures.",
    "Answer with exactly one word first — GREEN, YELLOW, or RED — then a short reason on the same line.",
    "GREEN means the pictures look like the same person. YELLOW means it is blurry or unclear and you cannot be sure. RED means the first picture definitely does not look like any of the past pictures.",
    "Example: GREEN — same face shape, same hair, same glasses.",
  ].join(" ");
}

const GRADE_WORDS: Record<string, StoplightGrade> = {
  green: "green",
  yellow: "yellow",
  red: "red",
};

/**
 * Read the vision model's answer strictly: the first word
 * must be one of the three lights; the rest of its first
 * line is the reason. Anything else is no judgment at all —
 * null, and the caller records UNGRADED rather than dress a
 * guess up as a grade.
 */
export function parseStoplightAnswer(
  text: string | null,
): { grade: Exclude<StoplightGrade, "ungraded">; reason: string } | null {
  if (!text) return null;
  const firstLine = text.trim().split("\n")[0]?.trim() ?? "";
  const match = /^([A-Za-z]+)\b[\s—–:,.\\-]*(.*)$/.exec(firstLine);
  if (!match) return null;
  const grade = GRADE_WORDS[(match[1] ?? "").toLowerCase()];
  if (!grade || grade === "ungraded") return null;
  const reason = (match[2] ?? "").trim().slice(0, 240);
  return {
    grade,
    reason: reason || "The vision model gave the light with no reason in words.",
  };
}

/**
 * THE REFERENCE-SET LAW, applied to one graded (or
 * ungradable) snapshot. Pure: the caller persists what this
 * returns and logs the entry it is handed.
 *
 *   · No references yet → the snapshot SEEDS the set; the
 *     entry is UNGRADED with the first-snapshot reason.
 *   · GREEN → the snapshot joins the set (newest kept, the
 *     cap trims the oldest greens out).
 *   · YELLOW / RED → logged only; the set does not move.
 *   · UNGRADED (vision unavailable) → logged only; the set
 *     does not move — an unseen picture is not a reference.
 */
export function applyStoplightOutcome(input: {
  file: StoplightFile;
  account: string;
  at: number;
  snapshotId: string;
  outcome: { grade: Exclude<StoplightGrade, "ungraded">; reason: string } | null;
}): { file: StoplightFile; entry: StoplightLogEntry } {
  const account = stoplightAccountKey(input.account);
  const accounts = input.file.accounts.map((a) => ({
    ...a,
    references: [...a.references],
  }));
  let record = accounts.find((a) => a.account === account);
  if (!record) {
    record = { account, references: [] };
    accounts.push(record);
  }
  const referenceIds = record.references.map((r) => r.snapshotId);
  let entry: StoplightLogEntry;
  if (record.references.length === 0) {
    record.references = [{ snapshotId: input.snapshotId, at: input.at }];
    entry = {
      account,
      at: input.at,
      grade: "ungraded",
      reason: FIRST_SNAPSHOT_REASON,
      snapshotId: input.snapshotId,
      referenceIds: [],
    };
  } else if (input.outcome === null) {
    entry = {
      account,
      at: input.at,
      grade: "ungraded",
      reason: UNGRADED_VISION_REASON,
      snapshotId: input.snapshotId,
      referenceIds,
    };
  } else {
    entry = {
      account,
      at: input.at,
      grade: input.outcome.grade,
      reason: input.outcome.reason.slice(0, 240),
      snapshotId: input.snapshotId,
      referenceIds,
    };
    if (input.outcome.grade === "green") {
      record.references = [
        ...record.references,
        { snapshotId: input.snapshotId, at: input.at },
      ]
        .sort((a, b) => a.at - b.at)
        .slice(-STOPLIGHT_REFERENCE_CAP);
    }
  }
  const log = [entry, ...input.file.log].slice(0, STOPLIGHT_LOG_MAX);
  return { file: { accounts, log }, entry };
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

function cleanTime(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null;
}

const GRADES: StoplightGrade[] = ["green", "yellow", "red", "ungraded"];

export function sanitizeStoplightEntry(v: unknown): StoplightLogEntry | null {
  if (!isRecord(v)) return null;
  const account = cleanString(v["account"], 120);
  const reason = cleanString(v["reason"], 240);
  const snapshotId = cleanString(v["snapshotId"], 96);
  const at = cleanTime(v["at"]);
  const grade = v["grade"];
  if (!account || !reason || !snapshotId || at === null) return null;
  if (typeof grade !== "string" || !(GRADES as string[]).includes(grade)) return null;
  const referenceIds = Array.isArray(v["referenceIds"])
    ? v["referenceIds"]
        .map((id) => cleanString(id, 96))
        .filter((id): id is string => Boolean(id))
        .slice(0, STOPLIGHT_REFERENCE_CAP)
    : [];
  return { account, at, grade: grade as StoplightGrade, reason, snapshotId, referenceIds };
}

export function sanitizeStoplightFile(v: unknown): StoplightFile {
  if (!isRecord(v)) return emptyStoplightFile();
  const accounts: StoplightAccountRecord[] = [];
  if (Array.isArray(v["accounts"])) {
    for (const raw of v["accounts"]) {
      if (!isRecord(raw)) continue;
      const account = cleanString(raw["account"], 120);
      if (!account) continue;
      const references: StoplightReference[] = [];
      if (Array.isArray(raw["references"])) {
        for (const ref of raw["references"]) {
          if (!isRecord(ref)) continue;
          const snapshotId = cleanString(ref["snapshotId"], 96);
          const at = cleanTime(ref["at"]);
          if (snapshotId && at !== null) references.push({ snapshotId, at });
        }
      }
      accounts.push({
        account,
        references: references.sort((a, b) => a.at - b.at).slice(-STOPLIGHT_REFERENCE_CAP),
      });
    }
  }
  const log = Array.isArray(v["log"])
    ? v["log"]
        .map(sanitizeStoplightEntry)
        .filter((e): e is StoplightLogEntry => e !== null)
        .slice(0, STOPLIGHT_LOG_MAX)
    : [];
  return { accounts, log };
}
