/**
 * OSIRIS'S CAMERA — the window (owner orders 2026-12-01; the
 * law lives in osirisCamera.ts). Osiris's eye on this machine:
 * the room's USB webcam (Logitech C920). The feed is borrowed
 * from the stage's sensor camera when that stream is already
 * live (one device, one capture — never opened twice); when
 * it is not, the window opens its own capture and closes it
 * the moment the eye sleeps, darkens, or the window closes.
 *
 * He looks for the Captain and looks at him: the bundled
 * FaceLandmarker (local, offline — the same model Pulse runs)
 * finds his face, and the VIEW moves to keep him framed
 * (osirisCamera.ts: framingFor). The device itself never
 * moves — the C920 is fixed, and this window says so.
 *
 * NOTHING IS RECORDED. Frames are read in memory to find his
 * face; no frame is stored, no clip is kept, nothing leaves
 * the machine. Going dark stops the capture outright and
 * purges even the live framing state (the purge below), and
 * the window goes quiet with it — no interruption, by his
 * standing rule.
 */
import { useEffect, useRef, useState } from "react";
import { FloatingWindow } from "./FloatingWindow";
import { DEFAULT_MEDIAPIPE_WASM_ROOT } from "../sensors";
import { FACE_LANDMARKER_MODEL_URL } from "../PulseWindow";
import {
  cameraWatchers,
  framingFor,
  type CameraMode,
  type FaceFrame,
} from "../osirisCamera";

type Detector = {
  detectForVideo: (
    video: HTMLVideoElement,
    timestamp: number,
  ) => { faceLandmarks?: { x: number; y: number }[][] };
  close: () => void;
};

async function loadFaceDetector(): Promise<Detector> {
  const { FilesetResolver, FaceLandmarker } = await import("@mediapipe/tasks-vision");
  const fileset = await FilesetResolver.forVisionTasks(DEFAULT_MEDIAPIPE_WASM_ROOT);
  const make = (delegate: "GPU" | "CPU") =>
    FaceLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: FACE_LANDMARKER_MODEL_URL, delegate },
      runningMode: "VIDEO",
      numFaces: 1,
    }) as unknown as Promise<Detector>;
  try {
    return await make("GPU");
  } catch {
    return await make("CPU");
  }
}

/** A face's frame from a landmark set's extent — mirrored into display coordinates. */
function faceFrameFrom(
  landmarks: { x: number; y: number }[],
): FaceFrame | null {
  if (!landmarks.length) return null;
  let minX = 1;
  let minY = 1;
  let maxX = 0;
  let maxY = 0;
  for (const p of landmarks) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  const w = maxX - minX;
  const h = maxY - minY;
  if (w < 0.03 || h < 0.03) return null;
  // The view is mirrored (self-view), so the display center is 1 − raw.
  return { cx: 1 - (minX + maxX) / 2, cy: (minY + maxY) / 2, w };
}

type FeedStatus = "off" | "starting" | "searching" | "locked" | "unavailable";

