import { useEffect, useRef, useState } from "react";
import type { AvatarBridge, AvatarState } from "./AvatarBridge";
import {
  MILESTONE_FLASH_MS,
  PRESENCE_ASSETS,
  PRESENCE_POSTER,
  presenceKindFor,
} from "./presenceState";
import { envelopeLevelAt, planSpeechSync } from "./speechSync";
import { holdRainPriority } from "./rainPriority";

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
  bridge,
}: {
  ready: boolean;
  avatarState: AvatarState;
  voiceListening: boolean;
  acting: boolean;
  /**
   * THE SPEECH SYNC'S ROAD IN (owner verdict 2026-12-11
   * ~06:59 CST): the stage hands its bridge down so the
   * speaking clip can read the line's published sync (the
   * envelope and the audio element's clock) and ride it.
   * Absent — the panel face, the gate face — the clip
   * free-runs exactly as it always has.
   */
  bridge?: AvatarBridge | undefined;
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

  // THE OVERLAY IS GONE — THE CLIP'S OWN MOUTH MOVES (owner
  // field report 2026-12-11 ~02:40 CST, on the deployed
  // build: "The math you made moves by itself but it's not
  // on the avatar and it's really big and scary. It doesn't
  // match the mouth on the avatar at all."): the level-driven
  // mouth layer that stood over the old speaking clip (built
  // 2026-12-10, passes 2888098 + 1efa5ef) is REMOVED whole —
  // the element, its stylesheet block, and this drive wiring
  // with it. No drawn or overlaid mouth stands on this face
  // in any state, at any size, ever again. In its place the
  // speaking state carries a REAL TALKING CLIP: speaking.mp4
  // was regenerated from his own canonical still
  // (public/augie-presence/still.webp) by the image-to-video
  // road, so the mouth that opens and closes is the picture's
  // own — varied, uneven rhythm, small head and eye life,
  // the same face and dress, black ground. Frame audit
  // (2026-12-11, frames at 1s/3s/5s/7s): mouth parted at 1s,
  // closed through a blink at 3s, genuinely open at 5s,
  // closed at 7s; first and last frames stand in the same
  // resting pose, so the loop is seamless. The speaking kind
  // stands exactly while the say-road line sounds (the stage
  // holds SPEAKING for the audio's playing→ended span), so
  // the clip stands for exactly the line's length, as before.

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

  // THE SPEECH SYNC — THE CLIP RIDES THE LINE (owner verdict
  // 2026-12-11 ~06:59 CST — "mouth is getting there, it opens
  // great, just needs to sync more when he is talking"): while
  // the speaking face stands AND the bridge carries a sync
  // (the say road published the line's envelope and its
  // element's clock at the proven start), this loop steers
  // the clip by the plan speechSync.ts decides, every frame:
  // through the line's silent gaps the clip parks, paused, on
  // a closed-mouth frame of its own measured profile; while
  // speech sounds it plays at the envelope energy's pace, its
  // phase integrated from the audio element's own clock so
  // it never drifts ahead of or behind the words. No sync
  // (the engine road publishes none) — the clip free-runs as
  // it always has. The standing clip effect above may wake a
  // parked clip for a frame (its tap retry); this loop, which
  // runs every frame, parks it again within the frame — the
  // sync is the authority while it stands.
  useEffect(() => {
    if (kind !== "speaking" || !bridge) return;
    const el = videoRef.current;
    if (!el) return;
    let raf = 0;
    let last = performance.now();
    let phase: number | null = null;
    // THE DRIVE, TUNED FOR THE PHONE (owner field report
    // 2026-12-11 ~09:00 CST — "he's acting a little
    // glitchy"): the first drive wrote to the element every
    // frame — a fresh playbackRate on every tick, a seek and
    // a pause the instant a gap opened, a play the instant it
    // closed — and the media pipeline paid for every write:
    // the rig measured speaking at ~46fps with the sync live
    // against a clean 60 with the clip free-running. The plan
    // is unchanged (speechSync.ts decides, as before); what
    // changed is how its orders reach the element:
    //  - the rate is written only when it has genuinely moved
    //    (a 0.15 step) and never faster than a 0.15 slew per
    //    write, so the pipeline re-times in a few calm steps
    //    instead of sixty anxious ones a second;
    //  - a gap parks in two stages: the pause lands on the
    //    second silent frame (a breath shorter than that
    //    never touches the element at all), and the seek to
    //    the closed frame lands once, on the fifth, while the
    //    element already stands paused — a paused seek shows
    //    one frame; a playing seek flushes the decoder. A
    //    real gap still ends parked on the closed mouth for
    //    its whole length; the mouth still never moves while
    //    no sound leaves the device.
    let appliedRate = 1;
    let silentFrames = 0;
    let parked = false;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const now = performance.now();
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      const sync = bridge.getSpeechSync();
      if (!sync) {
        phase = null;
        silentFrames = 0;
        parked = false;
        return;
      }
      const t = sync.clock();
      if (t < 0) return;
      if (phase === null) phase = el.currentTime;
      const plan = planSpeechSync({
        level: envelopeLevelAt(sync.envelope, t),
        clipTime: el.currentTime,
        dt,
        phase,
      });
      phase = plan.phase;
      if (plan.holdAt !== null) {
        silentFrames++;
        if (silentFrames >= 2 && !el.paused) el.pause();
        if (silentFrames >= 5 && !parked) {
          parked = true;
          if (Math.abs(el.currentTime - plan.holdAt) > 0.05) {
            try {
              el.currentTime = plan.holdAt;
            } catch {
              /* a seek the surface refuses leaves the frame standing */
            }
          }
        }
        return;
      }
      silentFrames = 0;
      parked = false;
      if (plan.seekTo !== null) {
        try {
          el.currentTime = plan.seekTo;
        } catch {
          /* the rate steering below still closes the drift */
        }
      }
      if (Math.abs(plan.rate - appliedRate) >= 0.15) {
        const stepped = Math.max(
          appliedRate - 0.15,
          Math.min(appliedRate + 0.15, plan.rate),
        );
        try {
          el.playbackRate = stepped;
          appliedRate = stepped;
        } catch {
          /* an element that refuses a rate keeps its own pace */
        }
      }
      if (el.paused) {
        try {
          const attempt = el.play();
          if (attempt) attempt.catch(() => undefined);
        } catch {
          /* a refused wake leaves the poster; the next frame retries */
        }
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      try {
        el.playbackRate = 1;
      } catch {
        /* nothing to restore on a surface that refused the rate */
      }
    };
  }, [kind, bridge, asset.video]);

  // HIS PRIORITY OVER THE RAIN (the standing law of
  // rainPriority.ts, carried to the seat that now stands:
  // while the figure is in real motion the rain yields, so
  // the frame's budget is his first). Ma'at's face has held
  // this hold for her own motion since 2026-12-09; Osiris's
  // seat never took it, so while he spoke the phone rain
  // kept its full cadence and spent against his mouth. The
  // stage seat — the render that carries the bridge — now
  // holds it for exactly his speaking span; the panel and
  // gate faces (no bridge) never hold it. On the phone the
  // yield is the cadence step the standing law already
  // names (the trim's ~33ms to the ladder's 50ms); the
  // rain's design is never touched.
  useEffect(() => {
    if (kind !== "speaking" || !bridge) return;
    return holdRainPriority();
  }, [kind, bridge]);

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
      </div>
      {captioned && (
        <span className="osiris-presence__caption" aria-hidden="true">
          Osiris
        </span>
      )}
    </div>
  );
}
