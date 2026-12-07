import { useEffect, useRef, useState } from "react";
import type { AvatarState } from "./AvatarBridge";
import {
  MILESTONE_FLASH_MS,
  PRESENCE_ASSETS,
  PRESENCE_POSTER,
  presenceKindFor,
} from "./presenceState";
import { useOsirisLook } from "./useOsirisLook";
import { osirisBreathCycleMs } from "./osirisLook";

/**
 * THE IDLE LIFE'S BREATH AND AURA (Part I, owner order
 * 2026-12-07): a breath — the figure's scale rising and
 * falling by a breath's measure (1 → 1.012, never more) —
 * and the aura's shimmer behind him, each on its own
 * re-drawn cycle so no loop repeats for the eye to learn.
 * Amplitudes are a pharaoh's: dignified, barely-there.
 * Reduced motion stands both down. The clip's own life
 * (his blinking, his turns inside the frame) is untouched —
 * this layer rides the disc, never the picture in it, so
 * his form, proportions, and look do not change.
 */
function useIdleLife(): { breath: number; aura: number } {
  const [phase, setPhase] = useState({ breath: 1, aura: 0.14 });
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let cycleStart = performance.now();
    let cycleMs = osirisBreathCycleMs();
    const tick = (now: number) => {
      const t = (now - cycleStart) / cycleMs;
      if (t >= 1) {
        cycleStart = now;
        cycleMs = osirisBreathCycleMs();
      }
      const wave = Math.sin(Math.min(t, 1) * Math.PI * 2);
      setPhase({
        breath: 1 + 0.012 * (0.5 + 0.5 * wave),
        aura: 0.14 + 0.07 * (0.5 + 0.5 * Math.sin(Math.min(t, 1) * Math.PI * 2 + 1.3)),
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return phase;
}

/**
 * OSIRIS IN THE PANEL (owner orders 2026-11-22): the chat panel's
 * round face is OSIRIS — the construct — shown at a size the Captain
 * can actually SEE working, captioned OSIRIS, not a tiny icon. The
 * size itself lives in the stylesheet (104px in the full box, 84px
 * on the phone, 64px minimized — an earlier 3rem override silently
 * shrank him back down, and his eye-check caught it). HIS GROUND IS
 * BLACK (owner eye-check 2026-11-22): the clips and the poster in
 * public/augie-presence were re-rendered onto black — "Osiris
 * shouldn't have a white background" — and the frame's own ground
 * is the same black. The clip is chosen by presenceKindFor from the
 * stage's real signals, and the milestone face appears only in the
 * brief window after a thinking cycle actually completes (THINKING
 * leaving the bridge state). The construct's full presence stands
 * on the stage in his own box; this is his face in the panel, at
 * the head of the rail, working.
 */
export function AugiePresence({
  ready,
  avatarState,
  voiceListening,
  acting,
  captioned = true,
}: {
  ready: boolean;
  avatarState: AvatarState;
  voiceListening: boolean;
  acting: boolean;
  /**
   * THE NAME LABEL IS GONE (owner order 2026-11-24 ~10:40 EST —
   * the clean-screen round): "you don't even need to put his name
   * there. I know who Osiris is." The chat box passes
   * captioned={false}; the face stands alone, no caption under it.
   */
  captioned?: boolean;
}) {
  const [milestone, setMilestone] = useState(false);
  const previousState = useRef<AvatarState>(avatarState);

  useEffect(() => {
    const was = previousState.current;
    previousState.current = avatarState;
    if (was !== "THINKING" || avatarState === "THINKING") return;
    // A thinking cycle just completed — flash the milestone face,
    // then fall back to whatever Augie is doing now.
    setMilestone(true);
    const timer = window.setTimeout(() => setMilestone(false), MILESTONE_FLASH_MS);
    return () => window.clearTimeout(timer);
  }, [avatarState]);

  const kind = presenceKindFor({
    ready,
    avatarState,
    voiceListening,
    acting,
    milestone,
  });
  const asset = PRESENCE_ASSETS[kind];

  // MAXIMUM IDLE LIFE (Part I): his gaze travels in every
  // direction on a varied clock, his head tilts on a slower
  // unrelated clock, he breathes, and his aura shimmers —
  // all randomized, none of it a loop. While he speaks he
  // holds center, as ever. The motion rides the disc's
  // transform; his picture, form, and anchor never change.
  const look = useOsirisLook(true, avatarState === "SPEAKING");
  const idle = useIdleLife();

  return (
    <div className="osiris-presence">
      <div
        className="augie-presence__aura"
        aria-hidden="true"
        style={{ opacity: idle.aura }}
      />
      <div
        className="augie-presence"
        data-presence={kind}
        role="img"
        aria-label={`Osiris — the construct, ${asset.label}`}
        title={`Osiris — the construct, ${asset.label}`}
        style={{
          transform: `${look.transform} scale(${idle.breath.toFixed(4)})`,
          transition: `transform ${look.transitionMs}ms cubic-bezier(0.22, 0.8, 0.3, 1)`,
        }}
      >
        <video
          key={asset.video}
          className="augie-presence__video"
          src={asset.video}
          poster={PRESENCE_POSTER}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
      </div>
      {captioned && (
        <span className="osiris-presence__caption" aria-hidden="true">
          Osiris
        </span>
      )}
    </div>
  );
}
