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

export const NO_SPEECH_LINE =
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
  /**
   * The session's segments, by the index the engine gives them
   * (owner refinement, 2026-12-08): in continuous listening the
   * engine reports its results as a growing list — each index a
   * stretch of speech, interim until it settles final. The ear
   * keeps every segment and reads the whole list as his words,
   * so a pause that settles one segment final no longer ends
   * the phrase: his next words land in the next segment and the
   * two are delivered together when he sends (his stop) or when
   * the engine itself ends.
   */
  private segments = new Map<number, { text: string; final: boolean }>();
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
    this.events.onHeard?.("");
    this.segments = new Map();
    recognition.lang = "en-US";
    // Interim results stay on so the words exist even when the
    // operator stops the phrase himself — a stop must deliver what
    // was said, exactly as the local ear's stop transcribes its clip.
    recognition.interimResults = true;
    // CONTINUOUS (owner refinement, 2026-12-08, superseding the
    // single-utterance setting): he pauses mid-thought for a
    // second or two and keeps talking. A non-continuous engine
    // takes the FIRST pause as the end — it cut him off and
    // answered half-thoughts. The engine now keeps listening
    // across his pauses; each settled stretch lands in its own
    // segment (below), and the whole of what he said is
    // delivered when HE sends (his stop) or when the engine
    // itself ends. Engines that ignore the flag and end after a
    // phrase still deliver everything they heard, through onend.
    recognition.continuous = true;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      if (this.disposed || this.settled) return;
      // Merge this event's list into the session's segments by
      // index, then read the whole as his words so far. A final
      // segment no longer settles the ear — it is a pause he
      // survived, not the end of his turn.
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (!result || result.length === 0) continue;
        const transcript = result[0]?.transcript ?? "";
        if (!transcript && !result.isFinal) continue;
        this.segments.set(i, { text: transcript, final: Boolean(result.isFinal) });
      }
      this.heardText = [...this.segments.entries()]
        .sort((a, b) => a[0] - b[0])
        .map(([, segment]) => segment.text.trim())
        .filter((text) => text.length > 0)
        .join(" ")
        .trim();
      // HIS WORDS, LIVE (owner live report 2026-12-08): the
      // words so far stand in her bar area while he records —
      // he watches what the ear is hearing as he says it,
      // instead of speaking into the dark and hoping.
      this.events.onHeard?.(this.heardText);
    };
    recognition.onerror = (event) => {
      if (this.disposed || this.settled) return;
      this.settled = true;
      const name = event?.error ?? "";
      const heard = this.heardText;
      this.teardownRecognition();
      if (name === "aborted" && this.userStopped) {
        this.setState("idle");
        return;
      }
      // Words already heard are never lost to a trailing
      // no-speech: in continuous listening the engine can end a
      // quiet stretch with that error AFTER he said his piece —
      // what he said is delivered, exactly as an end delivers it.
      if (name === "no-speech" && heard) {
        this.setState("idle");
        this.events.onTranscript(heard);
        return;
      }
      // A QUIET CLOSE (conversation mode): the engine ended a
      // stretch in which nothing was said. With an onNoSpeech
      // handler standing, that is a standing conversation's
      // engine ending — idle, no error, and the handler reads
      // the quiet. Without one, the standing failure stands.
      if (name === "no-speech" && !heard && this.events.onNoSpeech) {
        this.setState("idle");
        this.events.onNoSpeech();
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
      // A handler for the quiet close (conversation mode) takes
      // it as an ending, not a failure; otherwise it fails in
      // words, as it always has.
      if (this.events.onNoSpeech) {
        this.setState("idle");
        this.events.onNoSpeech();
        return;
      }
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

  /**
   * DROP what the ear holds and close it (conversation mode's
   * duck, conversationMode.ts): the recognition is aborted and
   * whatever it had heard so far is let go — never delivered,
   * never an error. The ear itself stands ready to open again;
   * unlike dispose(), the ear is not retired.
   */
  drop(): void {
    if (this.state === "idle" || this.state === "error") return;
    this.settled = true;
    this.userStopped = true;
    try {
      this.recognition?.abort();
    } catch {
      /* already ended */
    }
    this.teardownRecognition();
    this.heardText = "";
    this.segments = new Map();
    this.setState("idle");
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
