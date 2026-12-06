/**
 * THE GATE SNAPSHOT — the doorbell picture at the sign-in door
 * (owner orders 2026-12-06: the final spec ~15:20 CST, the
 * required step ~16:04 CST, the owner override ~16:05 CST).
 *
 * The law of this door, whole:
 *   · The legal disclosure stands at this step — the short
 *     notice and the link to the full notice — so the person
 *     reads why before any picture is taken. Taking the
 *     snapshot after seeing the notice is the consent shape.
 *   · For every account EXCEPT the owner's, the snapshot is a
 *     required step with its own button: the camera opens, the
 *     person taps "Take my snapshot", the picture is captured
 *     and submitted to the security log through the gate-log
 *     plumbing, and ONLY THEN do the email and password fields
 *     open. No snapshot, no entry. There is still no judgment
 *     in it: no voice, no badge, no ID, no pass and no fail on
 *     the face — the picture is a saved record, paired on the
 *     account for the security officer's later review.
 *   · For the owner himself (mode "owner" — his door, his
 *     seat), the step is waived: the snapshot is taken and
 *     saved as usual when the camera can give one, but it
 *     never gates him. His email and password alone open his
 *     door, camera or no camera. The waiver is his door pass
 *     and his credentials — nothing else, no other road in —
 *     and the parent's conclusion record writes his entries
 *     under it as owner entries in the security log.
 *
 * The camera is video only — no microphone is ever opened
 * here.
 */
import { useEffect, useRef, useState } from "react";
import { Camera } from "lucide-react";
import { SIGN_IN_PHOTO_NOTICE } from "./signInPhotoNotice";

type RequiredState = "starting" | "ready" | "submitted" | "denied" | "no-camera" | "unavailable";
type OwnerState = "requesting" | "taken" | "denied" | "no-camera" | "unavailable";

function cameraSupported(): boolean {
  return typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
}

