/**
 * THE LOGIN GATE — pure core (no I/O, unit-testable).
 *
 * SUPERSEDED AT THE OPERATOR DOOR (owner order 2026-12-06
 * ~15:20 CST): the gate check described below no longer stands
 * in front of the operator's sign-in — email and password are
 * the door, the gate snapshot (GateSnapshot.tsx) saves its one
 * picture into this log without any judgment, and the
 * authenticator is optional. This module still serves
 * Khadija's door and the attempt-record format the security
 * log is written in.
 *
 * The gate check of 2026-11-26 (the microphone-and-camera
 * judgment once posted at this door) was removed from the
 * operator door by the final spec of 2026-12-06: the snapshot
 * records, the authenticator is optional, and no judgment
 * stands at the door. By the owner's further order of
 * 2026-12-14 ~17:11 CST, no god holds any post in this
 * gate's security arrangement at all.
 *
 * The verdict discipline is the house discipline (the same one the
 * camera hearing uses): match / no-match / no-verdict, and NEVER a
 * confidence number anywhere in a record or on a screen.
 *
 * The voice layer is an ADDED lock on top of his credentials, never
 * a replacement (Fire Cell law: his regular credentials are the
 * underlying key, and the house unlocks when he enters them):
 *   · voice match + the words heard  → the gate names him: "Zero."
 *   · voice NO-match (the print says, plainly, not his voice)
 *     → that attempt is refused and recorded, photo and all.
 *   · NO verdict (not enrolled, the speech service unreachable, the
 *     words not heard through noise) → credentials carry the entry,
 *     and the attempt record carries the note. He is never locked
 *     out of his own house by a check that could not judge.
 *
 * This module holds the phrase matching, the outcome rule, and the
 * attempt-record format. The node-only store lives in
 * loginGateStore.server.ts; the endpoints in loginGate.server.ts.
 */

/** The words the Captain speaks at his gate — from his creed. */
export const GATE_PHRASE = "cast in the name of God, ye not guilty";

/** The name the gate speaks when his voice opens it. */
export const CAPTAIN_GATE_NAME = "Zero";

/** The name Khadija's door speaks when it knows her. */
export const LEARNER_GATE_NAME = "One";

/** The spoken word Khadija's door listens for: her own name. */
export const LEARNER_GATE_WORD = "Khadija";

