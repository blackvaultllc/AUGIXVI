/**
 * DECK VISUALS — the shaping law for the deck's visual layer
 * (owner order 2026-12-14 14:36 CST: "Make it look more
 * interactive. More visual visualizations.").
 *
 * Plain TS, no fs, no framework — the same discipline as
 * commandDeck.ts, so every shape here is unit-testable. The
 * law above all is the deck's own: REAL DATA ONLY. Every
 * function in this module shapes a record that already
 * stands — the defense record (commandDeck.ts), the gate
 * log and the snapshot grading log (read through their
 * operator-verified server roads), the brain order
 * (brainOrder.ts), and the study area's subjects
 * (studyArea.ts). Where a record does not answer, the shape
 * says so in plain words and carries no numbers at all; a
 * visual is shrunk to the data behind it, never padded.
 */
import { BRAIN_ORDER, type BrainName } from "./brainOrder";
import type { CoreStatus } from "./coreLink";
import type { DefenseRecordEntry } from "./commandDeck";
import type { GateLogView } from "./gateLog.server";
import type { StoplightView } from "./snapshotStoplight.server";
import type { StoplightGrade, StoplightLogEntry } from "./snapshotStoplight";
import type { StudyStanding, StudySubject } from "./studyArea";

/* ---------------- the defense drill ---------------- */

/**
 * THE DEFENSE DRILL — totals → batteries → entries (the
 * deck's drill law for this pass): the totals stand at the
 * top; each dated battery is a door; a battery picked, the
 * by-kind bars and the detail line speak for THAT battery
 * alone. No pick, they speak for the whole record — the
 * standing read the panel has always carried. Every number
 * is the entry's own field, read off DEFENSE_RECORD.
 */
export interface DefenseKindBar {
  label: "Blocked" | "Detected" | "Penetrated";
  value: number;
  /** Share of the scope's attempts, 0..1 — display scale only. */
  share: number;
}

export interface DefenseDrill {
  totals: { attempts: number; blocked: number; detected: number; penetrated: number };
  /** The battery the drill stands on, or null for the whole record. */
  picked: DefenseRecordEntry | null;
  kinds: DefenseKindBar[];
  /** The scope the kind bars speak for, in the panel's words. */
  kindsScope: string;
}

export function defenseTotalsOf(
  entries: readonly DefenseRecordEntry[],
): DefenseDrill["totals"] {
  return entries.reduce(
    (acc, e) => ({
      attempts: acc.attempts + e.attempts,
      blocked: acc.blocked + e.blocked,
      detected: acc.detected + e.detected,
      penetrated: acc.penetrated + e.penetrated,
    }),
    { attempts: 0, blocked: 0, detected: 0, penetrated: 0 },
  );
}

export function defenseDrill(
  entries: readonly DefenseRecordEntry[],
  picked: DefenseRecordEntry | null,
): DefenseDrill {
  const totals = defenseTotalsOf(entries);
  const scope = picked ?? totals;
  const kinds: DefenseKindBar[] = (
    [
      ["Blocked", scope.blocked],
      ["Detected", scope.detected],
      ["Penetrated", scope.penetrated],
    ] as const
  ).map(([label, value]) => ({
    label,
    value,
    share: scope.attempts > 0 ? value / scope.attempts : 0,
  }));
  return {
    totals,
    picked,
    kinds,
    kindsScope: picked
      ? `BY KIND — ${picked.date}, ${picked.label.toUpperCase()} ALONE`
      : "BY KIND, ACROSS THE RECORD",
  };
}

/* ---------------- the brain path ---------------- */

/**
 * THE BRAIN PATH — the order the brain answers in, drawn as
 * a path: BRAIN_ORDER from brainOrder.ts (groq → gemini →
 * openrouter → mistral → nvidia → ollama) with the labeled
 * stand-in after every wired leg. The deck holds no per-leg
 * answering feed — no finer reading reaches this surface —
 * so the states are the ones the deck truly holds: the
 * cloud legs stand or fall together on the stage's cloud
 * reading (aiOffline), the home core's leg reads the core
 * link itself, and the stand-in's word follows from both.
 * The panel says this on its face; nothing finer is drawn.
 */
export const BRAIN_PATH_LEGS: readonly BrainName[] = [...BRAIN_ORDER, "simulated"];

