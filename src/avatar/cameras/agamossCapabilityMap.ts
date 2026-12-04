/**
 * AGAMOSS — THE CAPABILITY MAP (owner order 2026-12-04).
 *
 * The standing record of what Agamoss — the one name over the
 * whole camera fleet — can say, can do, and cannot do, written
 * for the Captain's command screen. Three sections, in his
 * order: WHAT IT CAN SAY, WHAT IT CAN DO, and the negatives
 * LAST.
 *
 * Every row carries an honest status, checked against the
 * system as it stands:
 *   LIVE     — built, wired, and verified in the running code.
 *   IN BUILD — ordered and being built now; not yet live.
 *   BLOCKED  — built, but a named blocker stands in the way;
 *              the reason rides on the row, never hidden.
 *
 * The negatives section carries no status — it states plain
 * limits, each with its own tag (NO DOOR / BLOCKED / BY LAW /
 * NOT REACHABLE / NEVER). This is a capability record, not an
 * apology: when a limit lifts, the row moves up the page.
 *
 * Plain TS, no I/O — the window renders this and nothing else,
 * so the map can be unit-tested like every other avatar rule.
 */

export type CapabilityStatus = "LIVE" | "IN BUILD" | "BLOCKED";

export interface CapabilityRow {
  /** The phrase or the act, in the words he uses for it. */
  name: string;
  /** One line: what it does, exactly. */
  detail: string;
  status: CapabilityStatus;
  /** Required when BLOCKED — the one-line reason, in the open. */
  reason?: string;
}

export interface NegativeRow {
  name: string;
  detail: string;
  /** The kind of limit: NO DOOR / BLOCKED / BY LAW / NOT REACHABLE / NEVER. */
  tag: string;
}

export const AGAMOSS_MAP_TITLE = "AGAMOSS — CAPABILITY MAP";
export const AGAMOSS_MAP_SUBTITLE =
  "One name over every camera. The camera that hears him is the one that answers.";

/* ------------------------------------------------------------------ */
/* 1 — WHAT IT CAN SAY                                                 */
/* ------------------------------------------------------------------ */

export const AGAMOSS_CAN_SAY: CapabilityRow[] = [
  {
    name: "“Agamoss wake up” · “Yo Agamoss wake up”",
    detail: "Opens a session at the camera that hears him. The bare name alone never wakes — a full phrase is the summons.",
    status: "LIVE",
  },
  {
    name: "“Agamoss, can you hear me?”",
    detail: "A wake phrase, and its own proof: the head answers YES because he was heard.",
    status: "LIVE",
  },
  {
    name: "“Agamoss, I need your help”",
    detail: "A wake phrase — the session opens and Agamoss attends.",
    status: "LIVE",
  },
  {
    name: "“Bastet awaken” · “Bastet wake up”",
    detail: "The bedroom camera also answers to her own name, at her own post — same session, same gates.",
    status: "LIVE",
  },
  {
    name: "“Agamoss sleep”",
    detail: "Ends the session and returns the camera to its regular mode — patrol on, sweeping, watching on its own. Sleep is not off.",
    status: "LIVE",
  },
  {
    name: "“Agamoss going dark”",
    detail: "The exact phrase only — the word “dark” alone does nothing (“I like dark chocolate” is just a sentence). The camera stops watching him, turns to the door, and stands its highest watch. His wake ends it.",
    status: "LIVE",
  },
  {
    name: "“Look at me”",
    detail: "Turn to the speaker and attend to him.",
    status: "LIVE",
  },
  {
    name: "“Turn this way” · “Turn left” · “Turn right”",
    detail: "Smooth turns on his word — a head answering, not a patrol sweep.",
    status: "LIVE",
  },
  {
    name: "“Look around”",
    detail: "A slow sweep of the room and back to him.",
    status: "LIVE",
  },
  {
    name: "“Go home”",
    detail: "Return to the home position and rest.",
    status: "LIVE",
  },
  {
    name: "“Nod yes” · “Shake no”",
    detail: "The gestures as direct commands, on his word alone.",
    status: "LIVE",
  },
  {
    name: "A question a real check can answer",
    detail: "“Can you hear me?”, “Is anyone there?”, the weather — answered by the head from a live reading, never a guess.",
    status: "LIVE",
  },
  {
    name: "A question for the brain",
    detail: "Any other yes/no question: the construct's brain answers — local first, online when needed — and the head signs the answer.",
    status: "LIVE",
  },
];

/* ------------------------------------------------------------------ */
/* 2 — WHAT IT CAN DO                                                  */
/* ------------------------------------------------------------------ */

const MOTION_BLOCK_REASON =
  "Physical motion waits on the camera-side ONVIF password matching the registry — the unit refuses control until he sets it in the O-KAM app.";

