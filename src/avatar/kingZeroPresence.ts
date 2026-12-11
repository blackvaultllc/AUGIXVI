/**
 * THE KING ZERO PRESENCE — THE ASSET RECORD AND THE KIND
 * LAW (owner rulings, voice call 2026-12-11 ~10:48–11:12
 * CST; the figure corrected ~11:54 CST).
 *
 * The King in the system stands on the deck as a live
 * living avatar — unboxed, in the middle of the gold-and-
 * red ring, one Matrix field behind him, in the CIRCULAR
 * format, the same circular circumference as Osiris's
 * seat.
 *
 * THE FIGURE — THE CYBERNETIC BUILD (owner correction
 * 2026-12-11 ~11:54 CST): the generated portrait and clips
 * that first stood in the box GLITCHED BADLY on his phone.
 * They are out of the box. The figure that stands there
 * now is the CYBERNETIC BUILD — Osiris's seat asset set
 * RE-COLORIZED (k30CyberPresence.ts holds the record of
 * the grade), running Osiris's animation road whole: the
 * same presence-state pattern, the same matted treatment,
 * the same speech-sync machinery — because the owner rules
 * Osiris's animations flawless. And the build IS K30: it
 * is named and labeled K30 everywhere the box figure is
 * named — a different version, not Osiris himself. Osiris
 * proper stays on the front and at the gate, byte-
 * unchanged. K30's speech and identity stay K30's own —
 * his speaker directive, his own voice; he never names
 * himself Osiris. The animation road is Osiris's; the
 * person in the box is K30.
 *
 * THE MODE FACES RETIRED WITH THE GENERATED SET: the
 * battle and converse clips were part of the generated
 * set and leave the box with it. The seat's road carries
 * one idle face; the mode stands where it always also
 * stood — on the deck's MODE pill and in the ring. The
 * mode is still handed to the presence (KingPresenceMode)
 * and recorded on the figure, so the standing animation
 * program's mode sets have their named place to land when
 * they are built on the proven road.
 *
 * LIP SYNC stands where the seat's stands: the speaking
 * face rides the say road's published envelope and clock
 * (speechSync.ts) — openness tracks the audio, closed in
 * the silences, no loose loop.
 */
import type { AvatarState } from "./AvatarBridge";
import { K30_CYBER_ASSETS, K30_CYBER_STILL } from "./k30CyberPresence";

export const KING_ZERO_STILL = K30_CYBER_STILL;

/** His idle face — the cybernetic build's one standing
 *  face, on the seat's road. */
export const KING_ZERO_IDLE_CLIPS: readonly string[] = [K30_CYBER_ASSETS.idle.image];

export type KingPresenceMode = "normal" | "battle" | "converse";

/** The state faces: one per presence state, every one of
 *  them the recolorized seat asset (k30CyberPresence.ts). */
export const KING_ZERO_STATE_CLIPS = {
  speaking: K30_CYBER_ASSETS.speaking.image,
  working: K30_CYBER_ASSETS.working.image,
  listening: K30_CYBER_ASSETS.listening.image,
  milestone: K30_CYBER_ASSETS.milestone.image,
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

/** The face standing for a kind. The mode faces retired
 *  with the generated set (the header holds the ruling):
 *  at rest the one idle face stands in every mode. */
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
      void mode;
      return KING_ZERO_IDLE_CLIPS[idleIndex % KING_ZERO_IDLE_CLIPS.length]!;
  }
}
