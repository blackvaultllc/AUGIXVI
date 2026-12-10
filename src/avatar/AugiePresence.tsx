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
  speechLevelSource,
}: {
  ready: boolean;
  avatarState: AvatarState;
  voiceListening: boolean;
  acting: boolean;
  /**
   * THE MOUTH'S LEVEL (owner field report 2026-12-10 ~01:52
   * CST — "the voice is great but the mouth doesn't move at
   * all"): a reader for the bridge's standing speech level —
   * the measured level of the line actually sounding (the
   * analyser's RMS on the staged say road, the element-gated
   * drive on the direct road). The mouth layer below opens
   * by this level and nothing else: no level, no motion —
   * the mouth moves for exactly the audio's length because
   * the level itself lives and dies with the audio. Mounts
   * that speak no lines (the login door) pass no source and
   * his mouth there stays as the clips made it.
   */
  speechLevelSource?: (() => number) | undefined;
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
  const milestoneTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const was = previousState.current;
    previousState.current = avatarState;
    if (avatarState === "SPEAKING") {
      // SPEECH SPENDS THE FLASH (owner field report 2026-12-09
      // ~23:08 CST — the fourth report: "the voice doesn't
      // sound good... the lips don't move still. And it kind
      // of flash loops itself back. It's kind of weird."): the
      // e4f8761 timer repair made the flash always FALL, but
      // the flash still stood OVER every spoken line — armed
      // by the THINKING exit at the very moment speech began,
      // ranked above the live state, it covered the first
      // 2600ms of every reply with the mouth-closed completion
      // face, and a line whose speaking window ran shorter
      // than the flash (a short line, or a line whose engine
      // died young) NEVER showed the talking face at all —
      // then the flash stood on alone after the line ended,
      // looping its clip, and came back again on the next
      // reply: the flash loop he saw. The rig's log of three
      // live cycles (2026-12-09, fourth pass) reads the same
      // for every reply, short or long: working → speaking
      // for ~0–180ms (or not at all) → milestone for the full
      // ~2600ms → waiting. So in THIS seat the law now stands:
      // a thinking cycle that completes INTO speech is spent
      // by the speech itself — the talking face is the
      // completion's successor, no flash is armed over it, and
      // a flash still standing from a speechless completion
      // falls the moment he begins to speak. A completion
      // with NO speech (a muted line, the voice off) still
      // earns its brief flash, below.
      setMilestone(false);
      window.clearTimeout(milestoneTimer.current);
      return;
    }
    if (was !== "THINKING" || avatarState === "THINKING") return;
    // A thinking cycle just completed without speech — flash
    // the milestone face, then fall back to whatever Augie is
    // doing now.
    // THE FLASH MUST ALWAYS END (owner field report 2026-12-09
    // ~22:07 CST — "he doesn't move his lips, and he doesn't
    // have any animations"): the clear timer stands in a REF,
    // not in this effect's cleanup — the same latent pattern
    // the stage pass found and fixed in MaatPresence, standing
    // unfixed here. A state change landing inside the flash
    // window ran the cleanup, cancelled the pending clear,
    // and left the milestone face standing INDEFINITELY. Now
    // the flash is armed once and always falls.
    setMilestone(true);
    window.clearTimeout(milestoneTimer.current);
    milestoneTimer.current = window.setTimeout(
      () => setMilestone(false),
      MILESTONE_FLASH_MS,
    );
  }, [avatarState]);

  useEffect(
    () => () => window.clearTimeout(milestoneTimer.current),
    [],
  );

  const kind = presenceKindFor({
    ready,
    avatarState,
    voiceListening,
    acting,
    // The seat's own suppression, belt to the effect's braces:
    // even in the one render before the effect clears a
    // standing flash, the talking face outranks it while he
    // speaks. (presenceKindFor itself is shared with
    // MaatPresence and stands unchanged — the suppression
    // lives here, in the Osiris seat path only.)
    milestone: milestone && avatarState !== "SPEAKING",
  });
  const asset = PRESENCE_ASSETS[kind];

  // THE MOUTH THAT MOVES (owner field report 2026-12-10
  // ~01:52 CST, the fifth report on this face — "I like the
  // voice... the only thing I haven't seen is the mouth
  // moving... the mouth doesn't move at all"): the frame
  // audit of speaking.mp4 (2026-12-10, all 182 frames) found
  // what his eye reported — the clip's mouth is a closed
  // smile in every frame; its one "opening" (presenceState's
  // note) is a slight smile-parting near frame 84 that shows
  // teeth for a few frames and reads as still at face size.
  // The state path was never the fault (the rig proves the
  // speaking kind stands and the clip plays for the audio's
  // full length); the CLIP's mouth does not move. So while
  // the talking face stands, a mouth layer stands over the
  // clip's own mouth — seated on it by measurement (the
  // mouth's centroid across all 182 frames: x 217–228 of
  // 448, y 436–438 of 768 — it wanders ±1.2% while the head
  // turns, so the layer stays seated) — and opens by the
  // bridge's speech level, smoothed (fast attack, soft
  // release, the shape of speech). The level is the audio's
  // own: it rises only when sound is actually leaving the
  // device and falls to zero the moment the line ends, so
  // the mouth moves for exactly the audio's length and
  // rests closed — the clip's own smile — in every silence
  // between words. No level source, no layer's motion.
  const mouthRef = useRef<HTMLSpanElement | null>(null);
  const levelSourceRef = useRef(speechLevelSource);
  levelSourceRef.current = speechLevelSource;
  const speakingNow = kind === "speaking";
  useEffect(() => {
    if (!speakingNow) return;
    const el = mouthRef.current;
    if (!el) return;
    let raf = 0;
    let openness = 0;
    const tick = () => {
      const target = Math.max(
        0,
        Math.min(1, levelSourceRef.current?.() ?? 0),
      );
      openness += (target - openness) * (target > openness ? 0.5 : 0.25);
      if (target === 0 && openness < 0.004) openness = 0;
      el.style.transform = `translate(-50%, -50%) scaleY(${openness.toFixed(3)})`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [speakingNow]);

  // MAXIMUM IDLE LIFE (Part I): his gaze travels in every
  // direction on a varied clock, his head tilts on a slower
  // unrelated clock, he breathes, and his aura shimmers —
  // all randomized, none of it a loop. While he speaks he
  // holds center, as ever. The motion rides the disc's
  // transform; his picture, form, and anchor never change.
  const look = useOsirisLook(true, avatarState === "SPEAKING");
  const idle = useIdleLife();

  // THE CLIP MUST ACTUALLY PLAY (owner field report 2026-12-09
  // ~22:07 CST — "he doesn't have any animations"): the clips
  // themselves are sound (H.264, 24fps, 120 frames — probed),
  // and the element carries autoPlay/muted/playsInline, but
  // the JSX muted prop sets the ATTRIBUTE while iOS Safari
  // judges autoplay by the muted PROPERTY, which can stand
  // false under it — a refused autoplay leaves the poster (a
  // still) standing where the animation should be. So every
  // clip change sets the property directly and calls play()
  // on the element itself; a refusal is swallowed here (the
  // poster stands, nothing breaks) and his first touch on the
  // page retries the standing clip, the one road a refused
  // autoplay cannot refuse.
  const videoRef = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = true;
    el.defaultMuted = true;
    const tryPlay = () => {
      try {
        const attempt = el.play();
        if (attempt) attempt.catch(() => undefined);
      } catch {
        /* an engine that refuses outright keeps the poster */
      }
    };
    tryPlay();
    // THE STANDING CLIP HEALS ITSELF (owner field report
    // 2026-12-10 ~01:52 CST): a play() issued at the swap can
    // be interrupted by the incoming clip's own load — the
    // promise settles, the refusal is swallowed above, and
    // until now only his next touch retried it, so a clip
    // could stand frozen at its first frame for a whole
    // spoken line. The clip now retries itself: when its
    // data can play, and once more on a short bound if it
    // still stands paused. A clip already playing shrugs
    // both off (play() on a playing element is a no-op).
    el.addEventListener("canplay", tryPlay);
    const retry = window.setTimeout(() => {
      if (el.paused) tryPlay();
    }, 900);
    window.addEventListener("pointerdown", tryPlay);
    return () => {
      el.removeEventListener("canplay", tryPlay);
      window.clearTimeout(retry);
      window.removeEventListener("pointerdown", tryPlay);
    };
  }, [asset.video]);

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
          ref={videoRef}
          className="augie-presence__video"
          src={asset.video}
          poster={PRESENCE_POSTER}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        />
        {kind === "speaking" && (
          <span ref={mouthRef} className="augie-presence__mouth" aria-hidden="true" />
        )}
      </div>
      {captioned && (
        <span className="osiris-presence__caption" aria-hidden="true">
          Osiris
        </span>
      )}
    </div>
  );
}
