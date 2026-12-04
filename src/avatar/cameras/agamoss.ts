/**
 * AGAMOSS — WAKE, SPOTLIGHT, GESTURES, AND THE ALARM LAW.
 * The pure core of the Agamoss camera package (owner orders
 * 2026-11-26 ~18:07–18:25 CST).
 *
 * Agamoss is the presence in every device the Captain owns; at
 * a camera post he is spoken to by name. What lives here is
 * everything that must be TRUE before any of it touches a wire:
 *
 *   · THE WAKE — a camera session opens ONLY on a full wake
 *     phrase addressed to Agamoss ("Agamoss wake up", "yo
 *     Agamoss wake up", "Agamoss can you hear me", "Agamoss I
 *     need your help"). The bare name alone NEVER opens one —
 *     a name spoken in passing is not a summons. The phrase
 *     list is ONE editable list in the core config (the
 *     presence store); what stands here is its default.
 *   · THE VOICE GATE — commands and activation are accepted
 *     ONLY from the captain-matched voice (the voiceprint's
 *     verdict: "captain"). Another voice is a presence-log
 *     entry and nothing more — no activation, no movement, no
 *     spotlight. No verdict is no activation. (Plain speech
 *     with no verdict still routes onward as before — it is
 *     not a command, and this gate stands on commands.)
 *   · THE SPOTLIGHT IS THE LISTENING PROOF — the light state
 *     DERIVES from the listening state; it is not a separate
 *     toggle. Addressed and listening ⇒ the light should be
 *     on. Where a camera exposes no spotlight door, the light
 *     cannot be driven and the state says so, per camera —
 *     the absence is reported, never papered over.
 *   · THE HEAD CODE — YES is a nod up-down TWICE; NO is a
 *     shake left-right THREE TIMES; a two-digit number is
 *     sent by turning RIGHT and nodding the first digit, then
 *     turning LEFT and nodding the second (right 8, left 6 =
 *     86). A zero digit is one SLOW nod. Gesture answers come
 *     only from real checks (he was heard, a measured person
 *     reading, a live weather feed). A question no check can
 *     answer gets NO gesture — it rides the system's own
 *     channel, where Agamoss's full voice answers.
 *   · THE ALARM LAW — the alarm path fires ONLY at pure
 *     danger: a weapon confirmed by the watch's two looks, or
 *     heard words matching the threat pattern toward Khadija
 *     from a voice that is not the Captain's. Everything else
 *     concerning is recorded and logged — never alarmed. The
 *     escalation is a LOGGED CHAIN, not discretion: Agamoss
 *     flags → Anubis is notified (a SYSTEM inbox entry derived
 *     from the flag's own log line) → the flag stands recorded
 *     as escalated for deity review → action entries are
 *     stamped chain-approved ONLY when they are written after
 *     the chain has run (or after the Captain's own override).
 *     The Captain's direct word never enters this chain — his
 *     commands execute at once, ahead of it, always.
 *
 * Plain TS, no I/O — the server modules do the dialing. This
 * module imports nothing from cameraPresence.ts (its speaker
 * label is structurally the same type) so the presence core
 * can sanitize this state without a cycle.
 */

/* ------------------------------------------------------------------ */
/* The wake — full phrases only, the bare name never                   */
/* ------------------------------------------------------------------ */

/**
 * The default wake phrases, normalized (lowercase, single
 * spaces, no punctuation). The editable list lives in the core
 * config (the presence store's agamoss section); these stand
 * until the Captain edits that list.
 */
export const DEFAULT_WAKE_PHRASES: string[] = [
  "agamoss wake up",
  "yo agamoss wake up",
  "agamoss can you hear me",
  "agamoss i need your help",
];

export const WAKE_PHRASES_MAX = 24;

/**
 * Speech-to-text spells his name more than one way ("Agamoss",
 * "Agamos", "Agamus"). All of them normalize to the one token
 * the wake list is written against — the ear forgives the
 * spelling, never the shape: a full phrase is still required.
 */
const NAME_TOKEN = /^(agamoss|agamos|agamus)$/;

/** Lowercase, punctuation to spaces, his name's spellings unified. */
export function normalizeSpeechText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9'\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .map((tok) => (NAME_TOKEN.test(tok) ? "agamoss" : tok))
    .join(" ");
}

/**
 * The wake test: does this line carry one of the wake phrases,
 * whole and in order? Returns the matched phrase (normalized)
 * or null. The bare name — "agamoss" alone, or his name inside
 * other words with no phrase around it — returns null, always.
 */
export function matchWakePhrase(text: string, phrases: string[]): string | null {
  const line = ` ${normalizeSpeechText(text)} `;
  if (!line.includes(" agamoss ")) return null;
  // LONGEST match wins: "yo agamoss wake up" also contains
  // "agamoss wake up" inside it, and the phrase he actually
  // spoke is the longer one — the matched identity is what
  // the record reports.
  let best: string | null = null;
  for (const phrase of phrases) {
    const p = normalizeSpeechText(phrase);
    if (p && line.includes(` ${p} `) && (best === null || p.length > best.length)) best = p;
  }
  return best;
}

/** Is this line JUST a wake (the phrase and nothing of substance after it)? */
export function isWakeOnlyLine(text: string, phrases: string[]): boolean {
  const matched = matchWakePhrase(text, phrases);
  if (!matched) return false;
  const rest = normalizeSpeechText(text).replace(matched, "").replace(/\bagamoss\b/g, "").trim();
  return rest.length === 0 || /^(please|now|hey|yo)$/.test(rest);
}

