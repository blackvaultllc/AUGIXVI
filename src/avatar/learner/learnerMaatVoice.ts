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
 * Her action set (below) was generated from her own figure's
 * still, in the same roof, by the same law.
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
  /**
   * For her action clips only: how long the action plays before
   * her seat returns to resting on its own. Her five state clips
   * carry no playMs — they stand until she picks another.
   */
  playMs?: number;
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

/**
 * HER OWN ACTION SET (owner order 2026-12-08, completing her
 * side): animations generated from HER figure's own still — the
 * first figure, the same woman her five state clips carry — in
 * her spirit: she waves, gives a thumbs up, plays with her orb,
 * grooves to music she loves, and dances. Each one was checked
 * frame by frame before it was seated: the action reads, her
 * face and dress stay hers, and the camera never pushes in.
 * A nod-yes was attempted twice and did not survive its checks
 * (the first attempt restyled her; the second grew a temple
 * around her), so no nod stands here — nothing that is not
 * honestly her is seated on her side. Her father's wave-look
 * clips were never used: the wave look does not cross.
 */
export const LEARNER_MAAT_ACTIONS: readonly LearnerMaatClip[] = [
  { id: "action-wave", src: "/maat-presence-first/action-wave.webp", label: "Wave", caption: "waving hello", playMs: 8000 },
  { id: "action-thumbs-up", src: "/maat-presence-first/action-thumbs-up.webp", label: "Thumbs Up", caption: "giving a thumbs up", playMs: 8000 },
  { id: "action-orb-play", src: "/maat-presence-first/action-orb-play.webp", label: "Orb", caption: "playing with her orb of light", playMs: 8000 },
  { id: "action-music", src: "/maat-presence-first/action-music.webp", label: "Music", caption: "listening to music she loves", playMs: 8000 },
  { id: "action-dancing", src: "/maat-presence-first/action-dancing.webp", label: "Dance", caption: "dancing", playMs: 8000 },
] as const;

export function learnerMaatAction(id: string): LearnerMaatClip | null {
  return LEARNER_MAAT_ACTIONS.find((clip) => clip.id === id) ?? null;
}