/** Wait until the video carries a real frame, or the deadline passes. */
async function waitForFrame(video: HTMLVideoElement | null, deadlineMs: number): Promise<boolean> {
  const deadline = Date.now() + deadlineMs;
  while (Date.now() < deadline) {
    if (video && video.videoWidth > 0 && video.readyState >= 2) return true;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  return Boolean(video && video.videoWidth > 0);
}

/** Draw the video's current frame to a JPEG blob, or null when there is no frame to take. */
async function captureFrame(video: HTMLVideoElement | null): Promise<Blob | null> {
  if (!video || video.videoWidth === 0) return null;
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
}

export function GateSnapshot({
  mode,
  onSnapshot,
  onSubmitted,
  onSettled,
}: {
  /**
   * "required" — the snapshot gates the credential fields
   * (every account but the owner's). "owner" — the owner's
   * own door: capture as usual, bar nothing.
   */
  mode: "required" | "owner";
  /** The one snapshot frame, when the camera was granted. */
  onSnapshot?: (photo: Blob) => void;
  /** Required mode: the snapshot was taken and submitted — the parent opens the fields. */
  onSubmitted?: () => void;
  /** Owner mode: called exactly once when the capture attempt has finished, picture or not. */
  onSettled?: () => void;
}) {
  const [requiredState, setRequiredState] = useState<RequiredState>(() =>
    cameraSupported() ? "starting" : "unavailable",
  );
  const [ownerState, setOwnerState] = useState<OwnerState>(() =>
    cameraSupported() ? "requesting" : "unavailable",
  );
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const photoUrlRef = useRef<string | null>(null);
  const ranRef = useRef(false);

  const releaseStream = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  useEffect(() => {
    if (ranRef.current) return;
    ranRef.current = true;
    let cancelled = false;

    if (!cameraSupported()) {
      if (mode === "owner") onSettled?.();
      return () => {
        cancelled = true;
      };
    }

    void (async () => {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      } catch (error) {
        const name = error instanceof DOMException ? error.name : "";
        const failure =
          name === "NotFoundError" || name === "OverconstrainedError" ? "no-camera" : "denied";
        if (cancelled) return;
        if (mode === "owner") {
          setOwnerState(failure);
          onSettled?.();
        } else {
          setRequiredState(failure);
        }
        return;
      }
      if (cancelled) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      try {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }
        if (mode === "required") {
          // The preview stands live; the BUTTON takes the
          // picture. Nothing is captured until the person taps.
          if (!cancelled) setRequiredState("ready");
          return;
        }
        // Owner mode: the capture runs itself, as it has since
        // the door was rebuilt — one frame, saved, done. Wait
        // for a real frame first (the lesson of 2026-11-27: a
        // snapshot taken the instant play() resolves often
        // carries no picture at all).
        await waitForFrame(videoRef.current, 2500);
        const photo = await captureFrame(videoRef.current);
        if (cancelled) return;
        if (photo) {
          onSnapshot?.(photo);
          const url = URL.createObjectURL(photo);
          photoUrlRef.current = url;
          setPhotoUrl(url);
          setOwnerState("taken");
        } else {
          setOwnerState("no-camera");
        }
        onSettled?.();
      } catch {
        if (cancelled) return;
        if (mode === "owner") {
          setOwnerState("denied");
          onSettled?.();
        } else {
          setRequiredState("denied");
        }
      } finally {
        if (mode === "owner") releaseStream();
      }
    })();

    return () => {
      cancelled = true;
      releaseStream();
      if (photoUrlRef.current) {
        URL.revokeObjectURL(photoUrlRef.current);
        photoUrlRef.current = null;
      }
    };
    // Runs once on mount by design — ranRef stands guard.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Required mode: the tap. Capture one frame and submit it. */
  const takeSnapshot = async () => {
    if (requiredState !== "ready" || capturing) return;
    setCapturing(true);
    try {
      await waitForFrame(videoRef.current, 1500);
      const photo = await captureFrame(videoRef.current);
      if (photo) {
        onSnapshot?.(photo);
        const url = URL.createObjectURL(photo);
        photoUrlRef.current = url;
        setPhotoUrl(url);
        setRequiredState("submitted");
        onSubmitted?.();
      } else {
        setRequiredState("no-camera");
      }
    } catch {
      setRequiredState("denied");
    } finally {
      setCapturing(false);
      releaseStream();
    }
  };

  const disclosure = (
    <>
      <p>{SIGN_IN_PHOTO_NOTICE.shortNotice}</p>
      <p>
        <a className="gate-check__notice-link" href={SIGN_IN_PHOTO_NOTICE.path}>
          {SIGN_IN_PHOTO_NOTICE.linkLabel}
        </a>
      </p>
    </>
  );

  if (mode === "owner") {
    return (
      <section className="gate-check" aria-label="Gate snapshot">
        <p className="gate-check__title">
          <Camera aria-hidden="true" size={15} /> Gate snapshot
        </p>
        <p>
          Before you sign in, the gate takes one picture of whoever is signing in and saves it in
          the security log. Your email and password are the door — the picture never bars it.
        </p>
        {disclosure}
        {ownerState === "requesting" && <p>Taking your picture…</p>}
        {ownerState === "taken" && (
          <p className="gate-check__named">
            Your picture was taken — it is saved with this sign-in in the security log.
          </p>
        )}
        {ownerState === "denied" && (
          <p>
            The camera was not allowed, so no picture was taken. Sign in with your email and
            password — this attempt is still written in the gate log.
          </p>
        )}
        {ownerState === "no-camera" && (
          <p>
            This device has no camera the gate can open, so no picture was taken. Sign in with your
            email and password.
          </p>
        )}
        {ownerState === "unavailable" && (
          <p>
            This browser cannot open a camera here, so no picture was taken. Sign in with your email
            and password.
          </p>
        )}
        {/* His own camera view while the picture is taken, then
            the still itself — he sees exactly what the gate saved. */}
        {photoUrl ? (
          <img className="gate-check__preview" src={photoUrl} alt="Your gate snapshot" />
        ) : (
          <video
            ref={videoRef}
            className="gate-check__preview"
            muted
            playsInline
            aria-hidden="true"
            hidden={ownerState !== "requesting"}
          />
        )}
      </section>
    );
  }

  return (
    <section className="gate-check" aria-label="Gate snapshot">
      <p className="gate-check__title">
        <Camera aria-hidden="true" size={15} /> Gate snapshot
      </p>
      {disclosure}
      {requiredState !== "submitted" &&
        requiredState !== "denied" &&
        requiredState !== "no-camera" &&
        requiredState !== "unavailable" && (
          <p>
            When you are ready, take your snapshot. Your email and password fields open once your
            snapshot is submitted.
          </p>
        )}
      {requiredState === "starting" && <p>Opening the camera…</p>}
      {requiredState === "submitted" && (
        <p className="gate-check__named">
          Your snapshot is submitted — it is saved with your account&rsquo;s security record. Sign
          in below.
        </p>
      )}
      {requiredState === "denied" && (
        <p>
          The camera was not allowed, so no snapshot could be taken. A snapshot is part of signing
          in at this door, so sign-in is not available until the camera is allowed.
        </p>
      )}
      {requiredState === "no-camera" && (
        <p>
          This device has no camera the gate can open, so no snapshot could be taken. A snapshot is
          part of signing in at this door, so sign-in is not available on this device.
        </p>
      )}
      {requiredState === "unavailable" && (
        <p>
          This browser cannot open a camera here, so no snapshot could be taken. A snapshot is part
          of signing in at this door, so sign-in is not available in this browser.
        </p>
      )}
      {photoUrl ? (
        <img className="gate-check__preview" src={photoUrl} alt="Your gate snapshot" />
      ) : (
        <video
          ref={videoRef}
          className="gate-check__preview"
          muted
          playsInline
          aria-hidden="true"
          hidden={requiredState !== "starting" && requiredState !== "ready"}
        />
      )}
      {(requiredState === "starting" || requiredState === "ready") && (
        <div className="gate-check__runbox">
          <button
            type="button"
            className="gate-check__button"
            onClick={() => void takeSnapshot()}
            disabled={requiredState !== "ready" || capturing}
          >
            {capturing ? "Taking your snapshot…" : "Take my snapshot"}
          </button>
        </div>
      )}
    </section>
  );
}
