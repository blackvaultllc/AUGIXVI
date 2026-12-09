/**
 * LOCAL EAR — Augie's offline speech-to-text input.
 *
 * The old ear was the browser's SpeechRecognition, which on Linux
 * Chromium quietly depends on Google's cloud speech service: when it
 * failed, it failed silently and the mic appeared to turn on and off
 * again with no explanation. It also needed the internet, which Augie
 * is built to survive without.
 *
 * This ear is local end to end: the browser only records
 * (getUserMedia + MediaRecorder). The clip goes to the app's own
 * /api/transcribe route, which forwards it to the faster-whisper
 * service running on this same machine. The transcript then feeds the
 * exact same sendCommand(text, "voice") path as typed commands.
 *
 * Push-to-talk: click the mic and it listens — and STAYS listening —
 * until a phrase is captured (speech, then a beat of silence) or the
 * operator clicks again. Every failure is spoken in words through
 * onError; the mic never dies quietly.
 *
 * VOICE CALIBRATION (phase 2): the stage may install a voice verifier
 * (setVoiceVerifier). When one is installed, the SAME clip that would
 * be transcribed is checked against the operator's voiceprint first.
 * A failed check — or a check that cannot be completed — means the
 * clip is never transcribed and never executed: the ear reports the
 * rejection through onVoiceRejected and the stage speaks the lock
 * line. No verifier installed = the ear behaves exactly as before.
 */

export type EarState = "idle" | "starting" | "listening" | "transcribing" | "error";

/** The voiceprint service's verdict on one recorded clip. */
export interface VoiceVerdict {
  match: boolean;
  /** Cosine similarity against the stored voiceprint, when scored. */
  score: number | null;
}

/**
 * Checks one recorded clip against the operator's voiceprint.
 * Resolves with the verdict; REJECTS (throws) when the check itself
 * could not be completed — service down, no voiceprint, bad audio —
 * and the ear treats that as a failed check (fail closed).
 */
export type VoiceVerifier = (audio: Blob) => Promise<VoiceVerdict>;

export interface VoiceRejection {
  /** "mismatch": scored, and it was not the operator's voice.
   *  "unavailable": the check could not be completed at all. */
  reason: "mismatch" | "unavailable";
  score: number | null;
}

export interface EarEvents {
  onTranscript: (text: string) => void;
  /**
   * HIS WORDS AS THEY ARE HEARD (owner live report 2026-12-08:
   * "I tap the mic, speak, and see my words nowhere — I don't
   * know where my words are at"). An ear that hears words
   * before it delivers them — the device ear, whose engine
   * reports interim results as he speaks — fires this with the
   * words so far on every hearing, so the stage can stand them
   * in her bar area WHILE he records. An ear that only knows
   * the words once the clip is transcribed (the local ear)
   * never fires it: during its recording there are honestly no
   * words yet to show, and its delivered transcript is what
   * stands. Fired with "" when a new hearing opens, so a stale
   * line never stands into a fresh recording.
   */
  onHeard?: (text: string) => void;
  onError: (message: string) => void;
  /**
   * The transcribe route answered that the home speech service does
   * not live on this surface at all (code "stt-absent" — the public
   * Worker; see transcribe.server.ts). That is not a failure to
   * repeat: the stage answers by handing the operator to this
   * device's own ears (browserEar.ts). The route's plain-words
   * message rides along: a stage that declines the handoff (the
   * voice gate is on, the device has no ears of its own) reports
   * those words through onError, so the phrase never dies quietly.
   * Absent a handler, the ear reports the message itself.
   */
  onServiceAbsent?: (message: string) => void;
  /**
   * The ear listened its full stretch and heard NOTHING — a
   * quiet close, not a failure. Absent a handler, the ear
   * reports it through onError like any other ending (the
   * standing single-shot law). A handler (conversation mode,
   * conversationMode.ts) takes the close as a standing
   * conversation's engine simply ending: the ear goes idle
   * with no error standing, and the handler decides what the
   * quiet means. No transcript is delivered either way.
   */
  onNoSpeech?: () => void;
  onState?: (state: EarState) => void;
  /** A voice clip was blocked by the calibration gate (see above). */
  onVoiceRejected?: (rejection: VoiceRejection) => void;
  /**
   * The REAL microphone level (RMS, roughly 0..1), fired on every
   * listening tick and with 0 whenever the mic closes — the feed for
   * the stage's voice indicator graph (owner order 2026-11-22). It
   * only ever carries measured input; nothing here animates itself.
   */
  onLevel?: (level: number) => void;
}

