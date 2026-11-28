/**
 * THE PHOTO CHECK PROMPT — Anubis's occasional in-session ask
 * (owner law 2026-11-28 ~07:28 CST; the law and its bounds live
 * in photoCheck.ts).
 *
 * The card stands on the operator stage when a check is due —
 * by the standing cadence, or because a sensitive action (the
 * Personal Vault) is about to open while a check is due. It
 * asks FIRST, in plain words: what is being asked, why, and
 * that it is one picture, this once.
 *
 * PERMISSION IS ABSOLUTE, enforced here in fact:
 *   · The camera is opened ONLY inside the yes path — rendering
 *     this card, and pressing "Not now", never touch it.
 *   · A decline takes no snapshot, posts a declined record, and
 *     the session — and the sensitive action, if that is what
 *     brought the ask — carries on exactly as before. No
 *     penalty, no lockout, no suspicion.
 *   · On a yes, ONE frame is taken (the gate check's own
 *     discipline: wait for a real frame first), the stream is
 *     released the moment the picture exists, and the snapshot
 *     goes to the record. The card then says plainly what the
 *     record holds: there is no face on file to match against
 *     yet, so no match was run.
 *   · Whatever the answer, the cadence clock on this device
 *     restarts — a "no" is never chased inside the window.
 *
 * The cadence itself can be changed on this card — his three
 * values, one place (photoCheck.ts holds the setting).
 *
 * THE FIX (owner report 2026-11-28 ~10:17 CST — "when I ask the
 * system to take my picture as I'm trying to log in, it doesn't
 * take it"): the deployed build served this flow whole (the ask
 * copy and the camera call are in the served bundle), and the
 * record post was already fire-and-forget — but two defects
 * made a yes read as nothing happening from his seat:
 *   1. A completed check never SHOWED the picture. The snapshot
 *      went only to the record; the card answered with words
 *      alone, so no picture ever appeared in front of him. The
 *      taken picture now stands on the card as the confirmation.
 *   2. The frame wait was 2.5 seconds. A phone camera's cold
 *      start — low light especially — can take longer than
 *      that, and when the wait expired the card said "the
 *      camera could not open": false (it HAD opened), and
 *      final — the ask was consumed with no way to try again.
 *      The wait is longer now, the failure copy says which
 *      thing actually failed (not allowed / could not open /
 *      opened but no picture came through), and the card
 *      offers a Try again that runs the capture once more —
 *      each attempt lands in the record as its own entry,
 *      which is the honest shape of a log.
 * The record post stays fire-and-forget, and the capture no
 * longer even waits on it: a dead record road can never block
 * or swallow the picture itself.
 *
 * THE COUNTDOWN (owner order 2026-11-28 ~13:25 CST — "it
 * doesn't even give me time to angle. It was super dark. Make
 * it like a three, two, one so they could be ready"): a yes
 * used to snap the frame the instant the stream opened — no
 * time for the person to angle themselves, and the camera's
 * auto-exposure had not settled, so the frame came out dark.
 * Now, once the stream is open and the preview is standing,
 * the card counts 3 · 2 · 1 — one plain numeral a second,
 * no flashing — and the single frame is captured only when
 * the count completes. The count is part of the yes path
 * only: rendering and declining still never touch the camera.
 */
import { useEffect, useRef, useState } from "react";
import { Camera } from "lucide-react";
import {
  PHOTO_CHECK_ASK_TITLE,
  PHOTO_CHECK_CADENCE_OPTIONS,
  PHOTO_CHECK_NO_MATCH_NOTE,
  loadPhotoCheckCadenceDays,
  photoCheckAskBody,
  photoCheckCadenceWords,
  savePhotoCheckCadenceDays,
  savePhotoCheckLastAskAt,
  type PhotoCheckCadenceDays,
  type PhotoCheckOutcome,
  type PhotoCheckTrigger,
} from "./photoCheck";
import { postPhotoCheckRecord } from "./photoCheckClient";

type PromptState = "ask" | "capturing" | "completed" | "declined" | "camera-unavailable";

/**
 * Which way a yes failed, so the card can say the true thing:
 *   not-allowed    the browser refused the camera (permission)
 *   could-not-open no camera to open, or the open itself failed
 *   no-picture     the camera opened, but no picture came through
 * The record's outcome stays "camera-unavailable" for all three
 * (the record's fixed set does not change) — only the words on
 * the card split, because the fix differs by cause.
 */
type CaptureFailure = "not-allowed" | "could-not-open" | "no-picture";

/** A taken frame as a displayable picture (the record poster's own mechanism). */
function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => resolve("");
    reader.readAsDataURL(blob);
  });
}

function cameraSupported(): boolean {
  return typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
}