/* ------------------------------------------------------------------ */
/* Construct wake addresses — Montu and Anubis (owner order            */
/* 2026-11-27: he called "Montu awaken" and "Anubis awaken" and        */
/* nothing answered; the wake law now carries their addresses          */
/* alongside Agamoss's).                                               */
/*                                                                     */
/* The shape is the same law as Agamoss's: a FULL phrase addressed     */
/* to the construct — never the bare name. "Awaken" is the address     */
/* he used; "wake up" stands beside it. A Montu or Anubis wake does    */
/* not open an Agamoss camera session (that door is Agamoss's); it     */
/* is heard, recorded, and routed to the construct it names — the      */
/* hearing record says which one was called, and the voice gate        */
/* stands exactly as it does for Agamoss: only the Captain's           */
/* matched voice activates anything.                                   */
/* ------------------------------------------------------------------ */

export type ConstructName = "agamoss" | "montu" | "anubis";

export const CONSTRUCT_WAKE_PHRASES: Record<Exclude<ConstructName, "agamoss">, string[]> = {
  montu: ["montu awaken", "montu wake up"],
  anubis: ["anubis awaken", "anubis wake up"],
};

export interface ConstructWake {
  construct: Exclude<ConstructName, "agamoss">;
  /** The matched phrase, normalized. */
  phrase: string;
}

/**
 * The construct wake test for Montu and Anubis: does this line
 * carry one of their full wake phrases, whole and in order?
 * The bare name returns null, always — same law as Agamoss.
 */
export function matchConstructWake(text: string): ConstructWake | null {
  const line = ` ${normalizeSpeechText(text)} `;
  let best: ConstructWake | null = null;
  for (const construct of ["montu", "anubis"] as const) {
    for (const phrase of CONSTRUCT_WAKE_PHRASES[construct]) {
      const p = normalizeSpeechText(phrase);
      if (p && line.includes(` ${p} `) && (best === null || p.length > best.phrase.length)) {
        best = { construct, phrase: p };
      }
    }
  }
  return best;
}

/* ------------------------------------------------------------------ */
/* Camera name wakes — a camera addressed by her OWN name              */
/* (owner order 2026-12-04: "This is Bastet. When I say 'Bastet        */
/* awaken' it should wake up, the light should come on, and it         */
/* will look at me.").                                                 */
/*                                                                     */
/* The shape is the same law as every wake in this module: a FULL      */
/* phrase carrying the camera's own name — never the bare name —       */
/* and it wakes ONLY the camera it names, at her own post: the         */
/* phrase is matched against the name of the camera whose ear          */
/* heard the line. It opens the same session an Agamoss wake           */
/* opens (spotlight as the listening proof, the turn toward the        */
/* speaker, the YES nod), under the same gates — the Captain's         */
/* matched voice, commands on, control granted, no ALL-STOP.           */
/* Agamoss's own phrases and duties are untouched: this is an          */
/* additional address, wired per camera below, not a rename.           */
/* Only Bastet is wired — a camera joins this list by the              */
/* Captain's order, one name at a time.                                */
/* ------------------------------------------------------------------ */

/**
 * The wired camera name-wakes, keyed by the camera's registered
 * name (lowercase). "Awaken" is the address he used; "wake up"
 * stands beside it, as it does for the constructs.
 */
export const CAMERA_NAME_WAKE_PHRASES: Record<string, string[]> = {
  bastet: ["bastet awaken", "bastet wake up"],
};

/**
 * Speech-to-text spells her name more than one way ("Bastet",
 * "Basset", "Bassett"). All of them normalize to the one token
 * her wake list is written against — the ear forgives the
 * spelling, never the shape: a full phrase is still required.
 */
const BASTET_TOKEN = /^(bastet|basset|bassett|bastette)$/;

export interface CameraNameWake {
  /** The camera's registered name, as the record speaks it. */
  cameraName: string;
  /** The matched phrase, normalized. */
  phrase: string;
}

/** Normalize a line for the camera-name test: standard speech
 *  normalization, plus her name's spellings unified. */
function normalizeCameraNameLine(text: string, key: string): string {
  const base = normalizeSpeechText(text);
  if (key !== "bastet") return base;
  return base
    .split(" ")
    .map((tok) => (BASTET_TOKEN.test(tok) ? "bastet" : tok))
    .join(" ");
}

/**
 * The camera name-wake test: does this line carry a full wake
 * phrase for the camera it names — and is that camera the one
 * whose ear heard the line (cameraName is the hearing camera's
 * registered name)? A name with no wired phrases, a phrase for
 * a different camera, and the bare name all return null.
 */
export function matchCameraNameWake(text: string, cameraName: string): CameraNameWake | null {
  const key = cameraName.trim().toLowerCase();
  const phrases = CAMERA_NAME_WAKE_PHRASES[key];
  if (!phrases) return null;
  const line = ` ${normalizeCameraNameLine(text, key)} `;
  let best: string | null = null;
  for (const phrase of phrases) {
    const p = normalizeCameraNameLine(phrase, key);
    if (p && line.includes(` ${p} `) && (best === null || p.length > best.length)) best = p;
  }
  return best ? { cameraName, phrase: best } : null;
}

/** Is this line JUST a camera name-wake (the phrase and nothing
 *  of substance after it)? Mirrors isWakeOnlyLine. */
export function isCameraNameWakeOnlyLine(text: string, cameraName: string): boolean {
  const matched = matchCameraNameWake(text, cameraName);
  if (!matched) return false;
  const key = cameraName.trim().toLowerCase();
  const rest = normalizeCameraNameLine(text, key)
    .replace(matched.phrase, "")
    .replace(new RegExp(`\\b${key}\\b`, "g"), "")
    .trim();
  return rest.length === 0 || /^(please|now|hey|yo)$/.test(rest);
}