/** What the ear can honestly say about whether it is hearing him. */
export interface HearingSnapshot {
  state: EarState;
  supported: boolean;
  /** The last failure in plain words, or null when nothing failed. */
  lastError: string | null;
}

/** The slice of MediaRecorder the ear relies on (fakeable in tests). */
export interface RecorderLike {
  mimeType: string;
  start: () => void;
  stop: () => void;
  ondataavailable: ((event: { data: Blob }) => void) | null;
  onstop: (() => void) | null;
}

/** The slice of an analyser-based level meter the ear relies on. */
export interface LevelMonitorLike {
  /** Current RMS level, roughly 0..1. */
  level: () => number;
  stop: () => void;
}

export interface EarDeps {
  getUserMedia: (constraints: { audio: boolean }) => Promise<MediaStream>;
  createRecorder: (stream: MediaStream) => RecorderLike;
  createLevelMonitor: (stream: MediaStream) => LevelMonitorLike;
  transcribe: (audio: Blob) => Promise<{ text: string }>;
  setIntervalFn: (cb: () => void, ms: number) => unknown;
  clearIntervalFn: (handle: unknown) => void;
  now: () => number;
}

const TICK_MS = 100;
/** The level at which the ear counts sound as speech (RMS). */
export const SPEECH_RMS = 0.05;
const MIN_SPEECH_MS = 300;
/**
 * END OF PHRASE — TWO FULL SECONDS OF SILENCE (owner refinement,
 * 2026-12-08, superseding the 1.4s window): he pauses mid-thought
 * for a second or two and keeps talking, and the old window took
 * the turn away from him mid-pause — the clip shipped half a
 * thought and she answered something he never finished saying.
 * The ear now waits ~2s of true silence after his last word
 * before it calls the phrase done. A manual stop (his second tap
 * on the mic) still sends at once — the window governs only the
 * ear's own decision to take the turn.
 */
export const END_OF_PHRASE_SILENCE_MS = 2000;
const MAX_LISTEN_MS = 60_000;
/** The ear listened its full stretch and heard nothing at all. */
export const NO_SPEECH_TIMEOUT_LINE =
  "I didn't hear anything — the microphone stayed silent, so listening stopped. Click the mic and speak right after it turns on.";
/** A stop sooner than this with nothing heard is a cancel, not a phrase. */
const ACCIDENTAL_STOP_MS = 1500;

const RECORDER_MIME_CANDIDATES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/ogg;codecs=opus",
  "audio/ogg",
  "audio/mp4",
] as const;

export function pickRecorderMimeType(isTypeSupported: (mime: string) => boolean): string {
  for (const mime of RECORDER_MIME_CANDIDATES) {
    try {
      if (isTypeSupported(mime)) return mime;
    } catch {
      /* keep looking */
    }
  }
  return "";
}

/** Plain-words reason a microphone could not be opened — never silent. */
export function micErrorMessage(error: unknown): string {
  const name =
    typeof error === "object" && error !== null && "name" in error
      ? String((error as { name: unknown }).name)
      : "";
  if (name === "NotAllowedError" || name === "SecurityError") {
    return "Microphone unavailable: permission was denied. Allow microphone access for this page in the browser, then click the mic again.";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return "Microphone unavailable: no microphone was found on this machine.";
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return "Microphone unavailable: the microphone could not be opened — another app may be using it.";
  }
  const detail = error instanceof Error ? error.message : "";
  return `Microphone unavailable${detail ? `: ${detail}` : "."}`;
}

