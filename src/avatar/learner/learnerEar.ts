/**
 * KHADIJA'S EAR — record-and-send on her side (owner order, voice
 * call 2026-12-08: "make sure she has that feature as well where
 * she can click record what she wants to say and press it").
 *
 * The same shape as her father's stage flow — press, record,
 * send — built for her wall and her hands:
 *  1. THE CORE EAR: the clip is recorded with the device's
 *     recorder and sent to her own doorway
 *     (/api/learner/transcribe), which rides to the home speech
 *     service on the core. Her words come back as text; nothing
 *     else leaves the page.
 *  2. THE DEVICE EAR: where that doorway answers "stt-absent"
 *     (a surface with no home speech service — the public copy),
 *     the page switches, once and in plain words, to the device's
 *     own speech ears: she presses, talks, and the device writes
 *     her words down as she speaks. Same road her father's stage
 *     takes on his phone.
 *
 * Every failure is plain words a child can act on. No voiceprint,
 * no calibration, no gate stands on her ear — those are operator
 * machinery and stay outside her wall.
 */

export type LearnerEarResult =
  | { ok: true; text: string }
  | { ok: false; message: string; code?: string };

/** A live recording in progress: stop it to get the clip. */
export interface LearnerRecording {
  stop: () => Promise<Blob | null>;
  cancel: () => void;
}

export function learnerRecorderSupported(): boolean {
  return (
    typeof globalThis.MediaRecorder !== "undefined" &&
    typeof globalThis.navigator !== "undefined" &&
    typeof globalThis.navigator.mediaDevices?.getUserMedia === "function"
  );
}

export async function startLearnerRecording(): Promise<
  | { ok: true; recording: LearnerRecording }
  | { ok: false; message: string }
> {
  if (!learnerRecorderSupported()) {
    return {
      ok: false,
      message: "This device cannot record your voice here. You can still tap the picture buttons!",
    };
  }
  let stream: MediaStream;
  try {
    stream = await globalThis.navigator.mediaDevices.getUserMedia({ audio: true });
  } catch {
    return {
      ok: false,
      message: "The microphone did not open. Check that this page may use it, then tap again.",
    };
  }
  const chunks: Blob[] = [];
  const recorder = new globalThis.MediaRecorder(stream);
  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) chunks.push(event.data);
  };
  recorder.start();
  const stopTracks = () => stream.getTracks().forEach((track) => track.stop());
  return {
    ok: true,
    recording: {
      stop: () =>
        new Promise<Blob | null>((resolve) => {
          recorder.onstop = () => {
            stopTracks();
            resolve(chunks.length ? new Blob(chunks, { type: recorder.mimeType }) : null);
          };
          try {
            recorder.stop();
          } catch {
            stopTracks();
            resolve(null);
          }
        }),
      cancel: () => {
        try {
          recorder.onstop = () => stopTracks();
          recorder.stop();
        } catch {
          stopTracks();
        }
      },
    },
  };
}

/** Send a recorded clip to her doorway; her words come back. */
export async function transcribeLearnerClip(blob: Blob): Promise<LearnerEarResult> {
  let response: Response;
  try {
    response = await fetch("/api/learner/transcribe", {
      method: "POST",
      headers: { "Content-Type": blob.type || "audio/webm" },
      body: blob,
    });
  } catch {
    return { ok: false, message: "Your voice could not go out from this page. Try again!" };
  }
  const body = (await response.json().catch(() => null)) as {
    text?: unknown;
    error?: unknown;
    code?: unknown;
  } | null;
  if (response.ok && typeof body?.text === "string") {
    const text = body.text.trim();
    if (text) return { ok: true, text };
    return { ok: false, message: "I did not hear any words. Tap the button and try again!" };
  }
  const code = typeof body?.code === "string" ? body.code : undefined;
  if (code === "stt-absent") {
    return {
      ok: false,
      code,
      message: "This page listens with the device's own ears — tap Talk and say your words.",
    };
  }
  return {
    ok: false,
    ...(code ? { code } : {}),
    message: "My ears are resting right now. Try again in a little while!",
  };
}

/* ---------------- The device ear (live words) ---------------- */

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function deviceEarCtor(): SpeechRecognitionCtor | null {
  const scope = globalThis as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

export function learnerDeviceEarSupported(): boolean {
  return deviceEarCtor() !== null;
}

/** A live device-ear session: stop it to get her words. */
export interface LearnerDeviceEarSession {
  stop: () => void;
  cancel: () => void;
}

export function startLearnerDeviceEar(handlers: {
  onWords: (text: string) => void;
  onDone: (result: LearnerEarResult) => void;
}): { ok: true; session: LearnerDeviceEarSession } | { ok: false; message: string } {
  const Ctor = deviceEarCtor();
  if (!Ctor) {
    return {
      ok: false,
      message: "This device has no ears of its own here. You can still tap the picture buttons!",
    };
  }
  const recognition = new Ctor();
  recognition.lang = "en-US";
  recognition.interimResults = true;
  recognition.continuous = true;
  let finalText = "";
  let settled = false;
  const settle = (result: LearnerEarResult) => {
    if (settled) return;
    settled = true;
    handlers.onDone(result);
  };
  recognition.onresult = (event) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i]!;
      if (result.isFinal) finalText += result[0].transcript;
      else interim += result[0].transcript;
    }
    handlers.onWords(`${finalText} ${interim}`.trim());
  };
  recognition.onerror = (event) => {
    if (event.error === "not-allowed" || event.error === "service-not-allowed") {
      settle({
        ok: false,
        message: "The microphone did not open. Check that this page may use it, then tap again.",
      });
    }
  };
  recognition.onend = () => {
    const text = finalText.trim();
    if (text) settle({ ok: true, text });
    else settle({ ok: false, message: "I did not hear any words. Tap Talk and try again!" });
  };
  try {
    recognition.start();
  } catch {
    return { ok: false, message: "The device's ears could not open. Try again!" };
  }
  return {
    ok: true,
    session: {
      stop: () => {
        try {
          recognition.stop();
        } catch {
          /* already down */
        }
      },
      cancel: () => {
        settled = true;
        try {
          recognition.stop();
        } catch {
          /* already down */
        }
      },
    },
  };
}