/* ------------------------------------------------------------------ */
/* Sleep and going dark — the fleet's two standing-down orders        */
/* (owner orders 2026-12-04).                                         */
/*                                                                     */
/* "Agamoss sleep" ends the open session and returns the camera        */
/* to its regular mode — patrol on, sweeping, watching on its          */
/* own. Sleep is not off: the watch continues, the conversation        */
/* ends.                                                               */
/*                                                                     */
/* "Agamoss going dark" is the EXACT phrase, his name and all —        */
/* the highest security value: the camera watches but does not         */
/* watch HIM. It stops attending and following him, turns to the       */
/* door (its home position), and stands patrol and the danger          */
/* law at full, so nothing gets close to him while he focuses.         */
/* The word "dark" alone is NEVER the order — "I like dark             */
/* chocolate" is a sentence about chocolate, and it does nothing.      */
/* Only the full phrase, whole and in order, falls the dark.           */
/*                                                                     */
/* Both orders stand behind the same voice gate as every command       */
/* in this module: the Captain's matched voice alone. The dark         */
/* also carries his standing definition (2026-11-27): while dark,      */
/* the camera's history of his appearance is deleted. A wake           */
/* ends the dark — and sleep alike.                                    */
/* ------------------------------------------------------------------ */

export const AGAMOSS_SLEEP_PHRASE = "agamoss sleep";
export const AGAMOSS_GOING_DARK_PHRASE = "agamoss going dark";

/**
 * The sleep test: does this line carry the full sleep phrase,
 * whole and in order? His name's STT spellings are forgiven
 * (normalizeSpeechText), the shape never is — "sleep" alone,
 * or "go to sleep" with no summons, returns false.
 */
export function matchAgamossSleep(text: string): boolean {
  const line = ` ${normalizeSpeechText(text)} `;
  return line.includes(` ${AGAMOSS_SLEEP_PHRASE} `);
}

/**
 * The going-dark test: the EXACT phrase and nothing looser.
 * "Agamoss going dark" matches. "I like dark chocolate" does
 * not. "Going dark" without his name does not. "Agamoss is
 * going dark" does not — the phrase is the phrase.
 */
export function matchAgamossGoingDark(text: string): boolean {
  const line = ` ${normalizeSpeechText(text)} `;
  return line.includes(` ${AGAMOSS_GOING_DARK_PHRASE} `);
}

/** Plain words naming a construct as the record speaks of them. */
export function constructLabel(construct: ConstructName): string {
  switch (construct) {
    case "agamoss":
      return "Agamoss";
    case "montu":
      return "Montu";
    case "anubis":
      return "Anubis";
  }
}

/**
 * Sanitize the stored wake list: normalized phrases, each
 * carrying his name, no dupes, capped. An absent or unusable
 * list falls back to the defaults — the wake never silently
 * becomes "any mention of his name".
 */
export function sanitizeWakePhrases(v: unknown): string[] {
  if (!Array.isArray(v)) return [...DEFAULT_WAKE_PHRASES];
  const out: string[] = [];
  for (const item of v) {
    if (typeof item !== "string") continue;
    const p = normalizeSpeechText(item);
    if (!p || p.length < 8 || p.length > 80) continue;
    if (!p.includes("agamoss")) continue;
    if (p === "agamoss") continue; // the bare name is not a phrase
    if (!out.includes(p)) out.push(p);
    if (out.length >= WAKE_PHRASES_MAX) break;
  }
  return out.length > 0 ? out : [...DEFAULT_WAKE_PHRASES];
}

/* ------------------------------------------------------------------ */
/* The voice gate                                                      */
/* ------------------------------------------------------------------ */

/** The voiceprint's verdict, structurally SpeakerLabel | null. */
export type AgamossSpeaker = "captain" | "another" | null;

/**
 * May this voice command the cameras / open a session? Only
 * the captain-matched voice. Another voice: log only. No
 * verdict: no activation — the gate does not guess at him.
 */
export function voiceMayCommand(speaker: AgamossSpeaker): boolean {
  return speaker === "captain";
}

/* ------------------------------------------------------------------ */
/* The head code — gestures as timed move sequences                    */
/* ------------------------------------------------------------------ */

export type GestureAxis = "pan" | "tilt";

export interface GestureStep {
  axis: GestureAxis;
  /** PTZ velocity −1..1; 0 is a held-still beat. */
  velocity: number;
  ms: number;
}

/** Quick, small swings — a head answering, not a patrol sweep. */
export const GESTURE_SPEED = 0.55;
export const GESTURE_BEAT_MS = 380;
export const GESTURE_TURN_MS = 750;
export const GESTURE_SETTLE_MS = 200;

function nodOnce(slow = false): GestureStep[] {
  const ms = slow ? GESTURE_BEAT_MS * 2 : GESTURE_BEAT_MS;
  return [
    { axis: "tilt", velocity: GESTURE_SPEED, ms },
    { axis: "tilt", velocity: -GESTURE_SPEED, ms },
  ];
}

function nodSteps(count: number): GestureStep[] {
  const out: GestureStep[] = [];
  for (let i = 0; i < count; i++) out.push(...nodOnce());
  return out;
}

function shakeOnce(): GestureStep[] {
  return [
    { axis: "pan", velocity: -GESTURE_SPEED, ms: GESTURE_BEAT_MS },
    { axis: "pan", velocity: GESTURE_SPEED, ms: GESTURE_BEAT_MS },
  ];
}

/** YES — the head nods up and down TWICE. Also the wake confirmation. */
export function yesGesture(): GestureStep[] {
  return nodSteps(2);
}

/** NO — the head shakes left to right THREE TIMES. */
export function noGesture(): GestureStep[] {
  const out: GestureStep[] = [];
  for (let i = 0; i < 3; i++) out.push(...shakeOnce());
  return out;
}

function digitNods(digit: number): GestureStep[] {
  // A zero is one SLOW nod — silence would read as a missed
  // digit, and the code never leaves a gap to guess at.
  if (digit === 0) return nodOnce(true);
  return nodSteps(digit);
}

/**
 * A two-digit number (0–99): turn RIGHT, nod the first digit;
 * turn LEFT, nod the second. Right 8, left 6 = 86. Anything
 * outside two digits returns null — the head does not fake a
 * number it cannot say; the system's own channel answers.
 */
