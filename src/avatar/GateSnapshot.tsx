/**
 * THE GATE SNAPSHOT — the doorbell picture, and nothing else
 * (owner order 2026-12-06 ~15:20 CST, superseding Montu's gate
 * check on the operator door).
 *
 * The order, in his words: email and password are the door; the
 * authenticator is optional, only for people who want it; and
 * before sign-in the system takes a picture of the person and
 * SAVES it for security purposes. "I need to get inside."
 *
 * So this panel runs itself the moment the sign-in card stands:
 * it opens the camera (video only — no microphone), takes ONE
 * still frame, hands it to the parent, and releases the stream.
 * The frame rides the attempt's conclusion record into the gate
 * log, timestamp and all. There is NO judgment here: no voice,
 * no badge, no ID upload, no pass and no fail — the picture is
 * a saved record, never a check standing in front of the fields.
 * A camera that cannot open — refused, absent, unsupported —
 * changes nothing: the email and password fields stand either
 * way, and the parent's conclusion record still gets written
 * (this panel arms it when it settles, picture or no picture).
 */
import { useEffect, useRef, useState } from "react";
import { Camera } from "lucide-react";

type SnapshotState = "requesting" | "taken" | "denied" | "no-camera" | "unavailable";

function cameraSupported(): boolean {
  return typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
}

export function GateSnapshot({
  onSnapshot,
  onSettled,
}: {
  /** The one snapshot frame, when the camera was granted. */
  onSnapshot?: (photo: Blob) => void;
  /** Called exactly once when the snapshot attempt has finished — with or without a picture. */
  onSettled?: () => void;
}) {
  const [state, setState] = useState<SnapshotState>(() =>
    cameraSupported() ? "requesting" : "unavailable",
  );
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const photoUrlRef = useRef<string | null>(null);
  const ranRef = useRef(false);

  useEffect(() => {
    if (ranRef.current) return;
    ranRef.current = true;
    let cancelled = false;

    const releaseStream = () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
    };

    const settle = (next: SnapshotState) => {
      if (cancelled) return;
      setState(next);
      onSettled?.();
    };

    if (!cameraSupported()) {
      onSettled?.();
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
        settle(name === "NotFoundError" || name === "OverconstrainedError" ? "no-camera" : "denied");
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
        // Wait for a real frame before capturing — the lesson of
        // 2026-11-27: a snapshot taken the instant play() resolves
        // often carries no picture at all.
        const deadline = Date.now() + 2500;
        while (Date.now() < deadline) {
          const video = videoRef.current;
          if (video && video.videoWidth > 0 && video.readyState >= 2) break;
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
        const video = videoRef.current;
        let photo: Blob | null = null;
        if (video && video.videoWidth > 0) {
          const canvas = document.createElement("canvas");
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const context = canvas.getContext("2d");
          if (context) {
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            photo = await new Promise<Blob | null>((resolve) =>
              canvas.toBlob(resolve, "image/jpeg", 0.85),
            );
          }
        }
        if (photo) {
          onSnapshot?.(photo);
          const url = URL.createObjectURL(photo);
          photoUrlRef.current = url;
          if (!cancelled) setPhotoUrl(url);
          settle("taken");
        } else {
          settle("no-camera");
        }
      } catch {
        settle("denied");
      } finally {
        releaseStream();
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

  return (
    <section className="gate-check" aria-label="Gate snapshot">
      <p className="gate-check__title">
        <Camera aria-hidden="true" size={15} /> Gate snapshot
      </p>
      <p>
        Before you sign in, the gate takes one picture of whoever is signing in and saves it in
        the security log. Your email and password are the door — the picture never bars it.
      </p>
      {state === "requesting" && <p>Taking your picture…</p>}
      {state === "taken" && (
        <p className="gate-check__named">
          Your picture was taken — it is saved with this sign-in in the security log.
        </p>
      )}
      {state === "denied" && (
        <p>
          The camera was not allowed, so no picture was taken. Sign in with your email and
          password — this attempt is still written in the gate log.
        </p>
      )}
      {state === "no-camera" && (
        <p>
          This device has no camera the gate can open, so no picture was taken. Sign in with your
          email and password.
        </p>
      )}
      {state === "unavailable" && (
        <p>
          This browser cannot open a camera here, so no picture was taken. Sign in with your email
          and password.
        </p>
      )}
      {/* His own camera view while the picture is taken, then the
          still itself — he sees exactly what the gate saved. The
          video element always exists so the stream can attach the
          moment it is granted. */}
      {photoUrl ? (
        <img className="gate-check__preview" src={photoUrl} alt="Your gate snapshot" />
      ) : (
        <video
          ref={videoRef}
          className="gate-check__preview"
          muted
          playsInline
          aria-hidden="true"
          hidden={state !== "requesting"}
        />
      )}
    </section>
  );
}
