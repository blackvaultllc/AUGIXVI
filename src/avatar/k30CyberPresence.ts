/**
 * K30 — THE CYBERNETIC BUILD (owner correction, voice call
 * 2026-12-11 ~11:54 CST).
 *
 * The figure in the deck's center box is K30 — and the
 * cybernetic build IS K30. The generated portrait and clips
 * that stood in the box before GLITCHED BADLY on his phone;
 * they are out. What stands in their place is Osiris's road
 * — the seat's own matted asset set, its presence-state
 * pattern, its speech-sync machinery — RE-COLORIZED into a
 * cybernetic variant: a different version, not Osiris
 * himself. Osiris proper stays on the front and at the gate
 * doing his job, byte-unchanged; not one of his files was
 * touched to make this set (the grade read the matted
 * assets and wrote its own copies — the sources' checksums
 * stand as they were).
 *
 * THE COLORIZATION: the deck's black / gold / red
 * cybernetic Egyptian register, carried in the pixels — a
 * split tone (shadows toward deep blue steel, highlights
 * toward hot gold) with the saturation shaped the same way:
 * the gold of the regalia saturates hotter, the red accents
 * deepen, and everything else cools toward steel. Same
 * frames, same durations, same geometry, same mouth — the
 * figure's own pixels re-colored, nothing redrawn, nothing
 * generated. The alpha of every frame is the seat's own,
 * carried byte-for-byte: over the transparency the deck's
 * rain falls behind him exactly as it falls behind the
 * seat.
 *
 * THE PERSON IS K30: this record names him, and every label
 * the box figure carries reads K30 / King Zero. His speech
 * and identity stay his own — his speaker directive and his
 * own voice, wired in the stage as they were (addressee.ts,
 * edgeTts.server.ts); he never names himself Osiris and
 * does not take Osiris's speaker identity. The animation
 * road is Osiris's; the person in the box is K30.
 */
import type { KingPresenceKind } from "./kingZeroPresence";

export const K30_CYBER_STILL = "/augie-presence/cyber/still-matted.webp";

/**
 * The standing states ride the matted animated WebPs, the
 * seat's image road (presenceState.ts) — recolorized. The
 * listening face is the seat's waiting face (its working
 * image), the seat's own pairing.
 */
export const K30_CYBER_ASSETS: Record<KingPresenceKind, { image: string; label: string }> = {
  idle: { image: "/augie-presence/cyber/idle.webp", label: "standing" },
  listening: { image: "/augie-presence/cyber/working.webp", label: "listening" },
  working: { image: "/augie-presence/cyber/working.webp", label: "working" },
  speaking: { image: "/augie-presence/cyber/speaking.webp", label: "speaking" },
  milestone: { image: "/augie-presence/cyber/milestone.webp", label: "done" },
};

/**
 * The speaking face rides sprite sheets on a canvas — the
 * seat's drive (mattedSpeaking.ts), the same geometry, the
 * recolorized sheets: 250 frames of the seat's own talking
 * clip, cut out of their ground and re-colored, steered by
 * the speech sync (speechSync.ts) exactly as the seat's are.
 */
export const K30_SPEAKING_SHEET_URLS: readonly string[] = [
  "/augie-presence/cyber/speaking-sheet-0.webp",
  "/augie-presence/cyber/speaking-sheet-1.webp",
  "/augie-presence/cyber/speaking-sheet-2.webp",
  "/augie-presence/cyber/speaking-sheet-3.webp",
  "/augie-presence/cyber/speaking-sheet-4.webp",
];
