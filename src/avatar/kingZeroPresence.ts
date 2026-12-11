/**
 * THE KING ZERO PRESENCE — THE ASSET RECORD AND THE KIND
 * LAW (owner rulings, voice call 2026-12-11 ~10:48–11:12
 * CST).
 *
 * The King in the system stands on the deck as a live
 * living avatar — unboxed, in the middle of the gold-and-
 * red ring, one Matrix field behind him. His figure is in
 * the CIRCULAR format, the same circular circumference as
 * Osiris's seat, and his animation works the same WAY
 * Osiris's works (the sharpening, ~10:59 CST): the same
 * presence-state pattern — idle, listening, working,
 * speaking, milestone — the speaking face standing exactly
 * while his own voice sounds, driven by the same say road.
 * Same way, never the same identity: his clips are his
 * own, generated from his own portrait on the sandbox road
 * and carried into the construct by his ENGAGE COMMAND
 * (2026-12-11 ~11:13 CST), his hieroglyphic encryptions
 * standing on his body in every frame — a clip that lost
 * them would be rejected by his ruling, and none did.
 *
 * THE STATE SET (his order ~11:05 CST): three idle
 * variations, listening, working, milestone, and the
 * talking clip. THE MODE SETS (standing program, ~11:11
 * CST): battle and converse clips stand as his idle face
 * while those modes stand. The set grows under the
 * standing animation program; this record is where new
 * clips are named as they land.
 */
import type { AvatarState } from "./AvatarBridge";

export const KING_ZERO_STILL = "/king-zero-presence/still.webp";

/** His idle variations — the deck cycles them at rest. */
export const KING_ZERO_IDLE_CLIPS: readonly string[] = [
  "/king-zero-presence/idle.mp4",
  "/king-zero-presence/idle-b.mp4",
  "/king-zero-presence/idle-c.mp4",
];

/** The mode faces: while a mode stands, its clip is his
 *  resting face (the standing program's first mode sets). */
export const KING_ZERO_MODE_CLIPS = {
  battle: "/king-zero-presence/battle.mp4",
  converse: "/king-zero-presence/converse.mp4",
} as const;

export type KingPresenceMode = "normal" | "battle" | "converse";

/** The state clips: one face per presence state. */
export const KING_ZERO_STATE_CLIPS = {
  speaking: "/king-zero-presence/talk.mp4",
  working: "/king-zero-presence/working.mp4",
  listening: "/king-zero-presence/listening.mp4",
  milestone: "/king-zero-presence/milestone.mp4",
} as const;

export type KingPresenceKind = "idle" | "listening" | "working" | "speaking" | "milestone";

export interface KingPresenceSignals {
  /** The bridge state the stage already mirrors. */
  avatarState: AvatarState;
  /** The ear is open and the house awaits his voice. */
  voiceListening: boolean;
  /**
   * HIS line is sounding: the current spoken line's speaker
   * is King Zero himself and the bridge stands in SPEAKING —
   * the speaking face stands exactly for the real audio's
   * span, the same law as the seat's.
   */
  kingSpeaking: boolean;
  /** A thinking cycle just completed — the brief flash. */
  milestone: boolean;
}

/**
 * The kind law, in the seat's own order (presenceState.ts):
 * the milestone flash first, then his speaking face while
 * his voice sounds, then the work, then the listening,
 * then rest. His speaking face answers HIS lines only —
 * Osiris speaking at his seat never raises it.
 */
export function kingPresenceKind(signals: KingPresenceSignals): KingPresenceKind {
  if (signals.milestone) return "milestone";
  if (signals.kingSpeaking) return "speaking";
  switch (signals.avatarState) {
    case "THINKING":
      return "working";
    case "LISTENING":
      return "listening";
    default:
      return signals.voiceListening ? "listening" : "idle";
  }
}

/** The clip standing for a kind: the mode face at rest,
 *  the state clip at work. */
export function kingClipFor(kind: KingPresenceKind, mode: KingPresenceMode, idleIndex: number): string {
  switch (kind) {
    case "speaking":
      return KING_ZERO_STATE_CLIPS.speaking;
    case "working":
      return KING_ZERO_STATE_CLIPS.working;
    case "listening":
      return KING_ZERO_STATE_CLIPS.listening;
    case "milestone":
      return KING_ZERO_STATE_CLIPS.milestone;
    default:
      if (mode === "battle") return KING_ZERO_MODE_CLIPS.battle;
      if (mode === "converse") return KING_ZERO_MODE_CLIPS.converse;
      return KING_ZERO_IDLE_CLIPS[idleIndex % KING_ZERO_IDLE_CLIPS.length]!;
  }
}