/**
 * A transcription failure that carries the route's machine-readable
 * code (transcribe.server.ts): "stt-absent" when the home speech
 * service does not live on this surface, "stt-down" when it cannot
 * be reached on this machine, "stt-error" when it answered badly.
 * The ear branches on the code; the words stay for the operator.
 */
export class TranscriptionRouteError extends Error {
  readonly code: string | null;
  constructor(message: string, code: string | null) {
    super(message);
    this.name = "TranscriptionRouteError";
    this.code = code;
  }
}

async function postToTranscribeRoute(audio: Blob): Promise<{ text: string }> {
  let response: Response;
  try {
    response = await fetch("/api/transcribe", {
      method: "POST",
      headers: { "Content-Type": audio.type || "audio/webm" },
      body: audio,
    });
  } catch {
    throw new TranscriptionRouteError(
      "Local speech service is unreachable — the transcription route did not answer.",
      null,
    );
  }
  let payload: { text?: string; error?: string; code?: string } = {};
  try {
    payload = (await response.json()) as { text?: string; error?: string; code?: string };
  } catch {
    /* an unreadable body falls through to the status-based message */
  }
  if (!response.ok) {
    throw new TranscriptionRouteError(
      payload.error || `Transcription failed (HTTP ${response.status}).`,
      typeof payload.code === "string" ? payload.code : null,
    );
  }
  return { text: payload.text ?? "" };
}

/** The slice of an AudioContext the level monitor relies on (fakeable in tests). */
export interface LevelContextLike {
  state: string;
  resume: () => Promise<void>;
  close: () => Promise<void>;
  createMediaStreamSource: (stream: MediaStream) => {
    connect: (node: unknown) => void;
    disconnect: () => void;
  };
  createAnalyser: () => {
    fftSize: number;
    getByteTimeDomainData: (buffer: Uint8Array) => void;
  };
}

/**
 * The analyser level monitor, with the resume the old one never did
 * (owner voice defect, 2026-12-08 — "I try to talk to Osiris, he
 * can't hear me, it doesn't do anything"): the ear creates this
 * monitor AFTER `await getUserMedia(...)`, outside the click's user
 * activation, so on gesture-strict browsers (iOS Safari, and Chrome
 * once a permission prompt has eaten the activation) the context
 * starts SUSPENDED and never processes the stream. A suspended
 * context feeds the analyser a flat line of silence forever: the
 * level graph sat dead, speech was never detected, the end-of-phrase
 * never fired, and a second click inside a second and a half read as
 * an accidental tap and cancelled — from his chair, the mic simply
 * did nothing. The monitor now resumes the context on creation and
 * keeps asking on every level read until it runs; a context that
 * truly cannot run still records (the recorder is separate), and a
 * manual stop still transcribes.
 */
export function createAnalyserLevelMonitor(
  stream: MediaStream,
  createContext: () => LevelContextLike = () =>
    new AudioContext() as unknown as LevelContextLike,
): LevelMonitorLike {
  const context = createContext();
  const kickResume = () => {
    if (context.state === "suspended") {
      void context.resume().catch(() => undefined);
    }
  };
  kickResume();
  const source = context.createMediaStreamSource(stream);
  const analyser = context.createAnalyser();
  analyser.fftSize = 512;
  source.connect(analyser);
  const buffer = new Uint8Array(analyser.fftSize);
  return {
    level: () => {
      kickResume();
      analyser.getByteTimeDomainData(buffer);
      let sum = 0;
      for (const value of buffer) {
        const delta = (value - 128) / 128;
        sum += delta * delta;
      }
      return Math.sqrt(sum / buffer.length);
    },
    stop: () => {
      try {
        source.disconnect();
      } catch {
        /* already closed */
      }
      void context.close().catch(() => undefined);
    },
  };
}

