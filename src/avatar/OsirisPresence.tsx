/**
 * OSIRIS AT OVERWATCH (stage arrangement, owner order
 * 2026-12-01, from the Captain's live eye-check of the PC
 * stage): the top-left corner seat is OSIRIS's now — small,
 * minimized, overwatching — with the full animation value
 * Anubis's presence carries: a living portrait, the presence
 * ring standing around it, and the WORKING KEYBOARD typing in
 * front of him while he works (the Captain, of Anubis's:
 * "I see where the keyboard is typing in front of him. That's
 * pretty cool. I like that." — the keyboard stands here now).
 *
 * HIS FACE: his own still (public/augie-presence/still.webp —
 * the gold pharaoh mask, blue eyes), alive through
 * LivingPortrait on HIS OWN measured map (OSIRIS_FEATURES):
 * his eyes shine gold, and his blink is the binary blink —
 * four bits inside each pupil, on displays centered dead on
 * HIS grounded pupils (41.5, 45.2) / (58.4, 45.2), never on
 * Anubis's calibration (binaryBlink.ts). His face stays whole
 * and still — the life is inside the portrait, never a swing
 * of the whole face (the standing face rule).
 *
 * HIS SEAT: fixed at the top-left, the same corner his call
 * pop-up (OsirisMedallion) docks at — and the two never stand
 * together: the stage renders this overwatch seat only while
 * his call pop-up does NOT stand, so he is never duplicated.
 * Tapping is the pop-up's business; this seat is presence
 * only — no menu, no controls, nothing to move (the anchor
 * law: the gods do not move).
 */
import { OSIRIS_FEATURES, LivingPortrait } from "./LivingPortrait";
import { PresenceRing } from "./PresenceRing";
import { WorkingKeyboard } from "./WorkingKeyboard";
import { DEFAULT_MOTION_PROFILE } from "./godMotion";

export const OSIRIS_STILL_SRC = "/augie-presence/still.webp";

export function OsirisPresence({
  ready,
  speaking,
  listening,
  acting,
  atAttention = false,
}: {
  /** False until the renderer's first frame — the stage is loading. */
  ready: boolean;
  /** Osiris is speaking right now (bridge state SPEAKING, addressed to him). */
  speaking: boolean;
  /** The ear is open and the stage awaits the operator's voice. */
  listening: boolean;
  /** Augie is visibly carrying out work (thinking / presenting). */
  acting: boolean;
  /** The stage's focus is on Osiris right now — his shine rises. */
  atAttention?: boolean;
}) {
  const state = speaking
    ? "speaking"
    : listening
      ? "listening"
      : acting
        ? "working"
        : ready
          ? "overwatching"
          : "connecting";
  return (
    <div
      className={`osiris-presence${speaking ? " osiris-presence--speaking" : ""}${acting ? " osiris-presence--acting" : ""}${!ready ? " osiris-presence--connecting" : ""}`}
      role="img"
      aria-label={`Osiris — ${state}`}
      title={`Osiris — ${state} — overwatch, top-left; his call pop-up takes this corner when he is called`}
    >
      <div className="osiris-presence__halo">
        <PresenceRing ready={ready} speaking={speaking} listening={listening} acting={acting} />
        <div className="osiris-presence__face">
          <LivingPortrait
            src={OSIRIS_STILL_SRC}
            features={OSIRIS_FEATURES}
            speaking={speaking}
            imgClassName="osiris-presence__img"
            motion={DEFAULT_MOTION_PROFILE}
            binaryBlink
            attention={atAttention}
          />
        </div>
        {/* THE WORKING KEYBOARD (owner order 2026-11-28 for
            Anubis; carried to this seat by the arrangement of
            2026-12-01): while Osiris WORKS, the keyboard rises
            at the base of his face, keys lighting as if struck,
            binary streaming above it; it settles away when the
            work ends. */}
        <WorkingKeyboard active={acting} />
      </div>
    </div>
  );
}
