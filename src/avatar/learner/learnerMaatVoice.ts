/**
 * MA'AT ON KHADIJA'S SIDE — her voice and her dances (owner order,
 * voice call 2026-12-08): the original Ma'at figure — the one made
 * first — stands on his daughter's side. Her voice there is a
 * young girl's voice Khadija can attune to, and ALL the playful
 * animations are hers: she plays them from the seat at the head of
 * her home.
 *
 * THE VOICE, HONESTLY: on the core, the brightest young-reading
 * woman's voice Piper has installed — en_US-amy-medium — raised
 * ×1.25 in pitch on the rendered WAV (wavPitch.raiseWavPitch).
 * It is a synthesized voice raised to sound young; it is NOT a
 * recording of a child, and nothing anywhere calls it one. Where
 * the core voice cannot answer (the public surface has no Piper),
 * her page falls back to the device's own speech with the youngest
 * girl's settings this module fixes: a woman's voice picked by the
 * house picker, pitch 1.5, rate 1.05 — bright and clear.
 *
 * THE WAVE LOOK NEVER CROSSES TO HER SIDE: her clips are her own
 * five prepared motions, preserved byte-for-byte in
 * public/maat-presence-first when her father's seat took the wave
 * look (owner ruling 2026-12-08: the first figure is hers) — the
 * same files her seat has always carried, under their own roof
 * now, and nothing generated for his new look is seated here.
 */

/** The Piper model her figure speaks in on the core. */
export const LEARNER_MAAT_PIPER_MODEL = "en_US-amy-medium";

/** How far her core voice is raised: a clear step younger, no more. */
export const LEARNER_MAAT_PITCH_RAISE = 1.25;

/** Her device-voice settings where the core voice cannot answer. */
export const LEARNER_MAAT_BROWSER_PITCH = 1.5;
export const LEARNER_MAAT_BROWSER_RATE = 1.05;

/** The fact line her say doorway stamps on every spoken line.
 *  Plain ASCII only: it rides an HTTP header, whose values are
 *  bytes — a fancy dash in this line broke the doorway's first
 *  live answer on the core (proven 2026-12-08, fixed same day). */
export const LEARNER_MAAT_VOICE_FACT =
  "Piper en_US-amy-medium raised 1.25x - a synthesized young girl's voice, not a recording of a child";

export interface LearnerMaatClip {
  id: string;
  /** Her own prepared motion, from public/maat-presence-first. */
  src: string;
  /** The button's words — hers, big and plain. */
  label: string;
  /** What the seat says she is doing while this one plays. */
  caption: string;
}

/**
 * Her playful set — every motion her figure honestly has, in her
 * words. "Making Something" is her orb-play class motion: in that
 * clip she is at her making, hands busy over the gold laptop's
 * light — the playful making motion her figure was prepared with.
 */
export const LEARNER_MAAT_CLIPS: readonly LearnerMaatClip[] = [
  { id: "waking", src: "/maat-presence-first/waking.webp", label: "Wake Up", caption: "waking up" },
  { id: "idle", src: "/maat-presence-first/idle.webp", label: "Resting", caption: "resting" },
  { id: "working", src: "/maat-presence-first/working.webp", label: "Working", caption: "working — headphones on" },
  { id: "making", src: "/maat-presence-first/making.webp", label: "Making Something", caption: "making something" },
  { id: "milestone", src: "/maat-presence-first/milestone.webp", label: "All Done!", caption: "all done — it is weighed, and it stands" },
] as const;

export function learnerMaatClip(id: string): LearnerMaatClip | null {
  return LEARNER_MAAT_CLIPS.find((clip) => clip.id === id) ?? null;
}
