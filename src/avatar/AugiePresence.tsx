import { useEffect, useRef, useState } from "react";
import type { AvatarState } from "./AvatarBridge";
import {
  MILESTONE_FLASH_MS,
  PRESENCE_ASSETS,
  PRESENCE_POSTER,
  presenceKindFor,
} from "./presenceState";

/**
 * THE SEAT STANDS STILL (owner order 2026-12-10 ~22:26 CST —
 * "Why does the circle keep moving around? Stop moving the
 * circle everywhere on the screen. He needs to stay still."):
 * the disc's own transform is GONE. What rode it — the look
 * clock's gaze travel and head tilt (useOsirisLook /
 * osirisLook, Part I 2026-12-01/07), the reply gestures on
 * the same transform, the breath scale (1 → 1.012) and the
 * aura's shimmer (useIdleLife, Part I) — every one of them
 * moved or re-lit the CIRCLE, and his eye read the sum as
 * the seat wandering the screen. The container now carries
 * no transform, no transition, no animation, ever: the
 * figure stands in one place. His CLIPS keep their own life
 * — the blinking, the turns, the breath inside the frames
 * the clips were made with — untouched, exactly as he
 * ordered: it was the container's movement that died, never
 * the picture's. The aura stands at a fixed light behind
 * him (the shimmer's mean), a glow at rest. The look and
 * breath modules stand in the codebase unrendered from this
 * face, like every superseded layer before them.
 */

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
   * analyser's RMS on the staged say road, the audio's own
   * decoded envelope on the direct road). The mouth layer below opens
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
  //
  // LET HIM OPEN HIS MOUTH (owner field report 2026-12-10
  // ~22:24 CST — "You almost got the mouth right but it's
  // not really moving. He moved it just a little bit and it
  // wasn't on cue." — "His mouth hardly open — let him be
  // able to open his mouth."): two faults, both measured.
  // (1) THE DRIVE SAT AT THE FLOOR: the raw bridge level of
  // a real line — the neural Ryan greeting decoded window
  // by window (RMS × 4, the bridge's own law) — medians
  // 0.038 and reaches only p90 0.61; fed 1:1 into scaleY,
  // ordinary speech held the mouth at a few percent open.
  // The tick now SHAPES the level before it opens: a floor
  // (0.03 — the line's silences and the analyser's dust
  // read as closed), a ceiling (0.58 — the level an
  // emphasized syllable actually reaches, so peaks stand
  // FULLY open, the layer's whole 13% jaw), and a 0.75
  // gamma between them, which seats ordinary voiced speech
  // (0.13–0.21) mid-range (0.28–0.43) the way a speaking
  // mouth rides. (2) THE LAG: the attack coefficient rises
  // 0.5 → 0.85 a frame — the opening reaches its mark in
  // ~1–2 frames (~20ms), on the syllable's own onset, not
  // after it — while the release stays soft (0.18), the
  // jaw settling shut between phrases instead of snapping.
  // The layer's geometry grew with it (styles.css: 13%
  // tall, its dark core carried to 62%). On the direct
  // element road the level itself is now the audio's own
  // decoded envelope (voice.ts), so the cue it lands on is
  // the word being heard, on every road.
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
      const level = Math.max(
        0,
        Math.min(1, levelSourceRef.current?.() ?? 0),
      );
      const shaped = Math.pow(
        Math.max(0, Math.min(1, (level - 0.03) / (0.58 - 0.03))),
        0.75,
      );
      openness += (shaped - openness) * (shaped > openness ? 0.85 : 0.18);
      if (shaped === 0 && openness < 0.004) openness = 0;
      el.style.transform = `translate(-50%, -50%) scaleY(${openness.toFixed(3)})`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [speakingNow]);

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
        style={{ opacity: 0.17 }}
      />
      <div
        className="augie-presence"
        data-presence={kind}
        role="img"
        aria-label={`Osiris — the construct, ${asset.label}`}
        title={`Osiris — the construct, ${asset.label}`}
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
