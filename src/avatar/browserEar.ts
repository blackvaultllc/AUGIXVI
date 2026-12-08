/**
 * DEVICE EAR — the browser's own speech recognition, for the
 * surfaces where Augie's home speech service does not live.
 *
 * Why this ear exists (owner voice defect, 2026-12-08 — "when I try
 * to talk to Osiris, he can't hear me; it doesn't do anything"): the
 * local ear (localEar.ts) is the standing road and stays primary —
 * it records on the device and transcribes through faster-whisper on
 * the home core, nothing leaving the house. But on the public Worker
 * (augi.space, his phone) there is no home service behind
 * /api/transcribe and there never can be; every phrase he spoke
 * there was recorded, shipped, and failed. His phone DOES carry a
 * real ear of its own: iOS Safari's speech recognition (Apple's
 * engine, on-device where the device offers it). This ear drives it
 * honestly, under three laws:
 *
 *  1. It is a fallback, never a replacement. The stage only hands
 *     him here after the transcribe route itself answers
 *     "stt-absent" — the home service does not live on this surface.
 *     On the home core this ear never engages.
 *  2. It never fakes a sense it does not have. The recognition API
 *     exposes no microphone level, so this ear emits no level graph
 *     — a flat line would be a lie; the indicator reads its state
 *     from the snapshot instead. And it never pretends to be the
 *     home service: the stage announces the switch in plain words.
 *  3. The voiceprint gate stays shut. This ear produces text, not a
 *     clip, so a phrase captured here can never be voice-checked.
 *     While a verifier is installed it refuses to listen at all
 *     (fail closed, through onVoiceRejected) rather than slip a
 *     command past the calibration gate.
 *
 * Every failure is spoken in words through onError, like the local
 * ear: permission denied, no speech heard, the device speech service
 * unreachable — the mic never dies quietly on this road either.
 */

import type {
  EarEvents,
  EarState,
  HearingSnapshot,
  StageEar,
  VoiceVerifier,
} from "./localEar";

/** The slice of a SpeechRecognition instance this ear relies on (fakeable in tests). */
export interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult:
    | ((event: {
        results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }>;
      }) => void)
    | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export interface BrowserEarDeps {
  /** The device's SpeechRecognition constructor, or null where the browser has none. */
  createRecognition: () => RecognitionLike | null;
}

function browserRecognitionCtor(): (new () => RecognitionLike) | null {
  if (typeof globalThis === "undefined") return null;
  const scope = globalThis as unknown as {
    SpeechRecognition?: new () => RecognitionLike;
    webkitSpeechRecognition?: new () => RecognitionLike;
  };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

function browserDeps(): BrowserEarDeps {
  return {
    createRecognition: () => {
      const ctor = browserRecognitionCtor();
      if (!ctor) return null;
      try {
        return new ctor();
      } catch {
        return null;
      }
    },
  };
}

/** True where this device carries its own speech recognition. */
export function browserRecognitionSupported(): boolean {
  return browserRecognitionCtor() !== null;
}

/** Plain-words reason a recognition attempt failed — never silent. */
export function recognitionErrorMessage(error: string): string {
  switch (error) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone unavailable: speech recognition was not allowed. Allow microphone and speech recognition access for this page in the browser, then click the mic again.";
    case "audio-capture":
      return "Microphone unavailable: no microphone was found on this device.";
    case "no-speech":
      return "I didn't hear anything — the device's ears caught no speech, so listening stopped. Click the mic and speak right after it turns on.";
    case "network":
      return "The device's speech service could not be reached, so nothing was heard. Check the connection, then click the mic again.";
    default:
      return `The device's speech recognition stopped (${error || "unknown error"}). Click the mic to try again.`;
  }
}

const NO_SPEECH_LINE =
  "I didn't hear anything — the device's ears caught no speech, so listening stopped. Click the mic and speak right after it turns on.";

export class BrowserRecognitionEar implements StageEar {
  readonly supported: boolean;
  private readonly events: EarEvents;
  private readonly deps: BrowserEarDeps;
  private state: EarState = "idle";
  private recognition: RecognitionLike | null = null;
  private disposed = false;
  private settled = true;
  private userStopped = false;
  /** The latest words the engine has produced (final or interim). */
  private heardText = "";
  private voiceVerifier: VoiceVerifier | null = null;
  private levelCbs = new Set<(level: number) => void>();
  private lastErrorMessage: string | null = null;

  constructor(events: EarEvents, deps?: BrowserEarDeps) {
    this.events = events;
    this.deps = deps ?? browserDeps();
    this.supported = deps ? true : browserRecognitionSupported();
  }

  get currentState(): EarState {
    return this.state;
  }

  hearingSnapshot(): HearingSnapshot {
    return {
      state: this.state,
      supported: this.supported,
      lastError: this.lastErrorMessage,
    };
  }