export function PhotoCheckPrompt({
  trigger,
  actionName,
  onResolved,
}: {
  trigger: PhotoCheckTrigger;
  /** The sensitive action that brought the ask, in plain words (e.g. "your Personal Vault"). */
  actionName?: string;
  /** The ask is answered and done — the session (and any waiting action) carries on. */
  onResolved: () => void;
}) {
  const [state, setState] = useState<PromptState>("ask");
  const [failure, setFailure] = useState<CaptureFailure>("could-not-open");
  /** The picture that was taken, shown back to him as the confirmation. */
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [cadence, setCadence] = useState<PhotoCheckCadenceDays>(() => loadPhotoCheckCadenceDays());
  /** The standing countdown numeral (3, then 2, then 1) — null outside the count. */
  const [countdown, setCountdown] = useState<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const busyRef = useRef(false);
  const resolvedRef = useRef(false);
  const aliveRef = useRef(true);

  // The stream is never left running: release on unmount, always.
  // The count stops with the card too — a gone card captures nothing.
  useEffect(() => {
    aliveRef.current = true;
    const stream = streamRef;
    return () => {
      aliveRef.current = false;
      stream.current?.getTracks().forEach((track) => track.stop());
      stream.current = null;
    };
  }, []);

  function releaseStream() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }

  /**
   * The gate's own discipline: wait until the camera delivers a
   * real frame. The wait runs longer than the gate's 2.5 seconds:
   * a phone camera's cold start can pass that — low light makes
   * it slower — and expiring early is what made a working camera
   * report as "could not open" (owner report 2026-11-28).
   */
  async function waitForFrame(): Promise<boolean> {
    const deadline = Date.now() + 6000;
    while (Date.now() < deadline) {
      const video = videoRef.current;
      if (video && video.videoWidth > 0 && video.readyState >= 2) return true;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    return false;
  }

  async function captureSnapshot(): Promise<Blob | null> {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return null;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  }

  function noteFor(outcome: PhotoCheckOutcome): string {
    const brought =
      trigger === "sensitive-action"
        ? `Asked before ${actionName ?? "a sensitive action"}.`
        : "Asked by the standing cadence.";
    switch (outcome) {
      case "completed":
        return `${brought} One picture taken for the record. No face on file to match it against yet — no match was run.`;
      case "declined":
        return `${brought} The person said no. No picture was taken, and nothing was held against them.`;
      case "camera-unavailable":
        return `${brought} The person said yes, but the camera could not open or gave no picture. No picture was taken.`;
    }
  }

  /** Every answer lands the same way: record it, restart the clock, carry on. */
  function finish(outcome: PhotoCheckOutcome, photo: Blob | null) {
    savePhotoCheckLastAskAt(Date.now());
    // The record is fire-and-forget in fact, not just in intent:
    // even a rejected post is swallowed here, so a dead record
    // road can never block or swallow the capture itself — the
    // picture below stands on the card either way.
    void postPhotoCheckRecord({ trigger, outcome, note: noteFor(outcome), photo }).catch(
      () => undefined,
    );
    if (outcome === "completed" && photo) {
      // Show him the picture that was taken — the confirmation
      // his eyes can check, not words alone (owner report
      // 2026-11-28: a completed check showed no picture at all).
      void blobToDataUrl(photo).then((url) => {
        if (url) setPhotoUrl(url);
      });
    }
    setState(outcome === "completed" ? "completed" : outcome === "declined" ? "declined" : "camera-unavailable");
  }

  function done() {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    onResolved();
  }

  function decline() {
    if (busyRef.current || state !== "ask") return;
    // No camera is opened on this path — that is the law, in code.
    finish("declined", null);
  }

  async function grant() {
    if (busyRef.current || state !== "ask") return;
    if (!cameraSupported()) {
      setFailure("could-not-open");
      finish("camera-unavailable", null);
      return;
    }
    busyRef.current = true;
    setState("capturing");
    let stream: MediaStream;
    try {
      // THE ONLY camera opening in this component: after the yes.
      stream = await navigator.mediaDevices.getUserMedia({ video: true });
    } catch (error) {
      busyRef.current = false;
      // A refusal by name is a permission block; anything else is
      // an open that failed. The card says which — the fix differs.
      const name = error instanceof DOMException ? error.name : "";
      setFailure(name === "NotAllowedError" || name === "SecurityError" ? "not-allowed" : "could-not-open");
      finish("camera-unavailable", null);
      return;
    }
    streamRef.current = stream;
    try {
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      // THE COUNTDOWN (owner order 2026-11-28 ~13:25 CST): the
      // stream is open and the preview is standing below — now
      // count 3 · 2 · 1, one numeral a second, before any frame
      // is taken. The person gets their angle; the camera's
      // auto-exposure gets its settle time, so the picture does
      // not come out dark. No capture, no record, before the
      // count completes — and if the card goes away mid-count,
      // nothing is captured at all.
      for (const numeral of [3, 2, 1] as const) {
        if (!aliveRef.current) {
          releaseStream();
          busyRef.current = false;
          return;
        }
        setCountdown(numeral);
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
      setCountdown(null);
      if (!aliveRef.current) {
        releaseStream();
        busyRef.current = false;
        return;
      }
      const framed = await waitForFrame();
      const photo = framed ? await captureSnapshot() : null;
      releaseStream();
      busyRef.current = false;
      if (photo) finish("completed", photo);
      else {
        // The camera opened — never say it could not. No frame
        // (or no picture from the frame) is its own failure.
        setFailure("no-picture");
        finish("camera-unavailable", null);
      }
    } catch {
      releaseStream();
      busyRef.current = false;
      setFailure("no-picture");
      finish("camera-unavailable", null);
    }
  }

  /**
   * A failed yes is not the end of the ask: the card returns to
   * its question and he can run the capture again. The failed
   * attempt already stands in the record (finish ran for it);
   * the retry's answer lands as its own entry beside it.
   */
  function retry() {
    if (state !== "camera-unavailable" || busyRef.current) return;
    setPhotoUrl(null);
    setCountdown(null);
    setState("ask");
  }

  function chooseCadence(days: PhotoCheckCadenceDays) {
    setCadence(days);
    savePhotoCheckCadenceDays(days);
  }

  const settled = state === "completed" || state === "declined" || state === "camera-unavailable";

  return (
    <section className="photo-check" aria-label="Anubis's photo check">
      <p className="photo-check__title">
        <Camera aria-hidden="true" size={15} /> {PHOTO_CHECK_ASK_TITLE}
      </p>
      {state === "ask" && (
        <>
          {trigger === "sensitive-action" && (
            <p>
              You are opening {actionName ?? "something private"}. First, Anubis asks his
              standing question — the vault opens either way, whatever you answer.
            </p>
          )}
          <p>{photoCheckAskBody(cadence)}</p>
          <div className="photo-check__cadence" role="group" aria-label="How often Anubis may ask">
            <span>How often Anubis may ask:</span>
            {PHOTO_CHECK_CADENCE_OPTIONS.map((days) => (
              <button
                key={days}
                type="button"
                className="photo-check__cadence-option"
                aria-pressed={cadence === days}
                onClick={() => chooseCadence(days)}
              >
                {photoCheckCadenceWords(days)}
              </button>
            ))}
          </div>
          <div className="photo-check__buttons">
            <button type="button" className="photo-check__button" onClick={() => void grant()}>
              Yes — take my picture
            </button>
            <button type="button" className="photo-check__button" onClick={decline}>
              Not now
            </button>
          </div>
        </>
      )}
      {state === "capturing" && countdown === null && (
        <p>Opening the camera — one picture, this once…</p>
      )}
      {state === "capturing" && countdown !== null && (
        <>
          <p>Get ready — your picture in…</p>
          <p className="photo-check__countdown" aria-live="polite">
            {countdown}
          </p>
        </>
      )}
      {state === "completed" && (
        <>
          <p>One picture taken. The camera is closed.</p>
          {photoUrl && (
            <img
              className="photo-check__photo"
              src={photoUrl}
              alt="The picture Anubis just took of you"
            />
          )}
          <p>{PHOTO_CHECK_NO_MATCH_NOTE}</p>
        </>
      )}
      {state === "declined" && (
        <p>No picture was taken. That&apos;s fine — nothing changes, and Anubis will not ask again until the next standing time.</p>
      )}
      {state === "camera-unavailable" && failure === "not-allowed" && (
        <p>
          The camera could not open — it was not allowed. Allow the camera for this site in
          your browser, then try again. No picture was taken, and nothing changes.
        </p>
      )}
      {state === "camera-unavailable" && failure === "could-not-open" && (
        <p>
          The camera could not open, so no picture was taken. You can try again, or carry on —
          nothing changes either way.
        </p>
      )}
      {state === "camera-unavailable" && failure === "no-picture" && (
        <p>
          The camera opened, but no picture came through, so nothing was saved. You can try
          again, or carry on — nothing changes either way.
        </p>
      )}
      {settled && (
        <div className="photo-check__buttons">
          {state === "camera-unavailable" && (
            <button type="button" className="photo-check__button" onClick={retry}>
              Try again
            </button>
          )}
          <button type="button" className="photo-check__button" onClick={done}>
            Done
          </button>
        </div>
      )}
      {/* His own camera view while the picture is taken — he sees
          what Anubis sees, and during the countdown he angles
          himself against this preview. The element always exists
          so the stream can be attached the moment it is granted;
          it shows only while the camera is open. */}
      <video
        ref={videoRef}
        className="photo-check__preview"
        muted
        playsInline
        aria-hidden="true"
        hidden={state !== "capturing"}
      />
    </section>
  );
}