/** Speech → comparable words: lowercase, punctuation gone, single spaces. */
export function normalizeSpeech(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** The creed phrase as comparable words. */
export const GATE_PHRASE_WORDS = normalizeSpeech(GATE_PHRASE);

/** True when the transcript carries the Captain's gate words. */
export function gatePhraseHeard(transcript: string): boolean {
  const heard = normalizeSpeech(transcript);
  if (!heard) return false;
  return ` ${heard} `.includes(` ${GATE_PHRASE_WORDS} `);
}

/** True when the transcript carries Khadija's gate word (her name). */
export function learnerWordHeard(transcript: string): boolean {
  const heard = normalizeSpeech(transcript);
  if (!heard) return false;
  return ` ${heard} `.includes(` ${normalizeSpeech(LEARNER_GATE_WORD)} `);
}

export type GateVoiceOutcome = "match" | "no-match" | "no-verdict";

export interface GateVoiceInputs {
  /** The speech services answered at all (transcription + verify). */
  servicesAnswered: boolean;
  /** A voiceprint is enrolled on this machine. */
  enrolled: boolean;
  /** The voiceprint verdict: true = his voice, false = not his, null = no answer. */
  voiceMatch: boolean | null;
  /** The gate words were heard in the transcript. */
  phraseHeard: boolean;
}

/**
 * The outcome rule. Only a positive voiceprint NO-match can refuse
 * an attempt; everything the check could not establish is a
 * no-verdict and falls back to credentials (with a logged note).
 * His voice matching while the words go unheard is a no-verdict,
 * not a refusal — a noisy room must not bar the Captain.
 */
export function gateVoiceOutcome(inputs: GateVoiceInputs): GateVoiceOutcome {
  if (!inputs.servicesAnswered || !inputs.enrolled || inputs.voiceMatch === null) {
    return "no-verdict";
  }
  if (inputs.voiceMatch === false) return "no-match";
  return inputs.phraseHeard ? "match" : "no-verdict";
}

/** Which door an attempt came through. */
export type GateDoor = "operator" | "learner";

/**
 * How an attempt ended, in plain words:
 *   voice-match          his voice + his words opened the gate check
 *   credentials-fallback credentials carried the entry (the gate
 *                        snapshot, when the camera gave one, rides
 *                        the record into the security log)
 *   owner-entry          the owner came through his own door under
 *                        the owner override (owner order 2026-12-06
 *                        ~16:05 CST): the snapshot step is waived
 *                        for his own operator account, so his
 *                        credentials carried the entry with no
 *                        snapshot submitted — written in the log
 *                        as an owner entry, like every entry, so
 *                        nothing gets in without his knowledge
 *   voice-no-match       the voiceprint said plainly: not his voice — refused
 *   sign-in-failed       the credentials (or the registry) refused
 *   permission-denied    mic/camera permission was refused — no entry
 *   no-camera            this device has no camera — stated plainly, no entry
 *   learner-entry        Khadija came through her own door
 *   bond-words-refused   HISTORICAL (2026-12-14): the gate
 *                        word was given wrong at the sign-in
 *                        card, where a word step stood until
 *                        the owner's order of 2026-12-14
 *                        ~17:11 CST retired it — the
 *                        creator's name is typed at the door
 *                        itself now, and no second word
 *                        stands on the card. Records written
 *                        while the step stood keep this
 *                        result; no new one is written.
 */
export type GateAttemptResult =
  | "voice-match"
  | "credentials-fallback"
  | "owner-entry"
  | "voice-no-match"
  | "sign-in-failed"
  | "permission-denied"
  | "no-camera"
  | "learner-entry"
  | "bond-words-refused";

export const GATE_ATTEMPT_RESULTS: readonly GateAttemptResult[] = [
  "voice-match",
  "credentials-fallback",
  "owner-entry",
  "voice-no-match",
  "sign-in-failed",
  "permission-denied",
  "no-camera",
  "learner-entry",
  "bond-words-refused",
];

/**
 * One recorded attempt at the gate — his doorbell record. The photo
 * is ONE still frame from the granted camera stream, stored beside
 * this record in the core (photoFile names it; null when no camera
 * was granted). No voice score is ever recorded — verdicts only.
 */
export interface GateAttemptRecord {
  /** ISO-8601 timestamp of the attempt. */
  ts: string;
  door: GateDoor;
  result: GateAttemptResult;
  /** The name the gate spoke for this attempt, when it spoke one. */
  namedAs: string | null;
  /** Plain-words note (e.g. why a fallback carried the entry). */
  note: string;
  /** Core-side photo file name, or null when no snapshot exists. */
  photoFile: string | null;
  /**
   * The account this attempt belongs to — the email as typed
   * at the door — or null. Carried only for non-owner flows:
   * the STOPLIGHT (owner order 2026-12-07, snapshotStoplight.ts)
   * grades a non-operator account's snapshot against that
   * account's own reference pictures, and it needs to know
   * whose they are. The owner's own door never carries one —
   * his override stands exactly as it is, and nothing about
   * his entry waits on any grading. Records written before
   * the field existed parse with null.
   */
  account: string | null;
}

/**
 * The ones flagged for his review: a refused or failed attempt at
 * the OPERATOR gate. Khadija's own entries through her door are
 * never flagged — she is One, and her door is hers.
 */
export function gateAttemptFlagged(record: GateAttemptRecord): boolean {
  if (record.door !== "operator") return false;
  return (
    record.result === "voice-no-match" ||
    record.result === "sign-in-failed" ||
    record.result === "permission-denied" ||
    record.result === "no-camera" ||
    record.result === "bond-words-refused"
  );
}

/** Plain words for a result, as the gate log speaks them. */
export function gateAttemptResultWords(result: GateAttemptResult): string {
  switch (result) {
    case "voice-match":
      return "His voice and his words opened the gate";
    case "credentials-fallback":
      return "Credentials carried the entry";
    case "owner-entry":
      return "The owner came through his own door — snapshot waived, entry recorded";
    case "voice-no-match":
      return "The voice was not the Captain's — refused";
    case "sign-in-failed":
      return "Sign-in refused";
    case "permission-denied":
      return "Camera/microphone permission refused — no entry";
    case "no-camera":
      return "This device has no camera — no entry";
    case "learner-entry":
      return "Khadija came through her door";
    case "bond-words-refused":
      return "The gate word was given wrong at the card — no entry (the word step stood until 2026-12-14)";
  }
}

/** One attempt as one JSON line (the on-disk format, newline included). */
export function serializeGateAttempt(record: GateAttemptRecord): string {
  return `${JSON.stringify(record)}\n`;
}

function isGateAttemptRecord(value: unknown): value is GateAttemptRecord {
  if (typeof value !== "object" || value === null) return false;
  const r = value as Record<string, unknown>;
  return (
    typeof r["ts"] === "string" &&
    (r["door"] === "operator" || r["door"] === "learner") &&
    typeof r["result"] === "string" &&
    (GATE_ATTEMPT_RESULTS as readonly string[]).includes(r["result"]) &&
    (typeof r["namedAs"] === "string" || r["namedAs"] === null) &&
    typeof r["note"] === "string" &&
    (typeof r["photoFile"] === "string" || r["photoFile"] === null) &&
    (typeof r["account"] === "string" || r["account"] === null || r["account"] === undefined)
  );
}

/**
 * Parse the attempts file (JSONL) into records, oldest first as
 * stored. Malformed lines are skipped — a torn final write must
 * never take the whole log down with it.
 */
export function parseGateAttempts(text: string): GateAttemptRecord[] {
  const records: GateAttemptRecord[] = [];
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (isGateAttemptRecord(parsed)) {
        // Records written before the account field existed
        // stand with null — the stoplight simply never
        // grades them, like every owner-door record.
        records.push({
          ...parsed,
          account: typeof parsed.account === "string" ? parsed.account : null,
        });
      }
    } catch {
      // Skip the malformed line.
    }
  }
  return records;
}

/** The attempts log is capped at 1 MiB; past that it rotates once. */
export const GATE_ATTEMPT_LOG_MAX_BYTES = 1_048_576;

/** Photo file names are core-made only: attempt-<stamp>-<n>.jpg */
export const GATE_PHOTO_NAME_PATTERN = /^attempt-[0-9]{14}-[0-9]+\.jpg$/;

export function isGatePhotoName(name: string): boolean {
  return GATE_PHOTO_NAME_PATTERN.test(name);
}
