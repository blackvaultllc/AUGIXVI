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
  SEAT_SPEAKING_FRAME_HEIGHT,
  SEAT_SPEAKING_FRAME_WIDTH,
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
 *
 * NO SHAKE WHEN HE TALKS, AND NO BLACK BOX (owner orders
 * 2026-12-14 16:09 CST, over his own phone screenshot of
 * this deck — "I don't like when it shakes when it talks"
 * and "I need it to not have that black background — I
 * need it to be in my matrix"): two laws land together.
 * (1) THE FIGURE STANDS STEADY WHILE HE SPEAKS. Every fast
 * speech-driven oscillation of the figure is REMOVED from
 * the living layer below — the speechLevel-driven head
 * jitter (the level × sin(t/190) nod) and the level's swell
 * in the figure's scale are gone. While speaking, the only
 * things that move with the voice are the mouth ember
 * light (its opacity, as before) and the staff's flare
 * (as before). The slow idle life stands untouched — the
 * 6s breath, the gentle sway, the slow head turn, and the
 * enact lean, which is a single slow settle on the
 * bridge's real states, never an oscillation. (2) THE
 * FIGURE IS THE SHADOW FORM NOW, STANDING IN THE RAIN.
 * The seat's presented figure is the shadow being of
 * public/seat-shadow-presence/ — deep shadow body, black
 * and gold, the sun-topped staff, the ember smoldering in
 * the hood's void (the face stays VOID — no face, his
 * settled law) — matted with a REAL alpha and a full
 * radial falloff baked in, so no black rectangle can stand
 * around it: the stage's rain shows through every edge.
 * The robe portrait of seat-symbol-presence/ stands whole
 * in the construct's keeping as record, unrendered from
 * this face, like every superseded layer before it. The
 * speaking sheets carry the shadow figure's ONE frame
 * (mattedSpeaking.ts): while he speaks the picture itself
 * no longer cycles — the light in the shadow talks, the
 * figure stands steady, exactly as he ordered.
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
  // THE IDLE FORM IS THE SPEAKING FORM (owner order
  // 2026-12-15 ~00:36 EST): he likes the figure as he stands
  // when he TALKS, and the at-the-laptop working form; the
  // seat is to idle in that same living talking presence —
  // mouth at rest, no speech, no speaking cycle — until the
  // owner speaks to him. So on the seat render (the one that
  // carries the bridge) the canvas stands in idle and
  // connecting too, drawing the speaking form's frame, and
  // the sync's PHASE lives in this ref across kind changes:
  // when speech ends the silence law parks the phase on the
  // nearest closed frame and the same canvas keeps drawing
  // it — one figure, one presence, idle and speaking
  // differing only in the mouth's motion and the voice. The
  // phase was local to the speaking effect before; every
  // kind change reset it, which was the snap between unlike
  // forms. Panel and gate faces (no bridge) keep their
  // standing stills, untouched.
  const phaseRef = useRef<number | null>(null);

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
    if (!bridge || (kind !== "speaking" && kind !== "idle" && kind !== "connecting")) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const sheets = loadSpeakingSheets();
    let raf = 0;
    let last = performance.now();
    let drawnFrame = -1;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const now = performance.now();
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      if (phaseRef.current === null) phaseRef.current = 0;
      let phase = phaseRef.current;
      if (kind !== "speaking") {
        // IDLE / CONNECTING: the sync is fed silence, and its
        // own law parks the phase on the nearest closed-mouth
        // frame and holds it there — the mouth at rest. No
        // envelope is read, no cycle advances; the living
        // layer below supplies the presence (breath, sway,
        // the slow head turn), exactly as it does while he
        // speaks. When speech begins, the speaking branch
        // resumes from this same parked phase.
        const plan = planSpeechSync({ level: 0, clipTime: phase, dt, phase });
        phase = plan.phase;
      } else {
        const sync = bridge.getSpeechSync();
        if (sync) {
          const t = sync.clock();
          if (t < 0) return;
          const plan = planSpeechSync({
            level: envelopeLevelAt(sync.envelope, t),
            clipTime: phase,
            dt,
            phase,
          });
          phase = plan.phase;
        } else {
          phase = (phase + dt) % SPEAKING_CLIP_DURATION;
        }
      }
      phaseRef.current = phase;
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
      const { sheet, sx, sy } = speakingFrameSource(
        frame,
        SEAT_SPEAKING_FRAME_WIDTH,
        SEAT_SPEAKING_FRAME_HEIGHT,
      );
      const img = sheets[sheet];
      if (!img || !img.complete || img.naturalWidth === 0) return;
      ctx.clearRect(0, 0, SEAT_SPEAKING_FRAME_WIDTH, SEAT_SPEAKING_FRAME_HEIGHT);
      ctx.drawImage(
        img,
        sx,
        sy,
        SEAT_SPEAKING_FRAME_WIDTH,
        SEAT_SPEAKING_FRAME_HEIGHT,
        0,
        0,
        SEAT_SPEAKING_FRAME_WIDTH,
        SEAT_SPEAKING_FRAME_HEIGHT,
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

  // THE LIVING LAYER'S DRIVE (the restored K30 form's own
  // life, as it stood before the shadow form): one rAF loop
  // — the figure breathes and sways on its own slow clock,
  // and the ENACT GESTURE's envelope rises only on the
  // bridge's real states (speaking a result with a live
  // level, a thinking cycle standing, acting, a completion
  // landed) and leans the figure into the act. NO term here
  // reads the voice level for the figure's own motion
  // (owner order 2026-12-14 16:09 CST — no shake when he
  // talks): the talking rides the speaking sheets' canvas
  // (the mouth in the sheets themselves), as the form
  // always stood. At rest the loop still runs while the
  // bridge stands — the breath never stops.
  const figureRef = useRef<HTMLDivElement | null>(null);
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
    if (!figure) return;
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      figure.style.transform = "";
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
      // A living body, kept small: a breath's rise and a
      // slow sway — the idle life only. The base scale
      // (1.02) keeps the sway from ever baring the frame's
      // edge. The gesture leans him into the act: a rise,
      // a forward lean, a raise — one slow settle on the
      // envelope, never an oscillation.
      const scale = 1.02 + breath * 0.006 + gest * 0.015;
      figure.style.transform =
        `translate(${(sway * 0.45).toFixed(3)}%, ${(breath * 0.35 - gest * 1.2).toFixed(3)}%) ` +
        `rotate(${(sway * 0.35 - gest * 0.9).toFixed(3)}deg) scale(${scale.toFixed(4)})`;

      // THE HEAD'S OWN LIFE (2026-12-14 14:54 order, as
      // amended by the 16:09 no-shake order): the flat
      // assets cannot separate the head, so the head's
      // motion is a LAYERED motion — the media itself
      // turns on a pivot weighted at the head's height
      // (22% of the box): a slow living turn out of phase
      // with the body's sway, and a raise inside the
      // gesture. No term reads the voice level: while he
      // speaks the head keeps only its slow turn.
      const media = figure.querySelector<HTMLElement>(
        ".augie-presence__canvas, .augie-presence__image",
      );
      if (media) {
        const headTurn = Math.sin(now / 2600) * 0.7 - gest * 1.4;
        media.style.transformOrigin = "50% 22%";
        media.style.transform = `rotate(${headTurn.toFixed(3)}deg)`;
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [bridge]);

  // The seat canvas stands for speaking AND for the living
  // idle (idle/connecting with the bridge) — one element
  // across the whole conversation, so no form ever swaps.
  const seatCanvas =
    !!bridge && (kind === "speaking" || kind === "idle" || kind === "connecting");

  const faceMedia = (
    <>
      {(!seatCanvas || !sheetLive) && (
        <img
          className="augie-presence__image"
          src={seatCanvas ? PRESENCE_ASSETS.speaking.image : asset.image}
          alt=""
          aria-hidden="true"
          draggable={false}
        />
      )}
      {seatCanvas && (
        <canvas
          ref={canvasRef}
          className="augie-presence__canvas"
          width={SEAT_SPEAKING_FRAME_WIDTH}
          height={SEAT_SPEAKING_FRAME_HEIGHT}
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
        aria-label={`K30 — the seat, ${asset.label}`}
        title={`K30 — the seat, ${asset.label}`}
      >
        {bridge ? (
          <div className="augie-presence__figure" ref={figureRef}>
            {faceMedia}
          </div>
        ) : (
          faceMedia
        )}
      </div>
      {captioned && (
        <span className="osiris-presence__caption" aria-hidden="true">
          K30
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