export function numberGesture(value: number): GestureStep[] | null {
  if (!Number.isInteger(value) || value < 0 || value > 99) return null;
  const first = Math.floor(value / 10);
  const second = value % 10;
  return [
    { axis: "pan", velocity: GESTURE_SPEED, ms: GESTURE_TURN_MS },
    { axis: "pan", velocity: 0, ms: GESTURE_SETTLE_MS },
    ...digitNods(first),
    { axis: "pan", velocity: 0, ms: GESTURE_SETTLE_MS },
    { axis: "pan", velocity: -GESTURE_SPEED, ms: GESTURE_TURN_MS },
    { axis: "pan", velocity: 0, ms: GESTURE_SETTLE_MS },
    ...digitNods(second),
  ];
}

/** How many nods (tilt-up swings) a sequence carries — for readers and tests. */
export function countNods(steps: GestureStep[]): number {
  return steps.filter((s) => s.axis === "tilt" && s.velocity > 0).length;
}

/** How many full left-right shakes a sequence carries. */
export function countShakes(steps: GestureStep[]): number {
  return steps.filter((s) => s.axis === "pan" && s.velocity < 0).length;
}

/** Plain words for a gesture — the hearing record says what the head did. */
export function describeGesture(kind: "yes" | "no" | "number", value?: number): string {
  if (kind === "yes") return "nodded yes (up and down, twice)";
  if (kind === "no") return "shook no (left and right, three times)";
  return `signed the number ${value ?? "?"} (right, nod the first digit; left, nod the second)`;
}

/* ------------------------------------------------------------------ */
/* Named PTZ gestures — the little robots' head answers                */
/* (owner order 2026-11-27: the PTZ cameras are little robots          */
/* with eyes, lights, and ears; they must be able to move the          */
/* head around and gesture — the YES nod and the NO shake — as         */
/* named, callable behaviors in the camera control layer, for          */
/* the constructs to answer him with).                                 */
/* ------------------------------------------------------------------ */

export type CameraGestureKind = "yes" | "no";

export interface CameraGesture {
  kind: CameraGestureKind;
  /** The callable name — how a construct asks for it. */
  name: string;
  /** Plain words: what the head does. */
  words: string;
}

export const CAMERA_GESTURES: CameraGesture[] = [
  { kind: "yes", name: "nod-yes", words: "nodded yes (up and down, twice)" },
  { kind: "no", name: "shake-no", words: "shook no (left and right, three times)" },
];

/** The steps behind a named gesture — the same head code the answers use. */
export function gestureStepsFor(kind: CameraGestureKind): GestureStep[] {
  return kind === "yes" ? yesGesture() : noGesture();
}

/** Look a gesture up by its callable name; null when no such behavior exists. */
export function cameraGestureByName(name: string): CameraGesture | null {
  const wanted = name.trim().toLowerCase();
  return CAMERA_GESTURES.find((g) => g.name === wanted) ?? null;
}

/* ------------------------------------------------------------------ */
/* Gesture answers — only from real checks                             */
/* ------------------------------------------------------------------ */

export interface GestureChecks {
  /** He was heard — the only reason a gesture answer is on the table at all. */
  heardCaptain: boolean;
  /**
   * A person stands in the camera's reading right now (the
   * analyzer's person basis), false when the reading says the
   * room is empty of people, null when there is no reading —
   * movement alone is never spent as a person answer.
   */
  personPresent: boolean | null;
  /** Today's rain chance in percent, from a live feed — null = no source. */
  rainChancePercent: number | null;
  /** Current temperature in °F, from a live feed — null = no source. */
  temperatureF: number | null;
}

export type GestureAnswer =
  | { kind: "yes"; reason: string }
  | { kind: "no"; reason: string }
  | { kind: "number"; value: number; reason: string };

/** How close the asked percent must be to the real one for a yes. */
export const PERCENT_TOLERANCE = 5;

/**
 * Answer a heard question with the head — ONLY where a real
 * check carries the answer. Returns null for everything else:
 * no check, no gesture. The question then rides the system's
 * own channel, where Agamoss's full voice can answer in words.
 */
export function answerWithGesture(text: string, checks: GestureChecks): GestureAnswer | null {
  if (!checks.heardCaptain) return null;
  const t = normalizeSpeechText(text);

  if (/\bcan you hear me\b/.test(t) || /\bdo you hear me\b/.test(t)) {
    return { kind: "yes", reason: "he was heard — the question is its own proof" };
  }

  if (/\b(anyone|anybody|someone|somebody)\b/.test(t) && /\b(here|there|in|around|outside|inside)\b/.test(t)) {
    if (checks.personPresent === null) return null;
    return checks.personPresent
      ? { kind: "yes", reason: "the camera's person reading says someone is there" }
      : { kind: "no", reason: "the camera's person reading says no one is there" };
  }

  // The "%" sign does not survive normalization, so it is read
  // off the raw line; the spelled-out "percent" is read off
  // the normalized one.
  const percentAsk =
    /(\d{1,3})\s*%/.exec(text.toLowerCase()) ?? /(\d{1,3})\s*percent/.exec(t);
  if (percentAsk && /\b(weather|rain|chance)\b/.test(t)) {
    if (checks.rainChancePercent === null) return null;
    const asked = Number(percentAsk[1]);
    const real = checks.rainChancePercent;
    return Math.abs(asked - real) <= PERCENT_TOLERANCE
      ? { kind: "yes", reason: `the live feed puts the rain chance at ${real}%` }
      : { kind: "no", reason: `the live feed puts the rain chance at ${real}%, not ${asked}%` };
  }

  if (/\b(degrees|temperature|how (hot|cold|warm))\b/.test(t)) {
    if (checks.temperatureF === null) return null;
    const value = Math.round(checks.temperatureF);
    if (value < 0 || value > 99) return null; // the head signs two digits only
    return { kind: "number", value, reason: `the live feed reads ${value}°F` };
  }

  return null;
}

/** Does this line read as a question at all (for the record's wording)? */
export function readsAsQuestion(text: string): boolean {
  const t = normalizeSpeechText(text);
  return (
    text.includes("?") ||
    /^(is|are|do|does|did|can|could|will|would|what|how|when|where|who|why)\b/.test(t)
  );
}