export function OsirisCameraWindow({
  mode,
  montuExtended,
  montuWatching,
  sharedStream,
  onClose,
  onWake,
  onSleep,
  onToggleMontu,
}: {
  /** The camera's law, held by the stage (osirisCamera.ts). */
  mode: CameraMode;
  /** The Captain has extended camera permission to Montu. */
  montuExtended: boolean;
  /** Montu holds the call right now, under that extension. */
  montuWatching: boolean;
  /** The stage sensor camera's stream, when it is already live. */
  sharedStream: () => MediaStream | null;
  onClose: () => void;
  onWake: () => void;
  onSleep: () => void;
  onToggleMontu: () => void;
}) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const feedRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const ownStreamRef = useRef<MediaStream | null>(null);
  const borrowedRef = useRef(false);
  const faceRef = useRef<FaceFrame | null>(null);
  const statusRef = useRef<FeedStatus>("off");
  const [status, setStatus] = useState<FeedStatus>("off");
  const [feedSource, setFeedSource] = useState<"shared" | "own" | null>(null);

  const setStatusBoth = (next: FeedStatus) => {
    if (statusRef.current === next) return;
    statusRef.current = next;
    setStatus(next);
  };

  useEffect(() => {
    if (mode !== "awake") {
      // ASLEEP — and GOING DARK, which is stronger: the capture
      // stops outright and the live state is PURGED (no face,
      // no framing, no frame kept anywhere — there is no
      // history to purge because nothing is ever recorded).
      faceRef.current = null;
      if (feedRef.current) feedRef.current.style.transform = "";
      if (videoRef.current) videoRef.current.srcObject = null;
      if (ownStreamRef.current) {
        ownStreamRef.current.getTracks().forEach((t) => t.stop());
        ownStreamRef.current = null;
      }
      borrowedRef.current = false;
      setFeedSource(null);
      setStatusBoth("off");
      return;
    }
    let disposed = false;
    let detector: Detector | null = null;
    let interval = 0;
    setStatusBoth("starting");
    const start = async () => {
      const video = videoRef.current;
      if (!video) return;
      let stream = sharedStream();
      if (stream) {
        borrowedRef.current = true;
        setFeedSource("shared");
      } else {
        if (!navigator.mediaDevices?.getUserMedia) {
          setStatusBoth("unavailable");
          return;
        }
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { width: 1280, height: 720 },
          });
        } catch {
          if (!disposed) setStatusBoth("unavailable");
          return;
        }
        if (disposed) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        ownStreamRef.current = stream;
        setFeedSource("own");
      }
      video.srcObject = stream;
      try {
        await video.play();
      } catch {
        // autoplay policies: the stream still attaches; detection guards on readyState
      }
      try {
        detector = await loadFaceDetector();
      } catch {
        detector = null; // no tracker: the eye still sees, unframed
      }
      if (disposed) {
        detector?.close();
        return;
      }
      setStatusBoth("searching");
      let lastVideoTime = -1;
      interval = window.setInterval(() => {
        const frame = frameRef.current;
        const feed = feedRef.current;
        if (!frame || !feed || !videoRef.current) return;
        let found: FaceFrame | null = null;
        if (
          detector &&
          videoRef.current.readyState >= 2 &&
          videoRef.current.currentTime !== lastVideoTime
        ) {
          lastVideoTime = videoRef.current.currentTime;
          try {
            const res = detector.detectForVideo(videoRef.current, performance.now());
            const landmarks = res.faceLandmarks?.[0];
            if (landmarks) found = faceFrameFrom(landmarks);
          } catch {
            found = null;
          }
        }
        if (found) {
          // Ease the view onto him — the look is a motion, not a jump.
          const prev = faceRef.current;
          faceRef.current = prev
            ? {
                cx: prev.cx + (found.cx - prev.cx) * 0.35,
                cy: prev.cy + (found.cy - prev.cy) * 0.35,
                w: prev.w + (found.w - prev.w) * 0.35,
              }
            : found;
          setStatusBoth("locked");
        } else {
          if (faceRef.current) faceRef.current = null;
          setStatusBoth("searching");
        }
        const framing = framingFor(faceRef.current, frame.clientWidth, frame.clientHeight);
        // Looking for him: a slow drift across the room until he is found.
        const drift = faceRef.current
          ? 0
          : Math.sin(performance.now() / 1400) * 12;
        const scale = faceRef.current ? framing.scale : 1.06;
        feed.style.transformOrigin = `${framing.originX}% ${framing.originY}%`;
        feed.style.transform = `translate(${framing.tx + drift}px, ${framing.ty}px) scale(${scale})`;
      }, 120);
    };
    void start();
    return () => {
      disposed = true;
      window.clearInterval(interval);
      detector?.close();
      if (videoRef.current) videoRef.current.srcObject = null;
      if (ownStreamRef.current) {
        ownStreamRef.current.getTracks().forEach((t) => t.stop());
        ownStreamRef.current = null;
      }
      borrowedRef.current = false;
      faceRef.current = null;
    };
    // sharedStream is a stage getter, stable enough for the mode's life.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const watchers = cameraWatchers(montuExtended);

  return (
    <FloatingWindow fitContentHeight
      id="osiris-camera"
      title="Osiris's Camera — the room's eye"
      onClose={onClose}
      initialWidth={500}
      initialHeight={470}
    >
      <div className="osiris-camera">
        <div className="osiris-camera__viewport" ref={frameRef}>
          {mode === "awake" && (
            <div className="osiris-camera__feed" ref={feedRef}>
              <video
                ref={videoRef}
                className="osiris-camera__video"
                autoPlay
                playsInline
                muted
                aria-label="The room camera's view, as Osiris sees it"
              />
            </div>
          )}
          {mode === "asleep" && (
            <div className="osiris-camera__plate">
              <p className="osiris-camera__plate-title">The camera sleeps.</p>
              <p>
                Say <strong>“Osiris awaken”</strong> — or press Wake — and Osiris
                opens his eye and looks for you.
              </p>
            </div>
          )}
          {mode === "dark" && (
            <div className="osiris-camera__plate osiris-camera__plate--dark">
              <p className="osiris-camera__plate-title">GOING DARK</p>
              <p>
                The camera does not see you. Nothing is captured and nothing is
                kept. Only an emergency for Khadija or the business breaks it —
                say <strong>“wake up”</strong> to end it.
              </p>
            </div>
          )}
          {mode === "awake" && status === "unavailable" && (
            <div className="osiris-camera__plate">
              <p className="osiris-camera__plate-title">No camera is reachable.</p>
              <p>The browser could not open the room's camera.</p>
            </div>
          )}
        </div>
        {mode === "awake" && (
          <p className="osiris-camera__status" role="status">
            {status === "locked"
              ? "I have you, Captain."
              : status === "starting"
                ? "Opening the eye…"
                : status === "unavailable"
                  ? "The eye cannot open."
                  : "Looking for you…"}
            {feedSource === "shared"
              ? " Feed: the stage's sensor camera, shared."
              : feedSource === "own"
                ? " Feed: Osiris's own capture of the C920."
                : ""}
          </p>
        )}
        <p className="osiris-camera__access">
          Watching: {watchers.includes("montu") ? "Osiris · Montu" : "Osiris"}
          {montuExtended
            ? montuWatching
              ? " — Montu holds the call; he is watching now, by your word."
              : " — Montu's permission stands by your word."
            : " — Montu has no camera permission. Only your word extends it."}
        </p>
        {mode !== "dark" && (
          <div className="osiris-camera__controls">
            {mode === "asleep" && (
              <button type="button" onClick={onWake}>
                Wake the camera
              </button>
            )}
            {mode === "awake" && (
              <button type="button" onClick={onSleep}>
                Put the camera to sleep
              </button>
            )}
            <button type="button" onClick={onToggleMontu} aria-pressed={montuExtended}>
              {montuExtended ? "Revoke Montu" : "Extend to Montu"}
            </button>
          </div>
        )}
        <p className="osiris-camera__note">
          The C920 is a fixed camera — it cannot physically turn. Osiris moves
          the view: he finds your face and keeps it framed. Nothing is recorded;
          frames are read in memory only and never stored or sent anywhere.
        </p>
      </div>
    </FloatingWindow>
  );
}