function browserDeps(): EarDeps {
  return {
    getUserMedia: (constraints) => navigator.mediaDevices.getUserMedia(constraints),
    createRecorder: (stream) => {
      const mime = pickRecorderMimeType((m) => MediaRecorder.isTypeSupported(m));
      const recorder = mime
        ? new MediaRecorder(stream, { mimeType: mime })
        : new MediaRecorder(stream);
      return recorder as unknown as RecorderLike;
    },
    createLevelMonitor: (stream) => createAnalyserLevelMonitor(stream),
    transcribe: postToTranscribeRoute,
    setIntervalFn: (cb, ms) => setInterval(cb, ms),
    clearIntervalFn: (handle) => clearInterval(handle as number),
    now: () => Date.now(),
  };
}

export function earSupportedInBrowser(): boolean {
  return (
    typeof navigator !== "undefined" &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== "undefined"
  );
}

export class LocalEar {
  readonly supported: boolean;
  private readonly events: EarEvents;
  private readonly deps: EarDeps;
  private state: EarState = "idle";
  private stream: MediaStream | null = null;
  private recorder: RecorderLike | null = null;
  private monitor: LevelMonitorLike | null = null;
  private timer: unknown = null;
  private chunks: Blob[] = [];
  private startedAt = 0;
  private lastSpeechAt = 0;
  private speechMs = 0;
  private heardSpeech = false;
  private cancelRequested = false;
  private disposed = false;
  private voiceVerifier: VoiceVerifier | null = null;
  private levelCbs = new Set<(level: number) => void>();
  private lastErrorMessage: string | null = null;

  constructor(events: EarEvents, deps?: EarDeps) {
    this.events = events;
    this.deps = deps ?? browserDeps();
    this.supported = deps ? true : earSupportedInBrowser();
  }

  get currentState(): EarState {
    return this.state;
  }

  /**
   * Subscribe to the real microphone level (see EarEvents.onLevel).
   * Returns the unsubscribe. Subscribers are also told 0 the moment
   * the mic closes, so an indicator fed from here settles flat on
   * the truth instead of freezing on the last loud frame.
   */
  subscribeLevel(cb: (level: number) => void): () => void {
    this.levelCbs.add(cb);
    return () => {
      this.levelCbs.delete(cb);
    };
  }

  /** The ear's honest hearing state, for the stage indicator. */
  hearingSnapshot(): HearingSnapshot {
    return {
      state: this.state,
      supported: this.supported,
      lastError: this.lastErrorMessage,
    };
  }

  private emitLevel(level: number): void {
    this.events.onLevel?.(level);
    this.levelCbs.forEach((cb) => cb(level));
  }

  /**
   * Install (or clear, with null) the voice-calibration gate. While a
   * verifier is installed, every captured phrase is voice-checked
   * before transcription; see the header note.
   */
  setVoiceVerifier(verifier: VoiceVerifier | null): void {
    this.voiceVerifier = verifier;
  }

  private setState(next: EarState) {
    this.state = next;
    this.events.onState?.(next);
  }