/* ------------------------------------------------------------------ */
/* THE AGAMOSS RESPONSE MAP — one name for the whole fleet             */
/* (owner orders 2026-12-04: "map her with a bunch of things — if I    */
/* say something to her, she knows how to respond... If I ask a        */
/* question she shakes her head no or nods yes — elegantly, the way    */
/* I can see it, not super slow like PTZ work. Give her some life";    */
/* and, the same day: ALL cameras are addressed by ONE name —          */
/* Agamoss. He may have 100 cameras one day; he will not use 100       */
/* names. When he says "Agamoss," the camera that HEARS him            */
/* responds.)                                                          */
/*                                                                     */
/* So nothing in this section belongs to one camera. The responses     */
/* attach to whichever camera hears the Captain and holds the          */
/* session — the presence system's hearing-camera model. A unit's      */
/* registered name (bedroom, front) is an INTERNAL identifier only:    */
/* it tells units apart in the records, and it is never a spoken       */
/* address he must remember.                                           */
/*                                                                     */
/* Three pieces, all pure:                                             */
/*                                                                     */
/*   · THE COMMAND MAP — spoken phrases at the hearing camera          */
/*     resolve to a physical response: attend, a smooth pan, a         */
/*     look-around sweep, the trip home, or a direct head answer.      */
/*     The voice gate does not live here — this is a matcher;          */
/*     the runtime runs it ONLY on the Captain's matched voice,        */
/*     behind the same gates as every camera send (commands on,        */
/*     control granted, no ALL-STOP).                                  */
/*   · THE BRAIN'S ANSWERS — a yes/no question in an open session      */
/*     that no real check can answer (answerWithGesture above            */
/*     stays the first road, and its law is untouched) is put to       */
/*     the construct's brain by the runtime. The brain is ordered        */
/*     to answer YES, NO, or UNCLEAR as its first word; only a         */
/*     clear verdict becomes a gesture. Anything else — hedging,       */
/*     silence, a paragraph — is NO CLEAR ANSWER and the head          */
/*     does not move. The classification stands here so it can be        */
/*     pinned by tests; the dialing is the runtime's.                  */
/*   · THE GESTURE PROFILES — the life requirement. A swing is no      */
/*     longer one flat velocity held and cut: it is THREE segments     */
/*     — a gentle shoulder, the full swing, a gentle shoulder —        */
/*     so the head eases in and out the way a head does. The           */
/*     counts stay the head code's (YES twice, NO three times);        */
/*     the envelope is what changed. Every number lives in             */
/*     GESTURE_PROFILE, one named block, so the Captain can have       */
/*     the fleet tuned faster/slower, bigger/smaller from one          */
/*     place.                                                          */
/* ------------------------------------------------------------------ */

/**
 * THE GESTURE PROFILE — every motion number for the living
 * head, in one named block (owner order 2026-12-04). Tune
 * here and nowhere else: raise peakVelocity or shorten the
 * half-swings and she answers quicker; lower them and she
 * answers slower and smaller.
 */
export interface GestureProfile {
  /** The full swing's speed (PTZ velocity, 0..1). */
  peakVelocity: number;
  /** The ease shoulders' speed — the head starts and lands soft. */
  easeVelocity: number;
  /** One direction of a nod (down or up), whole swing. */
  nodHalfMs: number;
  /** One direction of a shake (left or right), whole swing. */
  shakeHalfMs: number;
  /** A held-still beat between repeated swings. */
  settleMs: number;
  /** A commanded turn's whole travel, start to stop. */
  panMs: number;
  /** The look-around sweep's travel speed — slower than an answer. */
  sweepVelocity: number;
  /** The sweep shoulders' speed. */
  sweepEaseVelocity: number;
  /** One leg of the look-around sweep. */
  sweepLegMs: number;
  /** The pause at each end of the sweep. */
  sweepHoldMs: number;
}

export const GESTURE_PROFILE: GestureProfile = {
  peakVelocity: 0.5,
  easeVelocity: 0.22,
  nodHalfMs: 400,
  shakeHalfMs: 430,
  settleMs: 160,
  panMs: 900,
  sweepVelocity: 0.28,
  sweepEaseVelocity: 0.12,
  sweepLegMs: 1200,
  sweepHoldMs: 350,
};

/**
 * One eased swing: shoulder, full swing, shoulder — the three
 * segments sum to the swing's whole duration, and the head is
 * never slammed from a standstill to full speed or back.
 */
function easedSwing(
  axis: GestureAxis,
  direction: 1 | -1,
  wholeMs: number,
  peak: number,
  ease: number,
): GestureStep[] {
  const shoulder = Math.round(wholeMs * 0.3);
  return [
    { axis, velocity: direction * ease, ms: shoulder },
    { axis, velocity: direction * peak, ms: wholeMs - shoulder * 2 },
    { axis, velocity: direction * ease, ms: shoulder },
  ];
}

/** YES with life in it — the head code's two nods, eased. */
export function easedYesGesture(profile: GestureProfile = GESTURE_PROFILE): GestureStep[] {
  const nod = [
    ...easedSwing("tilt", 1, profile.nodHalfMs, profile.peakVelocity, profile.easeVelocity),
    ...easedSwing("tilt", -1, profile.nodHalfMs, profile.peakVelocity, profile.easeVelocity),
  ];
  return [...nod, { axis: "tilt", velocity: 0, ms: profile.settleMs }, ...nod];
}

/** NO with life in it — the head code's three shakes, eased. */
export function easedNoGesture(profile: GestureProfile = GESTURE_PROFILE): GestureStep[] {
  const shake = [
    ...easedSwing("pan", -1, profile.shakeHalfMs, profile.peakVelocity, profile.easeVelocity),
    ...easedSwing("pan", 1, profile.shakeHalfMs, profile.peakVelocity, profile.easeVelocity),
  ];
  const settle: GestureStep = { axis: "pan", velocity: 0, ms: profile.settleMs };
  return [...shake, settle, ...shake, settle, ...shake];
}

