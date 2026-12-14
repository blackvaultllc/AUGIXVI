import { useEffect, useRef, useState } from "react";
import type { AvatarBridge, AvatarState } from "./AvatarBridge";
import {
  MILESTONE_FLASH_MS,
  PRESENCE_ASSETS,
  presenceKindFor,
} from "./presenceState";
import {
  SPEAKING_CLIP_DURATION,
  SPEAKING_CLIP_FPS,
  SPEAKING_CLIP_OPENNESS,
} from "./speakingClipProfile";
import {
  SPEAKING_FRAME_HEIGHT,
  SPEAKING_FRAME_WIDTH,
  SPEAKING_SHEET_URLS,
  speakingFrameSource,
} from "./mattedSpeaking";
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
 *
 * THE LIVING LAYER (owner order 2026-12-14 ~14:15 CST —
 * "keep the robe and no face as the look — what I need is
 * the animation: a living, moving body, and when speaking
 * happens, a small red light within the mouth area of the
 * shadow that talks"): the still law above stands for the
 * DISC — the container still carries no transform and the
 * seat never wanders — and inside it the FIGURE now lives:
 * on the seat render only (the one that carries the bridge;
 * the panel face keeps its standing stills), the figure
 * layer breathes and sways slow under an rAF drive, and a
 * small deep-red light stands in the face shadow where the
 * mouth would be — near-dark at rest, lighting and pulsing
 * with the bridge's measured speechLevel while he speaks,
 * the same signal the speaking frames ride, so the shadow
 * itself speaks. No mouth is drawn: a light, not a shape —
 * the 2026-12-11 rejection was of a drawn mouth layer, and
 * none stands here either. Under prefers-reduced-motion
 * the figure stands still and the light rests faint.
 *
 * THE SEAT IN THE RAIN (owner order 2026-12-14 14:54 CST):
 * the disc itself is GONE from the seat render — the
 * 2026-12-10 still law above is superseded insofar as the
 * disc it governed is removed. The seat's media wear an
 * edge-fade mask (command-deck-stage.css) so the opaque
 * portrait's dark ground melts into the stage's rain; the
 * mouth light stands at the face void's measured center
 * (48% / 30% standing, 52% / 31% speaking — the voids
 * measured in the assets themselves); the head carries a
 * layered pivot motion (the flat assets cannot separate
 * it — layering, not re-rendering); and on the bridge's
 * real enact states the figure leans into the act while
 * the staff's tip flares gold over the portrait's own sun.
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
/** The mouth light's resting ember (the living layer,
 *  2026-12-14): near-dark in the shadow until the voice
 *  raises it. */
const MOUTH_GLOW_REST_OPACITY = 0.1;
/** The figure's breath beat — the living emblem's own
 *  period, carried to the body. */
const FIGURE_BREATH_PERIOD_MS = 6000;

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

  // THE MATTED FIGURE (owner order 2026-12-11 ~10:00 CST —
  // the command deck format: "the Matrix inside Osiris's own
  // container box"): his clips stood on baked black, so his
  // box read black though it carries no ground of its own.
  // The clips are now CUT OUT of the black — the matting road
  // proven on Ma'at's milestone clip: every frame's ground
  // became alpha, the figure's own pixels untouched (his
  // face, his mouth, his eyes exactly as the clips carried
  // them — the speaking clip's motion is the same motion,
  // only its ground changed). The standing states ride
  // animated WebP (matted/, presenceState.ts's image road);
  // the seat's speaking face rides the sprite sheets
  // (mattedSpeaking.ts) on a canvas, so the speech sync below
  // steers the matted frames with the same plan that steered
  // the video. Over the transparency, the stage's ONE rain
  // falls inside his box behind and around him — the same
  // canvas, the same streams, continuous across the box's
  // edge (the standing one-rain law of the seat).
  //
  // THE OVERLAY IS STILL GONE (owner field report 2026-12-11
  // ~02:40 CST — the drawn mouth layer was rejected outright):
  // no drawn or overlaid mouth stands on this face in any
  // state, at any size, ever. The mouth that moves is the
  // picture's own, in the matted frames as in the clip.

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [sheetLive, setSheetLive] = useState(false);

  // THE SPEECH SYNC — THE MATTED FRAMES RIDE THE LINE (owner
  // verdict 2026-12-11 ~06:59 CST — "it opens great, just
  // needs to sync more when he is talking"): the drive the
  // video element rode, carried to the canvas. speechSync.ts
  // still decides — the envelope at the audio element's own
  // clock, silence parking the phase on the nearest
  // closed-mouth frame, speech advancing the phase at the
  // energy's pace — and the canvas draws the frame the plan's
  // phase names. Drawing is the cheap road the phone asked
  // for (the fbc7955 smoothness pass): one drawImage when the
  // frame index changes, nothing written to any media
  // pipeline, no decoder in the loop. No sync published (the
  // engine road) — the phase free-runs at the clip's own
  // pace, as it always has. Until the first sheet frame
  // draws, the free-running matted image stands under the
  // canvas; the moment a sheet frame lands, it steps aside.
  useEffect(() => {
    if (kind !== "speaking" || !bridge) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const sheets = loadSpeakingSheets();
    let raf = 0;
    let last = performance.now();
    let phase: number | null = null;
    let drawnFrame = -1;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const now = performance.now();
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      const sync = bridge.getSpeechSync();
      if (sync) {
        const t = sync.clock();
        if (t < 0) return;
        if (phase === null) phase = 0;
        const plan = planSpeechSync({
          level: envelopeLevelAt(sync.envelope, t),
          clipTime: phase,
          dt,
          phase,
        });
        phase = plan.phase;
      } else {
        if (phase === null) phase = 0;
        phase = (phase + dt) % SPEAKING_CLIP_DURATION;
      }
      const frame =
        Math.floor(phase * SPEAKING_CLIP_FPS) % SPEAKING_CLIP_OPENNESS.length;
      if (frame === drawnFrame) return;
      drawnFrame = frame;
      canvas.dataset.clipFrame = String(frame);
      let ctx: CanvasRenderingContext2D | null = null;
      try {
        ctx = canvas.getContext("2d");
      } catch {
        /* a surface with no 2d road keeps the standing image */
      }
      if (!ctx) return;
      const { sheet, sx, sy } = speakingFrameSource(frame);
      const img = sheets[sheet];
      if (!img || !img.complete || img.naturalWidth === 0) return;
      ctx.clearRect(0, 0, SPEAKING_FRAME_WIDTH, SPEAKING_FRAME_HEIGHT);
      ctx.drawImage(
        img,
        sx,
        sy,
        SPEAKING_FRAME_WIDTH,
        SPEAKING_FRAME_HEIGHT,
        0,
        0,
        SPEAKING_FRAME_WIDTH,
        SPEAKING_FRAME_HEIGHT,
      );
      setSheetLive(true);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [kind, bridge]);

  // HIS PRIORITY OVER THE RAIN (the standing law of
  // rainPriority.ts): while the figure is in real motion the
  // rain yields, so the frame's budget is his first. The
  // stage seat — the render that carries the bridge — holds
  // it for exactly his speaking span; the panel and gate
  // faces (no bridge) never hold it.
  useEffect(() => {
    if (kind !== "speaking" || !bridge) return;
    return holdRainPriority();
  }, [kind, bridge]);

  // THE LIVING LAYER'S DRIVE (owner order 2026-12-14 ~14:15
  // CST — see the header): the seat render only. One rAF
  // loop, the KingEmblem pattern: the level settles toward
  // the bridge's measured speechLevel (quick to rise with
  // the speech, slower to fall), the figure breathes and
  // sways on that same clock, and the mouth light's opacity
  // and scale map from the level. At rest the level is 0 —
  // the figure keeps its slow breath and the light stands
  // at its faint ember. Nothing is invented from a timer
  // alone: no voice, no light.
  const figureRef = useRef<HTMLDivElement | null>(null);
  const mouthGlowRef = useRef<HTMLDivElement | null>(null);
  const staffFlareRef = useRef<HTMLDivElement | null>(null);
  const kindRef = useRef(kind);
  kindRef.current = kind;
  const bridgeRef = useRef(bridge);
  bridgeRef.current = bridge;
  const stateRef = useRef(avatarState);
  stateRef.current = avatarState;
  const actingRef = useRef(acting);
  actingRef.current = acting;

  useEffect(() => {
    if (!bridge) return;
    const figure = figureRef.current;
    const glow = mouthGlowRef.current;
    if (!figure || !glow) return;
    const flare = staffFlareRef.current;
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      // Reduced motion: the figure stands still in the
      // rain; the light rests at its faint ember, speaking
      // or not; no gesture, no flare, no head motion.
      glow.style.opacity = String(MOUTH_GLOW_REST_OPACITY);
      if (flare) flare.style.opacity = "0";
      return;
    }
    let raf = 0;
    let level = 0; // the smoothed voice level, 0..1
    let gest = 0; // the enact gesture's envelope, 0..1
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      const target =
        kindRef.current === "speaking" && bridgeRef.current
          ? Math.max(0, Math.min(1, bridgeRef.current.speechLevel))
          : 0;
      const rate = target > level ? 0.35 : 0.08;
      level += (target - level) * Math.min(1, rate * (dt / 16.7));

      // THE ENACT GESTURE (owner order 2026-12-14 14:54
      // CST): the envelope rises only on the bridge's real
      // states — he is speaking a result into effect (the
      // speaking kind with a live level), he is about to
      // act (a thinking cycle standing), he is acting (the
      // making kind), or a completion has just landed (the
      // milestone kind). Nothing fires it from a timer; at
      // rest it settles back to the breathing idle.
      const gestTarget =
        (kindRef.current === "speaking" && level > 0.2) ||
        stateRef.current === "THINKING" ||
        actingRef.current ||
        kindRef.current === "milestone"
          ? 1
          : 0;
      const gestRate = gestTarget > gest ? 0.22 : 0.045;
      gest += (gestTarget - gest) * Math.min(1, gestRate * (dt / 16.7));

      const breath = Math.sin((now / FIGURE_BREATH_PERIOD_MS) * Math.PI * 2);
      const sway =
        Math.sin((now / (FIGURE_BREATH_PERIOD_MS * 1.7)) * Math.PI * 2);
      // A living body, kept small: a breath's rise, a slow
      // sway, and a touch more presence while he speaks.
      // The base scale (1.02) keeps the sway from ever
      // baring the frame's edge. The gesture leans him
      // into the act: a rise, a forward lean, a raise.
      const scale = 1.02 + breath * 0.006 + level * 0.012 + gest * 0.015;
      figure.style.transform =
        `translate(${(sway * 0.45).toFixed(3)}%, ${(breath * 0.35 - gest * 1.2).toFixed(3)}%) ` +
        `rotate(${(sway * 0.35 - gest * 0.9).toFixed(3)}deg) scale(${scale.toFixed(4)})`;

      // THE HEAD'S OWN LIFE (same order): the flat assets
      // cannot separate the head, so the head's motion is
      // a LAYERED motion — the media itself turns on a
      // pivot weighted at the head's height (22% of the
      // box, where the hood stands), a slow living turn
      // out of phase with the body's sway, a small nod
      // riding the voice while he speaks, and a raise
      // inside the gesture. It is layering over the
      // portrait, not a re-rendering of it.
      const media = figure.querySelector<HTMLElement>(
        ".augie-presence__canvas, .augie-presence__image",
      );
      if (media) {
        const headTurn =
          Math.sin(now / 2600) * 0.7 +
          level * Math.sin(now / 190) * 0.45 -
          gest * 1.4;
        media.style.transformOrigin = "50% 22%";
        media.style.transform = `rotate(${headTurn.toFixed(3)}deg)`;
      }

      const glowDrive = Math.max(level, gest * 0.85);
      const glowScale = 0.75 + glowDrive * 0.6;
      glow.style.opacity = (
        MOUTH_GLOW_REST_OPACITY +
        (1 - MOUTH_GLOW_REST_OPACITY) * glowDrive
      ).toFixed(3);
      glow.style.transform = `translate(-50%, -50%) scale(${glowScale.toFixed(3)})`;

      // THE STAFF'S FLARE rides the gesture: it kindles as
      // the envelope rises, sweeps a small arc at the
      // gesture's height (the sweep is the envelope's own
      // shape — sin of its rise — not a separate clock),
      // and dies back to nothing as he settles.
      if (flare) {
        const sweep = Math.sin(Math.min(1, gest) * Math.PI);
        flare.style.opacity = (gest * (0.55 + level * 0.45)).toFixed(3);
        flare.style.transform =
          `translate(-50%, -50%) ` +
          `translate(${(sweep * 3.5).toFixed(3)}%, ${(-sweep * 2.5).toFixed(3)}%) ` +
          `scale(${(0.8 + gest * 0.35 + level * 0.15).toFixed(3)})`;
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [bridge]);

  const seatSpeaking = kind === "speaking" && !!bridge;

  const faceMedia = (
    <>
      {(!seatSpeaking || !sheetLive) && (
        <img
          className="augie-presence__image"
          src={asset.image}
          alt=""
          aria-hidden="true"
          draggable={false}
        />
      )}
      {seatSpeaking && (
        <canvas
          ref={canvasRef}
          className="augie-presence__canvas"
          width={SPEAKING_FRAME_WIDTH}
          height={SPEAKING_FRAME_HEIGHT}
          data-clip-frame="0"
          aria-hidden="true"
        />
      )}
    </>
  );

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
        aria-label={`King Zero — the assistant, ${asset.label}`}
        title={`King Zero — the assistant, ${asset.label}`}
      >
        {bridge ? (
          <div className="augie-presence__figure" ref={figureRef}>
            {faceMedia}
            <div
              className="augie-presence__mouth-glow"
              ref={mouthGlowRef}
              aria-hidden="true"
            />
            <div
              className="augie-presence__staff-flare"
              ref={staffFlareRef}
              aria-hidden="true"
            />
          </div>
        ) : (
          faceMedia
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

/** The speaking sheets, loaded once and kept — five images
 *  for the seat's whole life on the page. */
const speakingSheetCache: HTMLImageElement[] = [];
function loadSpeakingSheets(): HTMLImageElement[] {
  if (speakingSheetCache.length === 0 && typeof Image !== "undefined") {
    for (const url of SPEAKING_SHEET_URLS) {
      const img = new Image();
      img.src = url;
      speakingSheetCache.push(img);
    }
  }
  return speakingSheetCache;
}