  async start(): Promise<void> {
    if (this.disposed) return;
    if (this.state === "starting" || this.state === "listening" || this.state === "transcribing") {
      return;
    }
    if (!this.supported) {
      // Browsers only expose the microphone on secure contexts. The
      // Parrot's own address over plain http (its tailnet IP) is not
      // one, so there the mic key used to sit disabled and say
      // nothing at all — the operator deserves the reason in words.
      if (typeof globalThis.isSecureContext === "boolean" && !globalThis.isSecureContext) {
        this.fail(
          "Microphone unavailable: this page was opened on an unencrypted address, and browsers block the microphone there. Open Augie through its secure address (the https site, or the Parrot's own screen), then click the mic again.",
        );
        return;
      }
      this.fail(
        "Microphone unavailable: this browser cannot record audio (no media devices support).",
      );
      return;
    }
    this.setState("starting");
    this.cancelRequested = false;
    this.lastErrorMessage = null;
    let stream: MediaStream;
    try {
      stream = await this.deps.getUserMedia({ audio: true });
    } catch (error) {
      this.fail(micErrorMessage(error));
      return;
    }
    if (this.disposed || this.cancelRequested) {
      stream.getTracks().forEach((track) => track.stop());
      this.setState("idle");
      return;
    }
    this.stream = stream;
    this.chunks = [];
    this.speechMs = 0;
    this.heardSpeech = false;
    this.lastSpeechAt = 0;
    try {
      this.monitor = this.deps.createLevelMonitor(stream);
      this.recorder = this.deps.createRecorder(stream);
    } catch (error) {
      this.fail(micErrorMessage(error));
      return;
    }
    this.recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) this.chunks.push(event.data);
    };
    this.recorder.onstop = () => {
      void this.finishRecording();
    };
    this.startedAt = this.deps.now();
    try {
      this.recorder.start();
    } catch (error) {
      this.fail(micErrorMessage(error));
      return;
    }
    this.setState("listening");
    this.timer = this.deps.setIntervalFn(() => this.tick(), TICK_MS);
  }

  /** The mic button: start listening, or stop and use what was said. */
  toggle(): void {
    if (this.state === "listening") {
      this.stop();
    } else if (this.state === "starting") {
      this.cancelRequested = true;
    } else {
      void this.start();
    }
  }

  /** Operator clicked again: finish the phrase (or cancel an accidental tap). */
  stop(): void {
    if (this.state !== "listening") return;
    const elapsed = this.deps.now() - this.startedAt;
    if (!this.heardSpeech && elapsed < ACCIDENTAL_STOP_MS) {
      this.teardown();
      this.setState("idle");
      return;
    }
    this.beginTranscription();
  }

  /**
   * DROP what the ear holds and close it (conversation mode's
   * duck, conversationMode.ts): her priority line preempts, or
   * the mode stands down mid-take. The partial take is let go —
   * never transcribed, never delivered, never an error — the
   * way a stopped sentence is let go. A transcription already
   * on its way is swallowed when it lands (finishRecording
   * reads the state first, and a dropped ear no longer stands
   * in "transcribing"). A closed ear simply closes.
   */
  drop(): void {
    if (this.state === "idle" || this.state === "error") return;
    if (this.state === "starting") {
      // No stream yet: the pending start reads this and lets go.
      this.cancelRequested = true;
      this.setState("idle");
      return;
    }
    this.teardown();
    this.setState("idle");
  }

  dispose(): void {
    this.disposed = true;
    this.teardown();
    this.state = "idle";
  }

  private tick(): void {
    if (this.state !== "listening" || !this.monitor) return;
    const now = this.deps.now();
    const level = this.monitor.level();
    this.emitLevel(level);
    if (level >= SPEECH_RMS) {
      this.heardSpeech = true;
      this.speechMs += TICK_MS;
      this.lastSpeechAt = now;
    }
    const elapsed = now - this.startedAt;
    if (
      this.heardSpeech &&
      this.speechMs >= MIN_SPEECH_MS &&
      now - this.lastSpeechAt >= END_OF_PHRASE_SILENCE_MS
    ) {
      this.beginTranscription();
      return;
    }
    if (elapsed >= MAX_LISTEN_MS) {
      if (this.heardSpeech) {
        this.beginTranscription();
      } else if (this.events.onNoSpeech) {
        // A QUIET CLOSE (conversation mode): the stretch ran
        // out with nothing said. Not a failure — the ear goes
        // idle and the handler reads the quiet. Without a
        // handler the standing failure line below stands.
        this.teardown();
        this.setState("idle");
        this.events.onNoSpeech();
      } else {
        this.fail(NO_SPEECH_TIMEOUT_LINE);
      }
    }
  }

  private beginTranscription(): void {
    if (this.timer !== null) {
      this.deps.clearIntervalFn(this.timer);
      this.timer = null;
    }
    this.setState("transcribing");
    const recorder = this.recorder;
    if (!recorder) {
      void this.finishRecording();
      return;
    }
    try {
      recorder.stop(); // onstop → finishRecording
    } catch {
      void this.finishRecording();
    }
  }

  private async finishRecording(): Promise<void> {
    // A dropped ear (drop()) lets its take go: the recorder's
    // stop still lands here, and a transcription already in
    // flight lands here after its awaits — both read the state
    // first, and neither delivers for an ear that was dropped.
    if ((this.state as EarState) !== "transcribing") return;
    const mimeType = this.recorder?.mimeType || "audio/webm";
    const chunks = this.chunks;
    this.releaseHardware();
    if (this.disposed) return;
    const audio = new Blob(chunks, { type: mimeType });
    if (audio.size === 0) {
      this.fail("No audio was captured from the microphone. Click the mic and try again.");
      return;
    }
    // VOICE CALIBRATION GATE: the same clip, checked before it is
    // transcribed. A mismatch — or a check that cannot complete —
    // ends here: no transcript, no command, just the rejection event.
    const verifier = this.voiceVerifier;
    if (verifier) {
      let verdict: VoiceVerdict;
      try {
        verdict = await verifier(audio);
      } catch {
        if (this.disposed || this.state !== "transcribing") return;
        this.setState("idle");
        this.events.onVoiceRejected?.({ reason: "unavailable", score: null });
        return;
      }
      if (this.disposed || this.state !== "transcribing") return;
      if (!verdict.match) {
        this.setState("idle");
        this.events.onVoiceRejected?.({ reason: "mismatch", score: verdict.score });
        return;
      }
    }
    try {
      const { text } = await this.deps.transcribe(audio);
      if (this.disposed || this.state !== "transcribing") return;
      const clean = text.trim();
      if (!clean) {
        this.fail(
          "I heard sound but couldn't make out any words. Try again, a little closer to the microphone.",
        );
        return;
      }
      this.setState("idle");
      this.events.onTranscript(clean);
    } catch (error) {
      if (this.disposed) return;
      // THE ABSENT SERVICE is not a failure to repeat phrase after
      // phrase: the home speech service does not live on this
      // surface, so the stage takes the handoff (device ears) when
      // it offered one. Without a handler the route's own words
      // stand, like any other failure.
      if (
        error instanceof TranscriptionRouteError &&
        error.code === "stt-absent" &&
        this.events.onServiceAbsent
      ) {
        this.setState("idle");
        this.events.onServiceAbsent(error.message);
        return;
      }
      this.fail(
        error instanceof Error ? error.message : "Transcription failed for an unknown reason.",
      );
    }
  }

  private fail(message: string): void {
    this.lastErrorMessage = message;
    this.releaseHardware();
    if (this.timer !== null) {
      this.deps.clearIntervalFn(this.timer);
      this.timer = null;
    }
    this.setState("error");
    this.events.onError(message);
  }

  private teardown(): void {
    if (this.timer !== null) {
      this.deps.clearIntervalFn(this.timer);
      this.timer = null;
    }
    this.releaseHardware();
  }

  private releaseHardware(): void {
    // The mic is closing: the level feed reads a true zero from here.
    this.emitLevel(0);
    if (this.recorder) {
      this.recorder.ondataavailable = null;
      this.recorder.onstop = null;
      try {
        this.recorder.stop();
      } catch {
        /* already stopped */
      }
      this.recorder = null;
    }
    if (this.monitor) {
      try {
        this.monitor.stop();
      } catch {
        /* already stopped */
      }
      this.monitor = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
  }
}

export function createLocalEar(events: EarEvents, deps?: EarDeps): LocalEar {
  return new LocalEar(events, deps);
}

/**
 * The ear shape the stage holds. Two real ears satisfy it: this
 * local ear (the home core's road — record, transcribe on this
 * machine) and the device ear in browserEar.ts (the browser's own
 * speech recognition, for surfaces where the home service does not
 * live). The stage swaps between them on the transcribe route's
 * "stt-absent" word; everything the stage calls lives here.
 */
export interface StageEar {
  readonly supported: boolean;
  readonly currentState: EarState;
  start: () => Promise<void>;
  toggle: () => void;
  stop: () => void;
  /** Drop the held take and close, delivering nothing (conversation mode's duck). */
  drop: () => void;
  dispose: () => void;
  hearingSnapshot: () => HearingSnapshot;
  subscribeLevel: (cb: (level: number) => void) => () => void;
  setVoiceVerifier: (verifier: VoiceVerifier | null) => void;
}