/** The steps behind a named gesture, eased — the living form of gestureStepsFor. */
export function easedGestureStepsFor(
  kind: CameraGestureKind,
  profile: GestureProfile = GESTURE_PROFILE,
): GestureStep[] {
  return kind === "yes" ? easedYesGesture(profile) : easedNoGesture(profile);
}

/**
 * A commanded turn — ONE smooth swing by a set amount, eased
 * at both ends. Not a patrol, not a nudge: she turns, and
 * she is looking the new way.
 */
export function easedPanGesture(
  direction: 1 | -1,
  profile: GestureProfile = GESTURE_PROFILE,
): GestureStep[] {
  return easedSwing("pan", direction, profile.panMs, profile.peakVelocity, profile.easeVelocity);
}

/**
 * LOOK AROUND — out to one side, a held beat, across to the
 * other side, a held beat, and back to where she started.
 * Slower than an answer: this is looking, not talking.
 */
export function sweepGesture(profile: GestureProfile = GESTURE_PROFILE): GestureStep[] {
  const leg = (direction: 1 | -1, ms: number) =>
    easedSwing("pan", direction, ms, profile.sweepVelocity, profile.sweepEaseVelocity);
  const hold: GestureStep = { axis: "pan", velocity: 0, ms: profile.sweepHoldMs };
  return [
    ...leg(-1, profile.sweepLegMs),
    hold,
    ...leg(1, profile.sweepLegMs * 2),
    hold,
    ...leg(-1, profile.sweepLegMs),
  ];
}

/** A sequence's whole running time — for the record and the tests. */
export function gestureDurationMs(steps: GestureStep[]): number {
  return steps.reduce((sum, s) => sum + s.ms, 0);
}

/* ------------------------- the command map ------------------------- */

export type CameraResponse =
  | { kind: "attend" }
  | { kind: "pan"; direction: 1 | -1 }
  | { kind: "sweep" }
  | { kind: "home" }
  | { kind: "gesture"; gesture: CameraGestureKind };

const RESPONSE_PHRASES: { response: CameraResponse; phrases: string[] }[] = [
  // Direct head answers first — "nod"/"shake" must never be
  // read as anything else.
  { response: { kind: "gesture", gesture: "yes" }, phrases: ["nod yes", "nod your head", "say yes", "answer yes", "nod"] },
  { response: { kind: "gesture", gesture: "no" }, phrases: ["shake no", "shake your head", "say no", "answer no", "shake"] },
  { response: { kind: "home" }, phrases: ["go home", "go back home", "return home", "back home", "go to your home", "home position"] },
  { response: { kind: "sweep" }, phrases: ["look around", "scan the room", "scan around"] },
  {
    response: { kind: "attend" },
    phrases: ["look at me", "turn to me", "turn toward me", "turn this way", "face me", "look here"],
  },
  { response: { kind: "pan", direction: -1 }, phrases: ["turn left", "turn to the left", "pan left", "look left"] },
  { response: { kind: "pan", direction: 1 }, phrases: ["turn right", "turn to the right", "pan right", "look right"] },
];

/**
 * The response test: does this line carry one of the mapped
 * phrases? Returns the response or null. The map belongs to
 * the AGAMOSS scheme — it resolves at ANY hearing camera,
 * because the one spoken name is Agamoss and the camera that
 * hears him is the one that answers.
 *
 * The one guard: a line that names a DIFFERENT unit by its
 * registered name returns null — registered names are
 * internal identifiers, and a line carrying one belongs to
 * that unit's business, which the general command parser
 * routes. The bare fleet name alone is never a response.
 * Matching is whole-phrase on the normalized line, the
 * hearing unit's name spellings forgiven as STT hears them.
 */
export function matchCameraResponse(
  text: string,
  cameraName: string,
  otherCameraNames: string[] = [],
): CameraResponse | null {
  const key = cameraName.trim().toLowerCase();
  const line = ` ${normalizeCameraNameLine(text, key)} `;
  for (const other of otherCameraNames) {
    const name = other.trim().toLowerCase();
    if (!name || name === key) continue;
    const words = name.split(/\s+/).filter(Boolean);
    const lastWord = words[words.length - 1];
    for (const candidate of [name, ...(lastWord && lastWord.length >= 3 ? [lastWord] : [])]) {
      if (line.includes(` ${candidate} `) || line.includes(` ${candidate},`) || line.includes(` ${candidate}.`)) {
        return null;
      }
    }
  }
  for (const entry of RESPONSE_PHRASES) {
    for (const phrase of entry.phrases) {
      if (line.includes(` ${phrase} `) || line.includes(` ${phrase},`) || line.includes(` ${phrase}.`)) {
        return entry.response;
      }
    }
  }
  return null;
}

/** Plain words for a response — the hearing record says what she did. */
export function describeCameraResponse(response: CameraResponse): string {
  switch (response.kind) {
    case "attend":
      return "turned to look at you";
    case "pan":
      return response.direction < 0
        ? "turned left — one smooth swing"
        : "turned right — one smooth swing";
    case "sweep":
      return "looked around the room and came back";
    case "home":
      return "went back to her home position";
    case "gesture":
      return describeGesture(response.gesture);
  }
}

/* ------------------------- the brain's answers ------------------------- */

/**
 * The instruction the brain is asked under when a question
 * rides to it from a camera session. The verdict word comes
 * FIRST and alone decides the gesture; UNCLEAR is an honest
 * answer the brain is allowed to give, and it moves nothing.
 */
export const BRAIN_YESNO_SYSTEM =
  "You are the brain of a camera presence in the Captain's construct, answering a yes/no question he asked aloud. " +
  "Begin your reply with exactly one word: YES if the answer is yes, NO if the answer is no, or UNCLEAR if you cannot answer clearly. " +
  "After that first word you may add one short sentence. Never begin with anything else.";

