import { useEffect, useRef, useState } from "react";
import type { AvatarBridge, AvatarState } from "./AvatarBridge";
import { kingPresenceKind, type KingPresenceMode } from "./kingZeroPresence";
import {
  K30_CYBER_ASSETS,
  K30_SPEAKING_SHEET_URLS,
} from "./k30CyberPresence";
import {
  SPEAKING_CLIP_DURATION,
  SPEAKING_CLIP_FPS,
  SPEAKING_CLIP_OPENNESS,
} from "./speakingClipProfile";
import {
  SPEAKING_FRAME_HEIGHT,
  SPEAKING_FRAME_WIDTH,
  speakingFrameSource,
} from "./mattedSpeaking";
import { envelopeLevelAt, planSpeechSync } from "./speechSync";
import { holdRainPriority } from "./rainPriority";

/**
 * K30 IN THE BOX — THE CYBERNETIC BUILD (owner correction,
 * voice call 2026-12-11 ~11:54 CST).
 *
 * The figure in the deck's center box is K30, and this
 * build is him: Osiris's animation road — the seat's own
 * machinery, which the owner rules flawless — carrying a
 * RE-COLORIZED copy of the seat's matted assets
 * (k30CyberPresence.ts). The generated clips that stood
 * here first glitched badly on his phone; nothing of them
 * renders in the box anymore. He stands in the same
 * circle — bare, since his word of 2026-12-11 ~13:19 CST:
 * the gold ring around it and the gold outline on it are
 * removed entirely, and no darkness is painted inside it
 * — over the deck's rain, the matted figure's alpha
 * letting the rain fall behind him, around him, and
 * through the darkness inside him exactly as it does at
 * the seat.
 *
 * THE DRIVE IS THE SEAT'S, PART FOR PART: the standing
 * states ride the matted animated WebPs; the speaking face
 * rides the sprite sheets on a canvas, steered by the
 * speech sync — the envelope at the audio element's own
 * clock, silence parking the phase on a closed-mouth
 * frame, speech advancing it at the energy's pace — and
 * while he speaks the figure holds priority over the rain.
 * The one thing that is NOT the seat's is the person: the
 * kind law is K30's (kingZeroPresence.ts) — his speaking
 * face answers HIS lines only — his labels read K30, and
 * his voice and speaker directive are his own, wired in
 * the stage. He never names himself Osiris.
 *
 * THE MILESTONE FLASH is derived the way it was for his
 * figure from the start: a thinking cycle ending into
 * rest (not into speech — speech takes the face) raises
 * the nod for a breath, the timer standing in a ref so a
 * state change inside the window can never strand it.
 */
export function KingZeroPresence({
  avatarState,
  voiceListening,
  kingSpeaking,
  mode,
  bridge,
}: {
  avatarState: AvatarState;
  voiceListening: boolean;
  /** His own line is sounding on the say road right now. */
  kingSpeaking: boolean;
  mode: KingPresenceMode;
  /**
   * The stage's bridge, handed down so the speaking face
   * can read HIS line's published sync (the envelope and
   * the audio element's clock) and ride it — the seat's
   * road in, exactly. Absent, the speaking face free-runs
   * at the clip's own pace, as the seat's does.
   */
  bridge?: AvatarBridge | undefined;
}) {
  // The milestone flash: a thinking cycle that ends into
  // rest raises the nod for a breath.
  const prevStateRef = useRef(avatarState);
  const [milestoneUntil, setMilestoneUntil] = useState(0);
  useEffect(() => {
    const prev = prevStateRef.current;
    prevStateRef.current = avatarState;
    if (prev === "THINKING" && avatarState === "IDLE") {
      setMilestoneUntil(Date.now() + 1600);
    }
  }, [avatarState]);
  const [nowTick, setNowTick] = useState(() => Date.now());
  useEffect(() => {
    if (milestoneUntil === 0) return;
    const id = setTimeout(() => setNowTick(Date.now()), milestoneUntil - Date.now() + 30);
    return () => clearTimeout(id);
  }, [milestoneUntil]);
  const milestone = milestoneUntil > nowTick && !kingSpeaking;

  const kind = kingPresenceKind({ avatarState, voiceListening, kingSpeaking, milestone });
  const asset = K30_CYBER_ASSETS[kind];

  // THE SPEECH SYNC — THE MATTED FRAMES RIDE HIS LINE:
  // the seat's canvas drive, carried whole. speechSync.ts
  // decides — the envelope at the audio element's own
  // clock, silence parking the phase on the nearest
  // closed-mouth frame, speech advancing the phase at the
  // energy's pace — and the canvas draws the frame the
  // plan's phase names, one drawImage when the frame index
  // changes. No sync published (the engine road) — the
  // phase free-runs at the clip's own pace. Until the first
  // sheet frame draws, the free-running matted image
  // stands under the canvas; the moment a frame lands, it
  // steps aside.
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [sheetLive, setSheetLive] = useState(false);

  useEffect(() => {
    if (kind !== "speaking" || !bridge) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const sheets = loadK30SpeakingSheets();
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
      canvas.dataset["clipFrame"] = String(frame);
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
  // rainPriority.ts): while the King speaks, the rain
  // yields — the counting hold stands alongside the seat's
  // own, and falls when the last holder releases.
  useEffect(() => {
    if (kind !== "speaking" || !bridge) return;
    return holdRainPriority();
  }, [kind, bridge]);

  const boxSpeaking = kind === "speaking" && !!bridge;

  return (
    <div
      className="king-zero-presence"
      data-kind={kind}
      data-mode={mode}
      role="img"
      aria-label={`K30 — King Zero, the King in the system, ${asset.label}`}
    >
      {(!boxSpeaking || !sheetLive) && (
        <img
          className="king-zero-presence__layer"
          src={asset.image}
          alt=""
          aria-hidden="true"
          draggable={false}
        />
      )}
      {boxSpeaking && (
        <canvas
          ref={canvasRef}
          className="king-zero-presence__layer"
          width={SPEAKING_FRAME_WIDTH}
          height={SPEAKING_FRAME_HEIGHT}
          data-clip-frame="0"
          aria-hidden="true"
        />
      )}
    </div>
  );
}

/** The variant's speaking sheets, loaded once and kept —
 *  five images for the figure's whole life on the page. */
const k30SheetCache: HTMLImageElement[] = [];
function loadK30SpeakingSheets(): HTMLImageElement[] {
  if (k30SheetCache.length === 0 && typeof Image !== "undefined") {
    for (const url of K30_SPEAKING_SHEET_URLS) {
      const img = new Image();
      img.src = url;
      k30SheetCache.push(img);
    }
  }
  return k30SheetCache;
}