export const AGAMOSS_CAN_DO: CapabilityRow[] = [
  {
    name: "Wake at the hearing camera",
    detail: "The session opens where his voice lands — one fleet, one name, no camera names to remember.",
    status: "LIVE",
  },
  {
    name: "Take commands from his voice only",
    detail: "The voice gate: only the Captain's matched voice commands. Any other voice is a log entry — nothing lights, nothing moves.",
    status: "LIVE",
  },
  {
    name: "Prove listening with the spotlight",
    detail: "Addressed and listening ⇒ the light is on, for the whole conversation. The light derives from listening; it is not a separate toggle.",
    status: "LIVE",
  },
  {
    name: "Snapshot on wake",
    detail: "On waking, the camera takes his picture and files it to the session record — the record shows who she is talking to.",
    status: "LIVE",
  },
  {
    name: "Sleep back to the regular watch",
    detail: "“Agamoss sleep” ends the session and the camera returns to its own patrol — sweeping, watching, relaxed. It is never switched off by sleep.",
    status: "LIVE",
  },
  {
    name: "Attend — turn toward the speaker",
    detail: "On a wake, the head turns to where he stands in the frame.",
    status: "BLOCKED",
    reason: MOTION_BLOCK_REASON,
  },
  {
    name: "Answer with the head",
    detail: "YES is a nod up-down twice. NO is a shake left-right three times. A two-digit number is signed by nods — right for the first digit, left for the second.",
    status: "BLOCKED",
    reason: MOTION_BLOCK_REASON,
  },
  {
    name: "Hold red eyes on every camera, always",
    detail: "The standing order of 2026-11-27: red eyes on every unit, regardless.",
    status: "LIVE",
  },
  {
    name: "Keep per-camera records",
    detail: "Every post keeps its own record under its internal location name — Bedroom, Front, Vehicle — under the one spoken name, Agamoss.",
    status: "LIVE",
  },
  {
    name: "Stand the danger law",
    detail: "The alarm fires only at pure danger — a confirmed weapon, or the threat pattern toward Khadija from another voice — and runs the logged chain to Anubis. Everything else is recorded, never alarmed.",
    status: "LIVE",
  },
  {
    name: "Go dark — the highest watch, eyes off him",
    detail: "On “Agamoss going dark”: attending and following stop, the head turns to the door, patrol and the danger law stand at full, and the camera's history of his appearance is deleted — so nothing gets close to him while he focuses. Only his wake ends the dark.",
    status: "LIVE",
  },
  {
    name: "Answer from the whole construct",
    detail: "Questions pull the construct's intelligence — the local brain first, the online resources when the local cannot answer.",
    status: "LIVE",
  },
];

/* ------------------------------------------------------------------ */
/* 3 — WHAT IT CANNOT DO (the negatives, last, stated plainly)         */
/* ------------------------------------------------------------------ */

export const AGAMOSS_CANNOT_DO: NegativeRow[] = [
  {
    name: "Drive the bedroom unit's floodlight through the system",
    detail: "That unit exposes no spotlight door outside the O-KAM app — the floodlight answers only in the vendor app. The listening still happens; the light cannot prove it on this unit.",
    tag: "NO DOOR",
  },
  {
    name: "Move a camera's head while its ONVIF password does not match",
    detail: "Control is refused (NotAuthorized) until the camera-side ONVIF password in the app is set to the one the registry holds. Every gesture waits on that one setting.",
    tag: "BLOCKED",
  },
  {
    name: "Auto-track or run analytics on the bedroom unit",
    detail: "The unit exposes no analytics service — no auto-tracking door exists on it.",
    tag: "NO DOOR",
  },
  {
    name: "Obey any voice but the Captain's",
    detail: "By law, not by limit: another voice is logged and nothing acts. Nobody else can talk a camera into anything.",
    tag: "BY LAW",
  },
  {
    name: "Reach a camera that is not on the IEM network",
    detail: "The Front camera (Bes) and the Vehicle unit (Agagmoss v1) are not on the IEM network today — they cannot be reached until they join it.",
    tag: "NOT REACHABLE",
  },
  {
    name: "Fake an answer with the head",
    detail: "A question no real check and no brain answer covers gets no gesture. The head never nods a guess — the question rides the voice channel instead.",
    tag: "NEVER",
  },
];

/** The three sections, in his order — the negatives stand last. */
export const AGAMOSS_MAP_SECTIONS = [
  { id: "say", label: "WHAT IT CAN SAY" },
  { id: "do", label: "WHAT IT CAN DO" },
  { id: "cannot", label: "WHAT IT CANNOT DO" },
] as const;

export type AgamossMapSectionId = (typeof AGAMOSS_MAP_SECTIONS)[number]["id"];