/**
 * Classify a brain reply for the head — the same strict law
 * as the vision verdicts: the reply must BEGIN with yes or
 * no. Anything else (UNCLEAR, hedging, a paragraph, silence)
 * is no clear answer, and her head does not move.
 */
export function brainReplyToGesture(reply: string | null | undefined): CameraGestureKind | null {
  if (!reply) return null;
  const clean = reply.trim().toLowerCase().replace(/^[^a-z]+/, "");
  if (/^yes\b/.test(clean)) return "yes";
  if (/^no\b/.test(clean)) return "no";
  return null;
}

/* ------------------------------------------------------------------ */
/* The spotlight — derived from the listening state                    */
/* ------------------------------------------------------------------ */

export interface InteractionLight {
  /** The state the light SHOULD be in, given the listening state. */
  shouldBeOn: boolean;
  /** A real door exists to drive it on this camera. */
  canDrive: boolean;
  /** Plain words — on a doorless camera, why the light cannot prove listening. */
  note: string;
}

/**
 * The derivation, whole: listening ⇒ on; not listening ⇒ off.
 * There is no third input — the light is not a separate
 * toggle. On a camera with no spotlight door the DESIRED
 * state still derives (shouldBeOn), but canDrive is false and
 * the note says the proof cannot be shown on this unit.
 */
export function interactionLight(input: {
  listening: boolean;
  spotlightDoor: string | null;
}): InteractionLight {
  const canDrive = input.spotlightDoor !== null;
  if (input.listening) {
    return canDrive
      ? {
          shouldBeOn: true,
          canDrive: true,
          note: "Agamoss is listening at this camera — its spotlight is on for the whole conversation.",
        }
      : {
          shouldBeOn: true,
          canDrive: false,
          note: "Agamoss is listening at this camera, but this unit exposes no spotlight door — the light cannot be lit to prove it. The absence is the camera's, not the listening's.",
        };
  }
  return {
    shouldBeOn: false,
    canDrive,
    note: canDrive
      ? "No conversation stands at this camera — its spotlight rests off."
      : "No conversation stands at this camera, and this unit exposes no spotlight door in the first place.",
  };
}

/* ------------------------------------------------------------------ */
/* The alarm law — pure danger only, and the logged chain              */
/* ------------------------------------------------------------------ */