  /**
   * This ear has no level meter to feed — the recognition API
   * exposes none. Subscribers are told a true 0 when the mic closes
   * and nothing while it is open, so an indicator fed from here
   * never animates a level nobody measured.
   */
  subscribeLevel(cb: (level: number) => void): () => void {
    this.levelCbs.add(cb);
    return () => {
      this.levelCbs.delete(cb);
    };
  }

  private emitClosedLevel(): void {
    this.levelCbs.forEach((cb) => cb(0));
    this.events.onLevel?.(0);
  }

  setVoiceVerifier(verifier: VoiceVerifier | null): void {
    this.voiceVerifier = verifier;
  }

  private setState(next: EarState) {
    this.state = next;
    this.events.onState?.(next);
  }

  async start(): Promise<void> {
    if (this.disposed) return;
    if (this.state === "starting" || this.state === "listening") return;
    // THE GATE STAYS SHUT (law 3 above): no clip exists to check, so
    // a calibrated house does not take commands through this ear.
    if (this.voiceVerifier) {
      this.setState("idle");
      this.events.onVoiceRejected?.({ reason: "unavailable", score: null });
      return;
    }
    if (!this.supported) {
      this.fail(
        "Microphone unavailable: this browser carries no speech recognition of its own, and the home speech service does not live on this surface.",
      );
      return;
    }
    this.setState("starting");
    this.lastErrorMessage = null;
    const recognition = this.deps.createRecognition();
    if (!recognition) {
      this.fail(
        "Microphone unavailable: this browser carries no speech recognition of its own, and the home speech service does not live on this surface.",
      );
      return;
    }
    this.recognition = recognition;
    this.settled = false;
    this.userStopped = false;
    this.heardText = "";
    recognition.lang = "en-US";
    // Interim results stay on so the words exist even when the
    // operator stops the phrase himself — a stop must deliver what
    // was said, exactly as the local ear's stop transcribes its clip.
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      if (this.disposed || this.settled) return;
      let text = "";
      let anyFinal = false;
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result && result.length > 0) text += result[0]?.transcript ?? "";
        if (result?.isFinal) anyFinal = true;
      }
      this.heardText = text.trim();
      if (anyFinal && this.heardText) {
        this.settled = true;
        const clean = this.heardText;
        this.teardownRecognition();
        this.setState("idle");
        this.events.onTranscript(clean);
      }
    };
    recognition.onerror = (event) => {
      if (this.disposed || this.settled) return;
      this.settled = true;
      const name = event?.error ?? "";
      this.teardownRecognition();
      if (name === "aborted" && this.userStopped) {
        this.setState("idle");
        return;
      }
      this.fail(recognitionErrorMessage(name));
    };
    recognition.onend = () => {
      if (this.disposed || this.settled) return;
      this.settled = true;
      const heard = this.heardText;
      this.teardownRecognition();
      if (heard) {
        // The engine ended holding words (a stop the operator asked
        // for, or a final it never flagged): deliver what was said.
        this.setState("idle");
        this.events.onTranscript(heard);
        return;
      }
      if (this.userStopped) {
        this.setState("idle");
        return;
      }
      // The engine ended with neither words nor an error — that is
      // the no-speech case on engines that do not fire it as one.
      this.fail(NO_SPEECH_LINE);
    };
    try {
      recognition.start();
    } catch (error) {
      this.settled = true;
      this.recognition = null;
      this.fail(
        error instanceof Error && error.message
          ? `The device's speech recognition could not start: ${error.message}`
          : "The device's speech recognition could not start. Click the mic to try again.",
      );
      return;
    }
    if (!this.disposed) this.setState("listening");
  }

  /** The mic button: start listening, or stop and use what was said. */
  toggle(): void {
    if (this.state === "listening" || this.state === "starting") {
      this.stop();
    } else {
      void this.start();
    }
  }

  /** Operator clicked again: end the phrase and let the engine settle it. */
  stop(): void {
    if (this.state !== "listening" && this.state !== "starting") return;
    this.userStopped = true;
    try {
      this.recognition?.stop();
    } catch {
      /* already ended — onend (or its absence) settles below */
    }
    // Engines that never fire onend after a stop must not leave the
    // ear hanging in "listening" forever.
    if (this.settled) {
      this.teardownRecognition();
      this.setState("idle");
    }
  }

  dispose(): void {
    this.disposed = true;
    try {
      this.recognition?.abort();
    } catch {
      /* already gone */
    }
    this.teardownRecognition();
    this.state = "idle";
  }

  private teardownRecognition(): void {
    const recognition = this.recognition;
    if (recognition) {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      this.recognition = null;
    }
    this.emitClosedLevel();
  }

  private fail(message: string): void {
    this.lastErrorMessage = message;
    this.teardownRecognition();
    this.setState("error");
    this.events.onError(message);
  }
}

export function createBrowserRecognitionEar(
  events: EarEvents,
  deps?: BrowserEarDeps,
): BrowserRecognitionEar {
  return new BrowserRecognitionEar(events, deps);
}
