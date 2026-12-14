/**
 * ROOM ROUTING — deterministic and TERMINAL (operator incident
 * 2026-11-21). Domenick typed/spoke "open the cube" and the phrase fell
 * through every matcher into the LLM chat, which answered with a chatbot
 * refusal ("I'm a simulated world governor, I don't have the ability to
 * physically open or interact with the cube…"). The slash catalog even
 * advertised "open the cube" as the example for the older Metatron
 * "My Cube" panel while he meant the AR Cube room — a name collision,
 * plus no handler for the phrase at all.
 *
 * This module is the single decider for room phrases, typed or spoken.
 * A non-null result is handled by AvatarStage and RETURNS — the text is
 * never forwarded to the chat path. Matching is full-string on the
 * normalized phrase, so room phrases can never swallow a longer
 * sentence ("open the cube and fly" is not a room command).
 *
 * "The cube" means the AR Cube room (the physical cube he holds). The
 * Metatron "My Cube" panel keeps its own distinct triggers: "open my
 * cube", "metatron's cube", and its original exact phrase "pull up the
 * cube" (see cubeReference.isCubePanelCommand).
 */
import { isCubePanelCommand } from "../cubeReference";

export type RoomTarget =
  | "ar-cube"
  | "picture-analysis"
  | "game"
  | "world"
  | "reply-history"
  | "my-cube"
  | "pulse"
  | "gate-log"
  | "signal-map"
  | "logs"
  | "test-area"
  | "anatomy"
  | "departments"
  | "captains-log"
  | "sandbox"
  | "library"
  | "dna-dossier"
  | "dna-area"
  | "owner-reflection"
  | "life-chess"
  | "body-repair-library"
  | "study-area"
  | "egyptian-calendar"
  | "listening"
  | "devices"
  | "law-desk"
  | "office-analytics";

/** Lowercase, single-spaced, no leading slash, no trailing punctuation. */
function normalizeRoomPhrase(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/^\/+/, "")
    .replace(/\s+/g, " ")
    .replace(/[.!?…]+$/, "")
    .trim();
}