const HARM_PATTERNS: RegExp[] = [
  /\bkill(ing|ed)?\b/,
  /\bhurt(ing)?\b/,
  /\bshoot(ing)?\b/,
  /\bstab(bing|bed)?\b/,
  /\bbeat (you|her|him|them|up)\b/,
  /\bhit (you|her|him)\b/,
  /\bi'll get you\b/,
  /\bgonna get you\b/,
  /\byou('re| are) dead\b/,
  /\bwatch your back\b/,
  /\btouch(ing)? (you|her|him)\b/,
  /\bgrab (her|him|you)\b/,
];

const KHADIJA_REFS: RegExp[] = [
  /\bkhadija\b/,
  /\bdija\b/,
  /\byour daughter\b/,
  /\bthe (little )?girl\b/,
  /\byour (kid|child)\b/,
  /\bthe child\b/,
];

export interface ThreatAssessment {
  /** Harm words AND a reference to Khadija — the alarm-grade pattern. */
  threatTowardKhadija: boolean;
  /** Harm words heard, without the Khadija reference — recorded, never alarmed. */
  concerning: boolean;
  /** The pattern that matched, in plain words, or null. */
  matched: string | null;
}

/**
 * Read a heard line for the threat pattern. This is a PATTERN
 * over a transcript — the record always says "words matching
 * the threat pattern", never that a threat was proven.
 */
export function assessHeardThreat(text: string): ThreatAssessment {
  const t = normalizeSpeechText(text);
  const harm = HARM_PATTERNS.find((re) => re.test(t));
  if (!harm) return { threatTowardKhadija: false, concerning: false, matched: null };
  const ref = KHADIJA_REFS.find((re) => re.test(t));
  if (ref) {
    return {
      threatTowardKhadija: true,
      concerning: true,
      matched: `harm words (“${harm.source}”) with a reference to Khadija (“${ref.source}”)`,
    };
  }
  return {
    threatTowardKhadija: false,
    concerning: true,
    matched: `harm words (“${harm.source}”) with no reference to Khadija`,
  };
}

export interface DangerSignals {
  /** The watch's two-look weapon verdict — confirmed, never a draft. */
  weaponConfirmed: boolean;
  /** The threat pattern toward Khadija, from a voice that is not the Captain's. */
  threatTowardKhadija: boolean;
}

export type DangerGrade = "pure-danger" | "none";

/** Pure danger is the ONLY grade there is for the alarm — everything else is a record. */
export function gradeDanger(signals: DangerSignals): DangerGrade {
  return signals.weaponConfirmed || signals.threatTowardKhadija ? "pure-danger" : "none";
}

/** The gate the alarm path itself checks: non-danger NEVER fires it. */
export function alarmMayFire(grade: DangerGrade): boolean {
  return grade === "pure-danger";
}

/* ------------------------- the chain ------------------------- */

export type EscalationStage =
  | "flagged"
  | "anubis-notified"
  | "deity-review"
  | "chain-approved"
  | "captain-override";

/** The chain's order — a stage is reached only through the one before it. */
export const CHAIN_ORDER: EscalationStage[] = [
  "flagged",
  "anubis-notified",
  "deity-review",
  "chain-approved",
];

export interface EscalationAction {
  at: number;
  text: string;
  /** True ONLY when written after the chain ran (or the Captain overrode). */
  chainApproved: boolean;
}

export interface AgamossEscalation {
  id: string;
  at: number;
  cameraId: string;
  cameraName: string;
  /** What raised the flag, in plain words — the check that fired, never a guess. */
  reason: string;
  grade: "pure-danger";
  stage: EscalationStage;
  /** Every stage reached, in order — the chain is a log, not a claim. */
  history: { stage: EscalationStage; at: number }[];
  actions: EscalationAction[];
}

export const ESCALATIONS_MAX = 40;

/** A new flag: stage one, history of one. Nothing approved yet, nothing acted. */
export function newEscalation(input: {
  id: string;
  at: number;
  cameraId: string;
  cameraName: string;
  reason: string;
}): AgamossEscalation {
  return {
    id: input.id,
    at: input.at,
    cameraId: input.cameraId,
    cameraName: input.cameraName,
    reason: input.reason,
    grade: "pure-danger",
    stage: "flagged",
    history: [{ stage: "flagged", at: input.at }],
    actions: [],
  };
}

/**
 * Advance one step along the chain. A step that is not the
 * NEXT one (skipping, going back, advancing past the end) is
 * refused — the record comes back unchanged.
 */
export function advanceEscalation(
  rec: AgamossEscalation,
  stage: EscalationStage,
  at: number,
): AgamossEscalation {
  const currentIdx = CHAIN_ORDER.indexOf(rec.stage);
  const nextIdx = CHAIN_ORDER.indexOf(stage);
  if (currentIdx < 0 || nextIdx !== currentIdx + 1) return rec;
  return { ...rec, stage, history: [...rec.history, { stage, at }] };
}

/**
 * The Captain's own override — his word interrupts the chain
 * from any stage, including before it starts moving. His
 * direct commands never pass through here at all; this stamps
 * the RECORD when he takes a standing flag into his own hands.
 */
export function captainOverrideEscalation(
  rec: AgamossEscalation,
  at: number,
): AgamossEscalation {
  if (rec.stage === "captain-override") return rec;
  return {
    ...rec,
    stage: "captain-override",
    history: [...rec.history, { stage: "captain-override", at }],
  };
}

/** Has this flag's chain run its full course (or the Captain taken it over)? */
export function chainComplete(rec: AgamossEscalation): boolean {
  return rec.stage === "chain-approved" || rec.stage === "captain-override";
}

/**
 * Write an action entry onto a flag. The chain-approved stamp
 * is COMPUTED from where the chain stands — an action written
 * before the chain completes is recorded as NOT approved, in
 * the open. There is no parameter that lets a caller claim it.
 */
export function addEscalationAction(
  rec: AgamossEscalation,
  text: string,
  at: number,
): AgamossEscalation {
  const action: EscalationAction = { at, text, chainApproved: chainComplete(rec) };
  return { ...rec, actions: [...rec.actions, action] };
}

/* ------------------------------------------------------------------ */
/* The stored state — wake list + escalation records                   */
/* ------------------------------------------------------------------ */

export interface AgamossState {
  wakePhrases: string[];
  escalations: AgamossEscalation[];
}

export function emptyAgamossState(): AgamossState {
  return { wakePhrases: [...DEFAULT_WAKE_PHRASES], escalations: [] };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function cleanString(v: unknown, max: number): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;
}

function cleanTime(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null;
}

const STAGES: EscalationStage[] = [
  "flagged",
  "anubis-notified",
  "deity-review",
  "chain-approved",
  "captain-override",
];

export function sanitizeEscalation(v: unknown): AgamossEscalation | null {
  if (!isRecord(v)) return null;
  const id = cleanString(v["id"], 96);
  const cameraId = cleanString(v["cameraId"], 64);
  const reason = cleanString(v["reason"], 400);
  const at = cleanTime(v["at"]);
  if (!id || !cameraId || !reason || at === null) return null;
  const stageRaw = v["stage"];
  const stage: EscalationStage =
    typeof stageRaw === "string" && (STAGES as string[]).includes(stageRaw)
      ? (stageRaw as EscalationStage)
      : "flagged";
  const history = Array.isArray(v["history"])
    ? v["history"]
        .map((h) => {
          if (!isRecord(h)) return null;
          const s = h["stage"];
          const t = cleanTime(h["at"]);
          if (typeof s !== "string" || !(STAGES as string[]).includes(s) || t === null) return null;
          return { stage: s as EscalationStage, at: t };
        })
        .filter((h): h is { stage: EscalationStage; at: number } => h !== null)
        .slice(0, 12)
    : [];
  const actions = Array.isArray(v["actions"])
    ? v["actions"]
        .map((a) => {
          if (!isRecord(a)) return null;
          const text = cleanString(a["text"], 400);
          const t = cleanTime(a["at"]);
          if (!text || t === null) return null;
          return { at: t, text, chainApproved: a["chainApproved"] === true };
        })
        .filter((a): a is EscalationAction => a !== null)
        .slice(0, 20)
    : [];
  return {
    id,
    at,
    cameraId,
    cameraName: cleanString(v["cameraName"], 80) ?? "Camera",
    reason,
    grade: "pure-danger",
    stage,
    history: history.length > 0 ? history : [{ stage: "flagged", at }],
    actions,
  };
}

export function sanitizeAgamossState(v: unknown): AgamossState {
  if (!isRecord(v)) return emptyAgamossState();
  return {
    wakePhrases: sanitizeWakePhrases(v["wakePhrases"]),
    escalations: Array.isArray(v["escalations"])
      ? v["escalations"]
          .map(sanitizeEscalation)
          .filter((e): e is AgamossEscalation => e !== null)
          .slice(0, ESCALATIONS_MAX)
      : [],
  };
}

/** The sector-log id prefix a danger flag's own log line carries. */
export const AGAMOSS_DANGER_ID_PREFIX = "agamoss-danger-";

/** Plain words for the flag's log line — the line the inbox derives from. */
export function dangerLogText(cameraName: string, reason: string): string {
  return `${cameraName}: AGAMOSS DANGER FLAG — ${reason} The alarm chain ran: flagged by Agamoss, notified to Anubis, recorded for deity review, and the alarm action stands chain-approved. The Captain's word overrides it at any point.`;
}