export const BRAIN_LEG_LABELS: Record<BrainName, string> = {
  groq: "GROQ",
  gemini: "GEMINI",
  openrouter: "OPENROUTER",
  mistral: "MISTRAL",
  nvidia: "NVIDIA",
  ollama: "OLLAMA — THE HOME CORE",
  simulated: "SIMULATED — THE STAND-IN",
};

/** What the record says of each leg, in brainOrder.ts's own ground. */
export const BRAIN_LEG_FACTS: Record<BrainName, string> = {
  groq: "First in the order — the first cloud key the pipe tries. Keys live server-only, never in this page.",
  gemini: "Second in the order — tried when the first leg does not answer.",
  openrouter: "Third in the order — tried when the legs above it do not answer.",
  mistral: "Fourth in the order — wired in on 2026-12-06, with NVIDIA after it.",
  nvidia: "Fifth in the order — wired in on 2026-12-06, the last of the cloud keys.",
  ollama:
    "Sixth, and the last of the wired legs — the home core on his own ground, keyless. When the internet drops, it keeps the seat working from what stands on this device.",
  simulated:
    "The stand-in after every wired leg. It speaks only when no wired leg answers, and it is labeled simulated wherever it speaks — never dressed as a wired brain.",
};

export type BrainLegTone = "live" | "standing" | "queued" | "down" | "last" | "standby";

export interface BrainLegState {
  leg: BrainName;
  label: string;
  word: string;
  tone: BrainLegTone;
}

export function brainLegState(
  leg: BrainName,
  input: { coreStatus: CoreStatus; cloudDown: boolean },
): BrainLegState {
  const label = BRAIN_LEG_LABELS[leg];
  if (leg === "ollama") {
    if (input.coreStatus === "connected") return { leg, label, word: "LIVE", tone: "live" };
    if (input.coreStatus === "queued") return { leg, label, word: "QUEUED", tone: "queued" };
    return { leg, label, word: "NOT LINKED", tone: "down" };
  }
  if (leg === "simulated") {
    return input.cloudDown && input.coreStatus !== "connected"
      ? { leg, label, word: "THE LAST STAND", tone: "last" }
      : { leg, label, word: "STANDING BY", tone: "standby" };
  }
  return input.cloudDown
    ? { leg, label, word: "DOWN", tone: "down" }
    : { leg, label, word: "STANDING", tone: "standing" };
}

export function brainPathStates(input: {
  coreStatus: CoreStatus;
  cloudDown: boolean;
}): BrainLegState[] {
  return BRAIN_PATH_LEGS.map((leg) => brainLegState(leg, input));
}

/* ---------------- the gate strip ---------------- */

/**
 * THE GATE STRIP — the gate's own activity as a visual
 * strip: the knocks (gateLog.server's operator-verified
 * read of the trap-path log) as cells in time order, and
 * the snapshot grades (snapshotStoplight.server's read) as
 * their counts with the latest of each standing beside
 * them. The shapes carry the record's own words: a knock's
 * line is its time, method, path, and source; a grade's
 * words are the grading law's own (snapshotStoplight.ts).
 */
export const GRADE_WORDS: Record<StoplightGrade, string> = {
  green: "GREEN — the pictures look like the same person",
  yellow: "YELLOW — blurry or unclear; the record cannot be sure",
  red: "RED — does not look like any past picture on the account",
  ungraded: "UNGRADED — no grade was possible",
};

export const GRADE_ORDER: readonly StoplightGrade[] = ["green", "yellow", "red", "ungraded"];

export interface GateStripCell {
  key: string;
  ts: string;
  method: string;
  path: string;
  ip: string;
  /** The knock's whole line, for the detail read. */
  detail: string;
}

export interface GradeSummary {
  /** False when the grading log does not answer on this copy. */
  available: boolean;
  counts: Record<StoplightGrade, number>;
  latest: Partial<Record<StoplightGrade, StoplightLogEntry>>;
}

export type GateStripShape =
  | { kind: "sealed"; grades: GradeSummary }
  | { kind: "unavailable"; grades: GradeSummary }
  | { kind: "empty"; grades: GradeSummary }
  | {
      kind: "ready";
      cells: GateStripCell[];
      /** The log's own total — every knock it holds, not only the cells drawn. */
      total: number;
      distinctIps: number;
      distinctPaths: number;
      grades: GradeSummary;
    };

const NO_GRADES: GradeSummary = {
  available: false,
  counts: { green: 0, yellow: 0, red: 0, ungraded: 0 },
  latest: {},
};