const MY_CUBE_PATTERNS: readonly RegExp[] = [
  /^(?:open\s+)?(?:the\s+)?metatron(?:'?s)?\s+cube$/,
  /^(?:open\s+)?my\s+cube$/,
];

const AR_CUBE_PATTERNS: readonly RegExp[] = [
  /^cube$/,
  /^ar\s+cube$/,
  /^(?:open|show|pull\s+up)\s+(?:me\s+)?(?:the\s+)?ar\s+cube$/,
  /^(?:open|show)\s+(?:me\s+)?(?:the\s+)?cube$/,
];

const PICTURE_ANALYSIS_PATTERNS: readonly RegExp[] = [
  /^(?:picture\s+analysis|analytic\s+window)$/,
  /^(?:open|show)\s+(?:me\s+)?(?:the\s+)?(?:picture\s+analysis|analytic\s+window)$/,
];

const GAME_PATTERNS: readonly RegExp[] = [
  /^(?:game|legend\s+of\s+logic)$/,
  /^(?:open|play|show)\s+(?:me\s+)?(?:the\s+)?(?:game|legend\s+of\s+logic)$/,
];

// World of Logic is its own game and its own room — the deck's cyber
// security battles. Its phrases are checked separately from Legend of
// Logic's: "world of logic" must never land on the mom's-game room,
// and "legend of logic" must never land here. Full-string matching
// keeps the two apart ("open world of logic" cannot match the game
// patterns, which demand the phrase end at "game" or "legend of
// logic").
const WORLD_PATTERNS: readonly RegExp[] = [
  /^world\s+of\s+logic$/,
  /^(?:open|play|show)\s+(?:me\s+)?(?:the\s+)?world\s+of\s+logic$/,
];

const REPLY_HISTORY_PATTERNS: readonly RegExp[] = [
  /^reply\s+history$/,
  /^(?:open|show)\s+(?:me\s+)?(?:the\s+)?(?:reply\s+history|history)$/,
];

const PULSE_PATTERNS: readonly RegExp[] = [
  /^pulse$/,
  /^(?:open|show)\s+(?:me\s+)?(?:the\s+)?pulse$/,
];

const GATE_LOG_PATTERNS: readonly RegExp[] = [
  /^(?:gate\s+log|honeypot)$/,
  /^(?:open|show)\s+(?:me\s+)?(?:the\s+)?(?:gate\s+log|honeypot)$/,
];

const SIGNAL_MAP_PATTERNS: readonly RegExp[] = [
  /^(?:signal\s+map|signals)$/,
  /^(?:open|show)\s+(?:me\s+)?(?:the\s+)?signal\s+map$/,
];

const CAPTAINS_LOG_PATTERNS: readonly RegExp[] = [
  /^(?:captain'?s\s+log|video\s+(?:log|journal))$/,
  /^(?:open|show)\s+(?:me\s+)?(?:the\s+)?(?:captain'?s\s+log|video\s+(?:log|journal))$/,
  /^record\s+(?:a\s+)?(?:log|journal)(?:\s+entry)?$/,
];

const DEPARTMENTS_PATTERNS: readonly RegExp[] = [
  /^(?:departments?|office\s+status)$/,
  /^(?:open|show)\s+(?:me\s+)?(?:the\s+)?(?:departments?|office\s+status)$/,
];

const ANATOMY_PATTERNS: readonly RegExp[] = [
  /^(?:anatomy|config(?:uration)?\s+versions?)$/,
  /^(?:open|show)\s+(?:me\s+)?(?:the\s+)?(?:anatomy|config(?:uration)?\s+versions?)$/,
];

const TEST_AREA_PATTERNS: readonly RegExp[] = [
  /^(?:test\s+area|tests?)$/,
  /^(?:open|show)\s+(?:me\s+)?(?:the\s+)?(?:test\s+area|tests?)$/,
  /^run\s+(?:the\s+)?tests?$/,
];

const LOGS_PATTERNS: readonly RegExp[] = [
  /^(?:logs?|updates?|service\s+log)$/,
  /^(?:open|show)\s+(?:me\s+)?(?:the\s+)?(?:logs?|updates?|service\s+log)$/,
  /^check\s+for\s+updates?$/,
];

const SANDBOX_PATTERNS: readonly RegExp[] = [
  /^sandbox$/,
  /^(?:open|show)\s+(?:me\s+)?(?:the\s+)?sandbox$/,
];

/** The Study Area (owner order 2026-12-14): his master area,
 *  his little library — the peoples' knowledge, the alphabets,
 *  the true symbols, and the tests. Checked BEFORE the plain
 *  library patterns so "study library" lands on the study
 *  area, never the shelves' room; full-string matching keeps
 *  bare "library" on the library room and "test area" on the
 *  test area. */
const STUDY_AREA_PATTERNS: readonly RegExp[] = [
  /^(?:study\s+area|the\s+study\s+area|my\s+study|the\s+study|master\s+area|my\s+master\s+area|study\s+library|my\s+study\s+area)$/,
  /^(?:open|show|pull\s+up)\s+(?:me\s+)?(?:the\s+)?(?:study\s+area|study|master\s+area|study\s+library)$/,
];

const LIBRARY_PATTERNS: readonly RegExp[] = [
  /^library$/,
  /^(?:open|show)\s+(?:me\s+)?(?:the\s+)?library$/,
];

// The DNA Dossier (owner order 2026-12-08): his office study of his
// own blood — "my dna", "the dossier", "bloodline". Checked after the
// library patterns; no library phrase can collide with these.
const DNA_DOSSIER_PATTERNS: readonly RegExp[] = [
  /^(?:dna|my\s+dna|dna\s+dossier|the\s+dossier|bloodline)$/,
  /^(?:open|show)\s+(?:me\s+)?(?:the\s+)?(?:dna|my\s+dna|dna\s+dossier|dossier|bloodline)$/,
];

// The DNA Area (owner order 2026-12-14): the record of the
// blood itself — the file, the chart of named markers, the
// chromosome map, the unlocking — beside the dossier in his
// office. Its phrases all carry "area" or "chart", so no
// dossier phrase can collide with them; checked first anyway.
const DNA_AREA_PATTERNS: readonly RegExp[] = [
  /^(?:dna\s+area|the\s+dna\s+area|my\s+dna\s+area|dna\s+chart|the\s+dna\s+chart)$/,
  /^(?:open|show)\s+(?:me\s+)?(?:the\s+)?(?:dna\s+area|my\s+dna\s+area|dna\s+chart)$/,
];

// The Reflection (owner order 2026-12-09): Ma'at's holding of the
// owner in his office, beside the dossier — "reflection", "my
// reflection", "the reflection". Checked after the dossier
// patterns; no dossier or library phrase can collide with these.
const OWNER_REFLECTION_PATTERNS: readonly RegExp[] = [
  /^(?:reflection|my\s+reflection|the\s+reflection)$/,
  /^(?:open|show)\s+(?:me\s+)?(?:the\s+)?(?:reflection|my\s+reflection)$/,
];

// Life Chess (owner order 2026-12-10): his chess table in the
// command deck — "life chess", "chess", "the chess table",
// "play chess". Full-string matching keeps these apart from the
// game patterns ("game" / "legend of logic") and the world
// patterns ("world of logic"): no game phrase ends in "chess".
const LIFE_CHESS_PATTERNS: readonly RegExp[] = [
  /^(?:life\s+chess|chess|chess\s+table|the\s+chess\s+table)$/,
  /^(?:open|show|play)\s+(?:me\s+)?(?:the\s+)?(?:life\s+chess|chess|chess\s+table)$/,
];

/** His body repair study library (addition 2026-12-11):
 *  matched whole-phrase like every other room, and checked
 *  BEFORE the plain library patterns so "body repair
 *  library" lands on its own shelves, never the shelves'
 *  room. */
const BODY_REPAIR_PATTERNS: readonly RegExp[] = [
  /^(?:body\s+repair|body\s+repair\s+library|the\s+body\s+repair\s+library)$/,
  /^(?:open|show|pull\s+up)\s+(?:me\s+)?(?:the\s+)?body\s+repair(?:\s+library)?$/,
];

// The Egyptian Calendar & Time (owner order 2026-12-08): "egyptian
// calendar", "egyptian time" — the old reckoning, his to follow.
const EGYPTIAN_CALENDAR_PATTERNS: readonly RegExp[] = [
  /^(?:egyptian\s+calendar|egyptian\s+time)$/,
  /^(?:open|show)\s+(?:me\s+)?(?:the\s+)?egyptian\s+(?:calendar|time)$/,
];

// The device-understanding sector: "devices", "device capabilities",
// "open devices" — the registry of everything Augie has met and what
// each device can do (operator order 2026-11-21). "Check Wi-Fi
// signals" lands here too: the window runs the presence check.
// Listening Mode (Part 12): the armed, silent ear — "listening",
// "listening mode", "open listening mode". Arming itself happens in
// the window, never from a phrase alone: the phrase opens the window
// where the state is visible and the arm button lives.
const LISTENING_PATTERNS: readonly RegExp[] = [
  /^(?:listening|listening\s+mode|wand\s+listening)$/,
  /^(?:open|show|start)\s+(?:me\s+)?(?:the\s+)?(?:listening|listening\s+mode)$/,
];

const DEVICES_PATTERNS: readonly RegExp[] = [
  /^(?:devices|device\s+capabilities)$/,
  /^(?:open|show)\s+(?:me\s+)?(?:the\s+)?(?:devices|device\s+capabilities)$/,
  /^check\s+(?:the\s+)?wi-?fi\s+signals?$/,
];

// The Law Desk window (learner-build line's Part 11 face): "law",
// "law desk", "open law desk".
const LAW_DESK_PATTERNS: readonly RegExp[] = [
  /^(?:law|law\s+desk)$/,
  /^(?:open|show)\s+(?:me\s+)?(?:the\s+)?law\s+desk$/,
];

// The Office Analytics window (learner-build line's Part 10 face):
// "analytics", "office analytics", "department status".
const OFFICE_ANALYTICS_PATTERNS: readonly RegExp[] = [
  /^(?:analytics|office\s+analytics|department\s+status)$/,
  /^(?:open|show)\s+(?:me\s+)?(?:the\s+)?(?:office\s+)?analytics$/,
];

/**
 * Resolve a typed or spoken phrase to the room it opens, or null when it
 * is not a room phrase (the caller then continues its normal handling).
 */
export function parseRoomCommand(text: string): RoomTarget | null {
  const phrase = normalizeRoomPhrase(text);
  if (!phrase) return null;
  // My Cube first: its triggers are the most specific, and "pull up the
  // cube" has always belonged to the Metatron panel.
  if (isCubePanelCommand(phrase) || MY_CUBE_PATTERNS.some((p) => p.test(phrase))) {
    return "my-cube";
  }
  if (AR_CUBE_PATTERNS.some((p) => p.test(phrase))) return "ar-cube";
  if (PICTURE_ANALYSIS_PATTERNS.some((p) => p.test(phrase))) return "picture-analysis";
  if (GAME_PATTERNS.some((p) => p.test(phrase))) return "game";
  if (WORLD_PATTERNS.some((p) => p.test(phrase))) return "world";
  if (REPLY_HISTORY_PATTERNS.some((p) => p.test(phrase))) return "reply-history";
  if (PULSE_PATTERNS.some((p) => p.test(phrase))) return "pulse";
  if (GATE_LOG_PATTERNS.some((p) => p.test(phrase))) return "gate-log";
  if (SIGNAL_MAP_PATTERNS.some((p) => p.test(phrase))) return "signal-map";
  if (LOGS_PATTERNS.some((p) => p.test(phrase))) return "logs";
  if (TEST_AREA_PATTERNS.some((p) => p.test(phrase))) return "test-area";
  if (ANATOMY_PATTERNS.some((p) => p.test(phrase))) return "anatomy";
  if (DEPARTMENTS_PATTERNS.some((p) => p.test(phrase))) return "departments";
  if (CAPTAINS_LOG_PATTERNS.some((p) => p.test(phrase))) return "captains-log";
  if (SANDBOX_PATTERNS.some((p) => p.test(phrase))) return "sandbox";
  if (BODY_REPAIR_PATTERNS.some((p) => p.test(phrase))) return "body-repair-library";
  if (STUDY_AREA_PATTERNS.some((p) => p.test(phrase))) return "study-area";
  if (LIBRARY_PATTERNS.some((p) => p.test(phrase))) return "library";
  if (DNA_AREA_PATTERNS.some((p) => p.test(phrase))) return "dna-area";
  if (DNA_DOSSIER_PATTERNS.some((p) => p.test(phrase))) return "dna-dossier";
  if (OWNER_REFLECTION_PATTERNS.some((p) => p.test(phrase))) return "owner-reflection";
  if (LIFE_CHESS_PATTERNS.some((p) => p.test(phrase))) return "life-chess";
  if (EGYPTIAN_CALENDAR_PATTERNS.some((p) => p.test(phrase))) return "egyptian-calendar";
  if (LISTENING_PATTERNS.some((p) => p.test(phrase))) return "listening";
  if (DEVICES_PATTERNS.some((p) => p.test(phrase))) return "devices";
  if (LAW_DESK_PATTERNS.some((p) => p.test(phrase))) return "law-desk";
  if (OFFICE_ANALYTICS_PATTERNS.some((p) => p.test(phrase))) return "office-analytics";
  return null;
}