export function gradeSummaryOf(stoplight: StoplightView | null): GradeSummary {
  if (!stoplight || !stoplight.authorized || !stoplight.storageAvailable) return NO_GRADES;
  const counts: Record<StoplightGrade, number> = {
    green: 0,
    yellow: 0,
    red: 0,
    ungraded: 0,
  };
  const latest: Partial<Record<StoplightGrade, StoplightLogEntry>> = {};
  for (const entry of stoplight.entries) {
    counts[entry.grade] += 1;
    const standing = latest[entry.grade];
    if (!standing || entry.at > standing.at) latest[entry.grade] = entry;
  }
  return { available: true, counts, latest };
}

/** The strip draws the newest knocks, oldest at the left —
 *  a timeline, read the way time runs. */
export const GATE_STRIP_CELL_LIMIT = 24;

export function shapeGateStrip(
  view: GateLogView | null,
  stoplight: StoplightView | null,
  cellLimit: number = GATE_STRIP_CELL_LIMIT,
): GateStripShape {
  const grades = gradeSummaryOf(stoplight);
  if (!view || !view.authorized) return { kind: "sealed", grades };
  if (!view.available) return { kind: "unavailable", grades };
  if (view.entries.length === 0) return { kind: "empty", grades };
  const cells: GateStripCell[] = view.entries.slice(-cellLimit).map((knock, i) => ({
    key: `${knock.ts}-${knock.path}-${i}`,
    ts: knock.ts,
    method: knock.method,
    path: knock.path,
    ip: knock.ip,
    detail: `${knock.ts} — ${knock.method} ${knock.path} — from ${knock.ip}${
      knock.userAgent ? ` — ${knock.userAgent}` : ""
    }`,
  }));
  return {
    kind: "ready",
    cells,
    total: view.total,
    distinctIps: new Set(view.entries.map((k) => k.ip)).size,
    distinctPaths: new Set(view.entries.map((k) => k.path)).size,
    grades,
  };
}

/* ---------------- the study shelf ---------------- */

/**
 * THE STUDY SHELF — the study area's record as visual
 * blocks: every subject a block, its entries divided by
 * their standing (the study area's own label system, from
 * studyArea.ts) as segments of one bar, sized by the counts
 * themselves. The totals are studyCounts()'s — the same
 * numbers the Study Area window states on its face.
 */
export const STANDING_ORDER: readonly StudyStanding[] = [
  "proven",
  "theory",
  "held",
  "traditional",
  "reported",
  "not-settled",
];

export const STANDING_WORDS: Record<StudyStanding, string> = {
  proven: "PROVEN",
  theory: "THEORY",
  held: "HELD ON OUR RECORD",
  traditional: "TRADITIONAL KNOWLEDGE",
  reported: "REPORTED",
  "not-settled": "NOT SETTLED",
};

export interface ShelfSegment {
  standing: StudyStanding;
  count: number;
  /** Share of the subject's entries, 0..1 — display scale only. */
  share: number;
}

export interface ShelfSubject {
  id: string;
  title: string;
  ground: string;
  total: number;
  counts: Record<StudyStanding, number>;
  segments: ShelfSegment[];
}

export function shapeStudyShelf(subjects: readonly StudySubject[]): ShelfSubject[] {
  return subjects.map((subject) => {
    const counts: Record<StudyStanding, number> = {
      proven: 0,
      theory: 0,
      held: 0,
      traditional: 0,
      reported: 0,
      "not-settled": 0,
    };
    for (const entry of subject.entries) counts[entry.standing] += 1;
    const total = subject.entries.length;
    return {
      id: subject.id,
      title: subject.title,
      ground: subject.ground,
      total,
      counts,
      segments: STANDING_ORDER.filter((standing) => counts[standing] > 0).map((standing) => ({
        standing,
        count: counts[standing],
        share: total > 0 ? counts[standing] / total : 0,
      })),
    };
  });
}

/** A subject's counts in the shelf's words — only the
 *  standings that stand in it, each with its count. */
export function shelfCountsLine(subject: ShelfSubject): string {
  const parts = STANDING_ORDER.filter((standing) => subject.counts[standing] > 0).map(
    (standing) => `${subject.counts[standing]} ${STANDING_WORDS[standing].toLowerCase()}`,
  );
  return `${subject.total} ${subject.total === 1 ? "entry" : "entries"} — ${parts.join(" · ")}`;
}
