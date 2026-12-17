import type { AvatarBridge } from "./AvatarBridge";
import { requestElevenLabsAudio } from "./elevenlabs.server";
import {
  blessedSayRoadElement,
  primeSayRoadAudio,
  sayRoadContext,
  setSayRoadElementBusy,
} from "./sayRoadAudio";
import {
  configureSpeechUtterance,
  currentSpeechVoices,
  loadSpeechVolume,
  noteSayRoadPick,
  noteSpeechVoicePick,
  speechAudioGain,
  warmSpeechVoices,
  type SpeechGender,
} from "./speechVoice";

/**
 * THE OWNER'S PRONUNCIATION SPELLING (owner order, voice call
 * 2026-12-16): the word "router" is pronounced ROW-ter. Both of
 * the seat's standing voices lean British — the browser road's
 * picked voice is a British man's by design (speechVoice.ts),
 * and the neural road speaks the seat in en-GB-RyanNeural
 * (edgeTts.server.ts) — and a British reading of "router" is
 * ROOT-er, the reading he corrected. The engines take no
 * pronunciation order from this house, so the line the engines
 * READ carries the word spelled the way he says it: router is
 * handed over as "rowter". The spelling is the same length as
 * the word, so every length the paths measure off the line
 * (the speaking state's timing, the mouth's supply) stands
 * unchanged, and the respell rides ONLY the spoken string —
 * captions and the written record keep "router" as written,
 * because callers hand the provider the line and keep their
 * own copy for the page. Case is carried: Router speaks as
 * Rowter, ROUTER as ROWTER, routers as rowters.
 */
export function spokenText(text: string): string {
  return text.replace(/\brouters?\b/gi, (word) => {
    const spelled = word.toLowerCase().startsWith("routers")
      ? "rowters"
      : "rowter";
    if (word === word.toUpperCase()) return spelled.toUpperCase();
    if (word[0] === word[0]!.toUpperCase())
      return spelled[0]!.toUpperCase() + spelled.slice(1);
    return spelled;
  });
}

export type VoiceProvider = {
  /**
   * Speak a line. `godId` (owner expansion 2026-11-26) names the
   * god whose voice speaks it — the core resolves that god's
   * Voice Lab assignment; absent, the line is Anubis's.
   */
  speak(text: string, onEnded: () => void, godId?: string): Promise<void>;
  stop(): void;
};

type VoiceOptions = {
  voiceId?: string;
  /**
   * THE GODS ARE MEN (owner order 2026-11-22): the provider speaks
   * for the gods, so its browser voice is the deeper British man's
   * voice by default (speechVoice.ts). A provider speaking for a
   * woman passes "female" and gets a woman's voice — never the
   * reverse.
   */
  speakerGender?: SpeechGender;
  /**
   * A standing scale on this provider's loudness (default 1 —
   * his speech level, untouched). Conversation mode's listener
   * acknowledgments ride a provider of their own at a reduced
   * scale: a soft sound under his voice, never a line at full
   * reply volume (conversationMode.ts).
   */
  volumeScale?: number;
  /**
   * THE SEAT'S OWN PROVIDER DRIVES THE SPEAKING MARK
   * (owner field report 2026-12-11 ~06:55 CST): the seat's
   * provider — and only it — raises the bridge's SPEAKING
   * state, and only at a line's PROVEN start (the say
   * element's 'playing', the engine utterance's start), never
   * when the line is merely handed over. A line held at the
   * gesture gate or deferred to his next touch raises
   * nothing: the face no longer talks in silence while he
   * waits to click. A second provider on the same bridge
   * (the conversation listener's soft acknowledgments) leaves
   * this unset and never touches the mark.
   */
  drivesSeatState?: boolean;
};

export function createVoiceProvider(
  bridge: AvatarBridge,
  options: VoiceOptions = {},
): VoiceProvider {
  const voiceId = options.voiceId ?? import.meta.env["VITE_ELEVENLABS_VOICE_ID"];
  const speakerGender = options.speakerGender ?? "male";
  const volumeScale = Math.min(1, Math.max(0, options.volumeScale ?? 1));
  const drivesSeatState = options.drivesSeatState ?? false;
  // The proven start, marked on the bridge by the seat's own
  // provider only (see VoiceOptions.drivesSeatState): every
  // road calls this at the exact moment sound verifiably
  // begins, and no road calls it before.
  const noteProvenStart = () => {
    if (!drivesSeatState) return;
    try {
      bridge.setState("SPEAKING");
    } catch {
      /* the mark must never cost the line */
    }
  };
  // Engines publish their voice lists late; warm the cache now so
  // the first spoken line already carries the gods' voice.
  warmSpeechVoices();
  // THE GESTURE GATE (owner order 2026-12-09 — her reports
  // arriving as text with no voice): a line the PAGE initiates
  // (a proactive report, an idle-life line, a greeting that
  // outran his taps) reaches this provider before he has ever
  // touched the page, and a real browser drops it there — the
  // audio element's play() is refused by the autoplay policy
  // and an unprimed synthesis engine swallows the utterance —
  // while the words print, so from his chair she "spoke" in
  // text and said nothing. (The proof rig could never catch
  // it: headless Chromium reports permanent user activation —
  // hasBeenActive is true on a blank page — so every earlier
  // rig proof ran with the gate already open.) The law now:
  // a line spoken before his first interaction is HELD, not
  // dropped — the newest held line stands (an older held
  // line's waiter is released so no state machine hangs) —
  // and his first pointer or key press primes the engines
  // (the unlock below) and releases the held line in the
  // same gesture. The hold stands on the bridge
  // (setSoundWaiting) where the stage's top-left cluster
  // reads it as her SOUND WAITING mark: the locked state is
  // visible, quietly, never a silent swallow again.
  let gestureUnlocked = false;
  let heldLine: { text: string; onEnded: () => void; godId: string | undefined } | null = null;
  let flushHeld: () => void = () => undefined;
  // THE ENGINE'S PROVEN START (owner voice defect, 2026-12-09,
  // the FOURTH report of the same silence — ~19:59 CST, at
  // STARTUP: he opened the construct, she sat there, and no
  // voice came at all): this flag is the one fact every earlier
  // fix lacked. It stands true only when an utterance's start
  // event has actually been heard from the engine in this
  // provider's life — the engine demonstrably began a line.
  // It once ordered the roads (no network attempt before the
  // engine was proven); the neural say road superseded that
  // ordering (owner order 2026-12-10 — see dispatchSpeak), and
  // the flag now only records the engine's proof: the unlock
  // listener stands down once it stands. The DEFERRAL below
  // no longer asks either flag: a line no road could begin —
  // the say road's audio never played AND the engine accepted
  // the line and never began it — is deferred to his next
  // touch, proven or not, because a line that never started
  // was never spoken and the speaking mark tells the truth.
  let enginePrimed = false;
  // THE SAY ROAD'S PROVEN START (owner order 2026-12-10): the
  // audio element's 'playing' event has actually been heard —
  // the generated voice demonstrably began a line. Kept beside
  // enginePrimed as the record of which roads have ever made
  // a sound in this provider's life.
  let audioProven = false;
  // The deferred line's failsafe (see the deferral below):
  // a line waiting for his touch is released by the touch or
  // by this bound, never held past it, so no state machine
  // can hang on a line that waits forever.
  let deferTimer = 0;
  const DEFER_FAILSAFE_MS = 60_000;
  const noteHeld = () => {
    try {
      bridge.setSoundWaiting(heldLine !== null);
    } catch {
      /* the bridge's mark must never cost the line */
    }
  };
  const activationHeld = (): boolean => {
    if (gestureUnlocked) return false;
    try {
      const ua = (
        globalThis.navigator as
          | (Navigator & { userActivation?: { hasBeenActive: boolean } })
          | undefined
      )?.userActivation;
      // No activation API at all: the browser gives no
      // signal a line would be dropped, so nothing is held
      // on a guess — the gate closes only on the browser's
      // own word that no interaction has ever landed.
      if (!ua) return false;
      if (ua.hasBeenActive) {
        gestureUnlocked = true;
        return false;
      }
    } catch {
      return false;
    }
    return true;
  };
  // AUTOPLAY UNLOCK (owner defect 2026-11-22 — lines printed but
  // never heard): browsers start every AudioContext suspended until
  // the operator interacts with the page. His first click or
  // keypress warms one up and throws it away, which unlocks audio
  // for the page — so a line spoken after any interaction (a typed
  // command, a tap) is heard instead of dying in a suspended graph.
  //
  // THE SYNTHESIS PRIME (owner voice defect, 2026-12-08 — "I haven't
  // heard the voice at all; it's not talking at all"): the warm-up
  // above only ever unlocked WebAudio. On his phone there is no
  // Piper — /api/say answers 503 there and EVERY line rides the
  // browser's speechSynthesis — and iOS Safari drops synthesis that
  // was never first spoken inside a user gesture: the provider's
  // speak() is deeply async (the Piper attempt is awaited first), so
  // by the time the fallback called speak() the gesture was long
  // gone and the engine silently swallowed line after line while the
  // words printed on screen. The unlock now also primes the
  // synthesis engine inside the gesture itself — one silent,
  // zero-volume utterance — after which the engine accepts the
  // provider's programmatic lines. Desktop engines that never needed
  // the prime are unaffected (a volume-0 utterance says nothing).
  try {
    const unlock = () => {
      // THE SAY ROAD'S OWN PRIME rides every gesture too
      // (owner field report 2026-12-11 ~06:55 CST): the
      // module primer (sayRoadAudio.ts) stands from the
      // landing gate, but the gesture that reaches THIS
      // provider primes the road's exact element and context
      // again in the same task — the flush below hands the
      // held line to the say road inside this gesture, and
      // the road it meets is already blessed by it.
      primeSayRoadAudio();
      try {
        const warm = new AudioContext();
        void warm
          .resume()
          .catch(() => undefined)
          .finally(() => void warm.close().catch(() => undefined));
      } catch {
        /* no WebAudio here — the plain element path still applies */
      }
      warmSpeechVoices();
      try {
        const synth = globalThis.speechSynthesis;
        if (synth) {
          // A real syllable, not a blank (owner refinement,
          // 2026-12-08): a whitespace utterance is a no-op on
          // iOS — the engine treats it as nothing said and
          // stays unprimed, and her lines kept dying in the
          // same silence the prime exists to prevent. One
          // letter at zero volume is still silence to his ear
          // and a real utterance to the engine. Resume rides
          // along: iOS also leaves the engine PAUSED after an
          // interruption, and a paused engine accepts lines
          // and says none of them.
          const primer = new SpeechSynthesisUtterance("a");
          primer.volume = 0;
          try {
            // The primer's start is one of the two events
            // that can prove the engine (see enginePrimed
            // above): if even the silent letter begins, the
            // engine is primed and later lines may take the
            // network roads again.
            primer.addEventListener?.("start", () => {
              enginePrimed = true;
            });
          } catch {
            /* an engine without events proves itself on a real line instead */
          }
          try {
            synth.resume();
          } catch {
            /* an engine without a pause state must not cost the primer */
          }
          synth.speak(primer);
        }
      } catch {
        /* no synthesis engine here — the Piper/element paths still apply */
      }
      // The same gesture that primes the engines releases
      // any line the gate is holding (see THE GESTURE GATE
      // above): she says what she had to say the moment he
      // first touches the page, not never.
      gestureUnlocked = true;
      flushHeld();
      // THE UNLOCK STANDS UNTIL THE ENGINE IS PROVEN (owner
      // voice defect, 2026-12-09, fourth report): this
      // listener used to stand down after the FIRST gesture
      // ({ once: true }) whether or not the prime ever began
      // a sound — and in his standing flow it never fires at
      // all before the greeting, because his gestures land on
      // the gate and the sign-in, before this provider
      // exists. Now the unlock rides every gesture until an
      // utterance start proves the engine, then removes
      // itself: the gesture that finally primes her also
      // flushes the deferred greeting (flushHeld above), so
      // her held line is the first thing the roads are handed
      // once a touch lands — on the neural order (2026-12-10)
      // the say road carries it first, the primed engine
      // stands behind it as the fallback.
      if (enginePrimed) {
        try {
          globalThis.removeEventListener?.("pointerdown", unlock);
          globalThis.removeEventListener?.("keydown", unlock);
        } catch {
          /* a listener that cannot be removed simply no-ops above */
        }
      }
    };
    globalThis.addEventListener?.("pointerdown", unlock);
    globalThis.addEventListener?.("keydown", unlock);
  } catch {
    /* listener registration must never break the provider */
  }
  let audio: HTMLAudioElement | null = null;
  let audioContext: AudioContext | null = null;
  let objectUrl: string | null = null;
  // THE SHARED STAGE'S PER-LINE WIRING (sayRoadAudio.ts): a
  // media-element source may be created only once per element
  // per context, so sources are cached by element; the gain
  // is per line and is disconnected with it. The shared
  // context itself is NEVER closed by a line — it belongs to
  // the document, primed at his first touch and reused by
  // every line after.
  const elementSources = new WeakMap<
    HTMLAudioElement,
    MediaElementAudioSourceNode
  >();
  let lineGain: GainNode | null = null;
  // The envelope this provider currently holds on the bridge
  // as the speech sync (Fix: the talking clip's drive) — its
  // identity is the clear key, so this provider only ever
  // tears down its own sync.
  let publishedSync: Float32Array | null = null;
  const publishSpeechSync = (
    envelope: Promise<Float32Array | null>,
    element: HTMLAudioElement,
    gen: number,
  ) => {
    void envelope.then((env) => {
      if (!env || gen !== generation) return;
      publishedSync = env;
      try {
        bridge.setSpeechSync(env, () => element.currentTime);
      } catch {
        /* the sync must never cost the line */
      }
    });
  };
  let utterance: SpeechSynthesisUtterance | null = null;
  let animationFrame = 0;
  let generation = 0;
  // The browser road's start watchdog (see speakWithBrowser):
  // provider-scope so stop() can stand it down with the line.
  let speechWatchdog = 0;

  // The staged road's own sampler (see startStagedSampling
  // below): provider-scope so clearAudio — every line end,
  // every stop() — stills it with the line it served.
  let stopSampling: (() => void) | null = null;

  const clearAudio = () => {
    stopSampling?.();
    stopSampling = null;
    bridge.disconnectAudioSource();
    if (publishedSync) {
      try {
        bridge.clearSpeechSync(publishedSync);
      } catch {
        /* the teardown must never cost the next line */
      }
      publishedSync = null;
    }
    if (lineGain) {
      try {
        lineGain.disconnect();
      } catch {
        /* a gain that cannot disconnect is simply left silent */
      }
      lineGain = null;
    }
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audio = null;
    }
    setSayRoadElementBusy(false);
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
      objectUrl = null;
    }
    // The shared context is NOT closed: it is the document's
    // one say-road stage (sayRoadAudio.ts), primed at his
    // first touch; closing it would un-prime the road for the
    // next line — the very defect this pass repairs. The
    // reference is simply dropped.
    audioContext = null;
  };

  /**
   * THE PROVIDER SAMPLES THE ANALYSER ITSELF (owner field
   * report 2026-12-10 ~01:52 CST — "the mouth doesn't move
   * at all"): on the staged road the line's level lives in
   * the bridge's analyser, which the renderer samples per
   * frame — but a renderer standing down (its scene idle,
   * its loop throttled) starves the level, and the seat's
   * mouth reads that same level (AugiePresence's mouth
   * layer). While a staged line sounds, the provider samples
   * the analyser itself at frame rate, so the level the face
   * reads is the real audio's on every surface, renderer or
   * no renderer, for exactly the line's length: the loop
   * dies at the line's end (clearAudio stills it) and a
   * superseded line's generation mismatch stops it at its
   * next frame.
   */
  const startStagedSampling = (gen: number) => {
    let sampling = true;
    const sample = () => {
      if (!sampling || gen !== generation) return;
      bridge.sampleAudio();
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
    stopSampling = () => {
      sampling = false;
    };
  };

  /**
   * THE DIRECT ROAD'S OWN ENVELOPE (owner field report
   * 2026-12-10 ~22:24 CST — "He moved it just a little bit
   * and it wasn't on cue."): an element playing DIRECT (the
   * staging graph refused — its context would not run) has
   * no analyser to sample, and the drive it used to get was
   * a synthetic syllable sine — a fixed 95ms/410ms rhythm
   * that flapped the mouth on its own clock, in the line's
   * silences as readily as on its words: motion, never on
   * cue. The line's audio is already in hand as a blob
   * before it plays, so the road now DECODES it and reads
   * its real envelope: RMS per 20ms bucket, in the bridge's
   * own units (RMS × 4, the staged road's law), which the
   * element drive reads at the element's own currentTime —
   * the mouth opens on the word being heard and rests in
   * the gaps between words, for exactly the audio's length.
   * Any failure — no decoder on the surface, an undecodable
   * blob — answers null and the drive falls back to the
   * element's plain state (a steady mid level while it
   * plays, rest when it pauses): motion without an invented
   * rhythm. The decode starts the moment the blob lands and
   * runs beside the staging and the start wait, so it costs
   * the line no time.
   */
  const ENVELOPE_BUCKET_SECONDS = 0.02;
  const computeSpeechEnvelope = async (
    blob: Blob,
  ): Promise<Float32Array | null> => {
    try {
      const raw = await blob.arrayBuffer();
      if (raw.byteLength === 0) return null;
      type DecodeContext = {
        decodeAudioData: (data: ArrayBuffer) => Promise<AudioBuffer>;
        close?: () => Promise<void>;
      };
      let context: DecodeContext | null = null;
      const globalScope = globalThis as unknown as {
        OfflineAudioContext?: new (
          channels: number,
          length: number,
          sampleRate: number,
        ) => DecodeContext;
        AudioContext?: new () => DecodeContext;
      };
      if (globalScope.OfflineAudioContext) {
        context = new globalScope.OfflineAudioContext(1, 1, 44_100);
      } else if (globalScope.AudioContext) {
        context = new globalScope.AudioContext();
      }
      if (!context) return null;
      try {
        const buffer = await context.decodeAudioData(raw);
        const bucketSamples = Math.max(
          1,
          Math.floor(buffer.sampleRate * ENVELOPE_BUCKET_SECONDS),
        );
        const buckets = Math.max(
          1,
          Math.ceil(buffer.length / bucketSamples),
        );
        const envelope = new Float32Array(buckets);
        const channels: Float32Array[] = [];
        for (let c = 0; c < buffer.numberOfChannels; c++) {
          channels.push(buffer.getChannelData(c));
        }
        for (let b = 0; b < buckets; b++) {
          const start = b * bucketSamples;
          const end = Math.min(buffer.length, start + bucketSamples);
          let sum = 0;
          let count = 0;
          for (const channel of channels) {
            for (let i = start; i < end; i++) {
              const value = channel[i]!;
              sum += value * value;
              count++;
            }
          }
          const rms = count > 0 ? Math.sqrt(sum / count) : 0;
          envelope[b] = Math.max(0, Math.min(1, rms * 4));
        }
        return envelope;
      } finally {
        void context.close?.().catch(() => undefined);
      }
    } catch {
      return null;
    }
  };

  // THE START WATCHDOG'S BOUND: a healthy engine begins an
  // utterance in a few hundred milliseconds at the outside.
  // A line that has produced no start, no end, and no error
  // inside this window was accepted and never begun — the
  // silent acceptance named below.
  const SPEECH_START_WATCHDOG_MS = 1200;

  const speakWithBrowser = (text: string, onEnded: () => void) => {
    // One line, at most two attempts, one ending: the line's
    // waiter is released exactly once, by whichever attempt
    // settles it (see finish below).
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      if (speechWatchdog) {
        window.clearTimeout(speechWatchdog);
        speechWatchdog = 0;
      }
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
        animationFrame = 0;
      }
      utterance = null;
      bridge.setSpeechLevel(0);
      onEnded();
    };

    // THE DEFERRAL (owner voice defect, 2026-12-09, fourth
    // report; the composed law, owner order 2026-12-10): a
    // line that BOTH attempts failed to begin — on the say
    // road's fallback, so the generated audio never played
    // either — is not ended as if spoken. It is handed to
    // the gate's hold, the SOUND WAITING mark stands on the
    // bridge where he can see it, and his next touch speaks
    // the line inside that gesture (the unlock's flush rides
    // dispatchSpeak, whose first road is the say road, in
    // the gesture's own task). The failsafe bound releases
    // the waiter if no touch ever comes, so nothing hangs.
    const defer = () => {
      if (settled) return;
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
        animationFrame = 0;
      }
      if (speechWatchdog) {
        window.clearTimeout(speechWatchdog);
        speechWatchdog = 0;
      }
      try {
        globalThis.speechSynthesis?.cancel();
      } catch {
        /* the hold rides regardless of the engine's answer */
      }
      utterance = null;
      bridge.setSpeechLevel(0);
      // The newest line stands, as at the gate: an older held
      // line's waiter is released, never hung.
      heldLine?.onEnded();
      const settleFromDefer = () => finish();
      heldLine = { text, onEnded: settleFromDefer, godId: undefined };
      noteHeld();
      if (deferTimer) window.clearTimeout(deferTimer);
      deferTimer = window.setTimeout(() => {
        deferTimer = 0;
        if (heldLine?.onEnded === settleFromDefer) {
          heldLine = null;
          noteHeld();
        }
        finish();
      }, DEFER_FAILSAFE_MS);
    };

    const attempt = (useDefaultVoice: boolean) => {
      // THE ENGINE'S OWN WORD on whether this attempt ever
      // began: the start event, or an error/end that settles
      // it first. Until today nothing listened for the start —
      // the speaking state ran on the timer below whether the
      // engine said the line or said nothing, so a silently
      // swallowed line and a spoken one looked exactly alike
      // from his chair (owner field report 2026-12-09 ~18:32
      // CST, the third report of the same silence: she waves,
      // her speaking state plays, he hears no voice).
      let started = false;
      // A refused utterance (the engine has no voice to speak
      // with, or rejects the line outright) ends the speaking
      // state at once — the mouth must not play out a full fake
      // duration for words nobody heard (owner order
      // 2026-12-09: the speaking mark tells the truth too).
      let engineFailed = false;
      try {
        utterance = new SpeechSynthesisUtterance(text);
        // The gods' voice (owner order 2026-11-22): the deeper
        // British man's voice, his volume level at full by default —
        // never the browser's out-of-the-box default voice.
        configureSpeechUtterance(utterance, {
          gender: speakerGender,
          volume: loadSpeechVolume() * volumeScale,
        });
        if (useDefaultVoice) {
          // THE RETRY RIDES THE ENGINE'S OWN VOICE: the one
          // voice every device is guaranteed to be able to
          // speak — no pick, so nothing about the pick (a
          // listed-but-undownloaded voice is the standing
          // suspect for the silent acceptance) can silence it.
          try {
            utterance.voice = null;
          } catch {
            /* an engine that refuses the reset keeps the pick */
          }
          // The record follows the road actually taken: this
          // line rides the engine's own default voice, and the
          // cluster's readout says so (fourth pass, 2026-12-09).
          noteSpeechVoicePick({
            name: null,
            voiceURI: null,
            tier: null,
            offered: currentSpeechVoices().length,
          });
        }
        // UNSTICK THE ENGINE AT THE MOMENT OF SPEAKING (owner
        // refinement, 2026-12-08): the engine is resumed in the
        // same breath as the speak, every line, so a paused
        // engine can never swallow her voice.
        try {
          globalThis.speechSynthesis?.resume();
        } catch {
          /* engines without a pause state shrug this off */
        }
        globalThis.speechSynthesis?.speak(utterance);
      } catch (error) {
        console.error("Browser speech synthesis failed.", error);
        finish();
        return;
      }
      // An engine that offers no events at all keeps the
      // timed road (the standing doctrine below) — and the
      // timed road's start is the only proof such an engine
      // can give, so the seat's mark rises with it. An engine
      // WITH events proves itself on the start event alone;
      // nothing is marked here for it.
      if (utterance && typeof utterance.addEventListener !== "function") {
        noteProvenStart();
      }

      try {
        utterance.addEventListener?.("start", () => {
          started = true;
          // A begun line is the engine's proof (see
          // enginePrimed above): from here the configured
          // roads may carry later lines, and no line ever
          // needs the deferral again.
          enginePrimed = true;
          // The seat's SPEAKING mark rises HERE — at the
          // proven start, not at the hand-over (owner field
          // report 2026-12-11 ~06:55 CST).
          noteProvenStart();
        });
        utterance.addEventListener?.("error", () => {
          engineFailed = true;
        });
      } catch {
        /* an engine without events keeps the timed road */
      }
      const duration = 600 + text.length * 55;
      const startedAt = performance.now();
      const animate = () => {
        const elapsed = performance.now() - startedAt;
        if (engineFailed || elapsed > duration) {
          finish();
          return;
        }
        const syllable = Math.abs(Math.sin(elapsed / 95)) * (0.5 + 0.5 * Math.sin(elapsed / 410));
        bridge.setSpeechLevel(0.25 + syllable * 0.75);
        animationFrame = requestAnimationFrame(animate);
      };
      animate();

      if (!useDefaultVoice) {
        // THE WATCHDOG (owner voice defect, 2026-12-09 — the
        // root the earlier fixes never reached): every line on
        // his phone rides this road, and every line's path ran
        // a bare cancel() (the say path's stop, below) followed
        // by an AWAITED network attempt before speak() — the
        // cancel-then-speak-late pattern after which iOS
        // Safari's engine accepts utterances and begins none
        // of them, in complete silence, with no error event.
        // The prime (2026-12-08) and the resume (same day) each
        // treated a symptom of that state; neither verified the
        // line ever started, so the silence survived both. Now
        // the start is verified: if the engine has not begun
        // the line inside the bound, the stuck utterance is
        // cancelled and the line is spoken again AT ONCE, in
        // the same task, on the engine's own default voice —
        // and if even that never begins, the timed road ends
        // the speaking state as before, never a hang.
        speechWatchdog = window.setTimeout(() => {
          speechWatchdog = 0;
          if (settled || started || engineFailed) return;
          if (animationFrame) {
            cancelAnimationFrame(animationFrame);
            animationFrame = 0;
          }
          try {
            globalThis.speechSynthesis?.cancel();
          } catch {
            /* the retry's speak rides regardless */
          }
          attempt(true);
        }, SPEECH_START_WATCHDOG_MS);
      } else {
        // THE RETRY'S OWN WATCHDOG (owner voice defect,
        // 2026-12-09, fourth report; the gate widened, owner
        // order 2026-12-10): the first watchdog's re-speak was
        // the end of the road — if it too never began, the
        // timed animation simply played out and the line
        // ended unheard, indistinguishable from speech. That
        // second silent acceptance is exactly the unprimed-
        // engine signature, and the cure is not a third blind
        // attempt in another timer task: the line DEFERS to
        // his next touch (see defer above), which speaks it
        // inside a gesture — the one road an unprimed engine
        // cannot refuse. The deferral once asked whether the
        // engine had ever been proven; on the neural road's
        // order a line this function carries has ALREADY
        // failed the say road too, so no road began it, and
        // a line no road began defers, proven or not — the
        // speaking mark tells the truth.
        speechWatchdog = window.setTimeout(() => {
          speechWatchdog = 0;
          if (settled || started || engineFailed) return;
          defer();
        }, SPEECH_START_WATCHDOG_MS);
      }
    };

    attempt(false);
  };

  /**
   * Route generated audio through the stage at his level (owner
   * order 2026-11-22 — louder on the phone): the element itself at
   * full, then a gain stage turned up past unity feeds the bridge's
   * analyser chain, so app-generated speech lands clearly louder
   * than the raw file on phone speakers.
   *
   * SUSPENDED-CONTEXT GUARD (owner defect 2026-11-22): before the
   * operator's first interaction the browser holds every
   * AudioContext "suspended", and resume() can stay pending forever
   * without a gesture. The old code awaited resume() with no bound —
   * a line spoken before any click could hang the whole speak()
   * before play() was ever reached — and once an element is wired
   * into a suspended graph it outputs silence even while "playing".
   * So: try to resume with a short bound; only wire the element
   * into the graph when the context is actually running. When it
   * isn't, return false — the caller plays the element directly,
   * at full volume, through its own output. Returns true when the
   * staged graph carries it. (The context is now the shared
   * say-road stage — sayRoadAudio.ts — resumed inside his first
   * touch anywhere, so the guard is the rare road, not the
   * standing one; the shared context is never closed here.)
   */
  const stageAudio = async (element: HTMLAudioElement): Promise<boolean> => {
    // The provider's scale rides the gain when the graph
    // carries the line (below); an element that ends up
    // playing directly carries it on its own volume instead —
    // one application per road, never two.
    element.volume = 1;
    // THE STAGE IS THE SHARED ONE (owner field report
    // 2026-12-11 ~06:55 CST): the context is the document's
    // own say-road context (sayRoadAudio.ts), resumed inside
    // his first touch anywhere — the gate taps included — so
    // by the time a line stages, the graph stands RUNNING
    // instead of being born suspended per line and racing its
    // own resume. The suspended guard below stands for the
    // surfaces where no touch has landed yet: the element
    // then plays direct, and the context is left untouched
    // for the primer to wake — never closed, never replaced.
    const context = sayRoadContext();
    if (!context) {
      element.volume = volumeScale;
      return false;
    }
    try {
      await Promise.race([
        context.resume(),
        new Promise((resolve) => setTimeout(resolve, 300)),
      ]);
    } catch {
      /* a rejected resume lands in the state check below */
    }
    if (context.state !== "running") {
      element.volume = volumeScale;
      return false;
    }
    audioContext = context;
    let source = elementSources.get(element);
    if (!source) {
      try {
        source = context.createMediaElementSource(element);
      } catch {
        element.volume = volumeScale;
        return false;
      }
      elementSources.set(element, source);
    }
    try {
      source.disconnect();
    } catch {
      /* a source that cannot disconnect keeps only its old gain, silent */
    }
    const gain = context.createGain();
    gain.gain.value = speechAudioGain() * volumeScale;
    source.connect(gain);
    bridge.connectAudioSource(gain);
    lineGain = gain;
    return true;
  };

  // THE SAY ROAD'S BOUNDS: the fetch gets a quarter of a
  // minute at the outside (the neural synthesis answers in a
  // few seconds when it answers at all), and the element gets
  // three seconds to prove it began — a healthy element fires
  // 'playing' in well under one. A line whose audio has not
  // begun inside the bound never started, and the road has
  // failed it, whatever play() promised.
  const SAY_FETCH_TIMEOUT_MS = 15_000;
  const SAY_START_WATCHDOG_MS = 3_000;

  /**
   * Wait for the element's VERIFIED START: its 'playing'
   * event, the one proof sound is actually leaving the device
   * (owner order 2026-12-10). Resolves on that event; rejects
   * when the element errors, when play() itself is refused, or
   * when the bound passes with no start — the caller then
   * falls back to the engine, and the line is not counted as
   * spoken. A superseded line (stop() bumped the generation)
   * resolves quietly instead: it simply never speaks.
   */
  const waitForAudioStart = (
    element: HTMLAudioElement,
    gen: number,
  ): Promise<void> =>
    new Promise((resolve, reject) => {
      let settled = false;
      const cleanup = () => {
        window.clearTimeout(timer);
        element.removeEventListener("playing", onPlaying);
        element.removeEventListener("error", onError);
      };
      const succeed = () => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve();
      };
      const fail = (error: Error) => {
        if (settled) return;
        settled = true;
        cleanup();
        if (gen !== generation) resolve();
        else reject(error);
      };
      const onPlaying = () => succeed();
      const onError = () =>
        fail(new Error("The say road's audio would not play."));
      const timer = window.setTimeout(
        () =>
          fail(new Error("The say road's audio never began playing.")),
        SAY_START_WATCHDOG_MS,
      );
      element.addEventListener("playing", onPlaying);
      element.addEventListener("error", onError);
      element.play().then(
        () => undefined,
        (error: unknown) =>
          fail(
            error instanceof Error
              ? error
              : new Error("The say road's audio was refused."),
          ),
      );
    });

  /**
   * Wait for the element's real end: its 'ended' event (an
   * 'error' after the start ends the line too — it began, and
   * re-speaking a half-heard line would double it). The poll
   * is only a guard: a superseded line releases at once, and a
   * stalled element is bounded by its own duration plus a
   * grace, never by an estimate of the text.
   */
  const waitForAudioEnd = (
    element: HTMLAudioElement,
    gen: number,
  ): Promise<void> =>
    new Promise((resolve) => {
      let settled = false;
      const startedAt = Date.now();
      const finishWait = () => {
        if (settled) return;
        settled = true;
        window.clearInterval(poll);
        element.removeEventListener("ended", finishWait);
        element.removeEventListener("error", finishWait);
        resolve();
      };
      element.addEventListener("ended", finishWait);
      element.addEventListener("error", finishWait);
      const poll = window.setInterval(() => {
        if (gen !== generation || element.ended) {
          finishWait();
          return;
        }
        const limit =
          Number.isFinite(element.duration) && element.duration > 0
            ? element.duration * 1000 + 15_000
            : 120_000;
        if (Date.now() - startedAt > limit) finishWait();
      }, 250);
      if (element.ended) finishWait();
    });

  /**
   * The level for an element playing DIRECT (not staged
   * through the analyser graph, which carries the level
   * itself): the audio's OWN decoded envelope, read at the
   * element's own currentTime every frame (see
   * computeSpeechEnvelope) — the mouth opens on the word
   * being heard and rests in the gaps, for exactly the
   * audio's length. Until the envelope lands (it decodes
   * beside the line's start), and forever if the surface
   * cannot decode at all, the drive reads the element's
   * plain state: a steady mid level while it plays, rest
   * the moment it pauses or ends. The synthetic syllable
   * sine this road used to drive by is GONE (owner field
   * report 2026-12-10 ~22:24 CST): an invented rhythm is
   * never on cue.
   */
  const driveLevelFromElement = (
    element: HTMLAudioElement,
    gen: number,
    envelope: Promise<Float32Array | null>,
  ) => {
    let buckets: Float32Array | null = null;
    void envelope.then((ready) => {
      buckets = ready;
    });
    const tick = () => {
      if (gen !== generation || audio !== element) return;
      if (element.ended) {
        bridge.setSpeechLevel(0);
        return;
      }
      if (!element.paused) {
        if (buckets) {
          const at = Math.floor(
            element.currentTime / ENVELOPE_BUCKET_SECONDS,
          );
          bridge.setSpeechLevel(buckets[at] ?? 0);
        } else {
          bridge.setSpeechLevel(0.5);
        }
      } else {
        bridge.setSpeechLevel(0);
      }
      animationFrame = requestAnimationFrame(tick);
    };
    tick();
  };

  /**
   * The SAY road (owner item 2026-11-21 as Piper; owner order
   * 2026-12-10 as the FIRST road): /api/say generates the
   * line's audio on the server — Piper's Voice Lab WAV on the
   * Parrot, the neural MP3 where no Piper stands (the online
   * surface) — a real voice, smoother by construction than the
   * phone's engine. The speaking state follows the audio
   * element itself: the line counts as spoken only when its
   * 'playing' event fires, and it ends on its 'ended' event,
   * for exactly the length of the real audio. Throws when the
   * road cannot speak — route down, fetch refused, audio that
   * never begins — so the caller falls back to the browser
   * voice; the fallback is honest (the Logs/Test Area can
   * check /api/say directly).
   */
  const speakWithSay = async (
    text: string,
    onEnded: () => void,
    gen: number,
    godId?: string,
  ) => {
    const controller = new AbortController();
    const fetchTimer = window.setTimeout(
      () => controller.abort(),
      SAY_FETCH_TIMEOUT_MS,
    );
    let response: Response;
    try {
      response = await fetch("/api/say", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, ...(godId ? { godId } : {}) }),
        signal: controller.signal,
      });
    } finally {
      window.clearTimeout(fetchTimer);
    }
    if (!response.ok) throw new Error(`Say route answered ${response.status}`);
    // THE ROAD GOES ON THE RECORD before a sound is made: a
    // line the neural road carries is credited to it in the
    // readout ("Say road · Ryan (neural)"), never to the
    // engine it replaced. The Piper road keeps the lab's own
    // records and notes nothing here.
    if (response.headers.get("X-Augie-Voice-Road") === "edge") {
      const roadVoice = response.headers.get("X-Augie-Voice");
      const voiceName = roadVoice?.split("/").pop();
      if (voiceName) noteSayRoadPick(voiceName);
    }
    const blob = await response.blob();
    if (gen !== generation) return;
    // The direct road's envelope starts decoding NOW, beside
    // the staging and the start wait (see
    // computeSpeechEnvelope): if the graph carries the line
    // it is never read; if the element plays direct, it is
    // the mouth's cue sheet, already warm.
    const envelope = computeSpeechEnvelope(blob);
    objectUrl = URL.createObjectURL(blob);
    // THE LINE RIDES THE SHARED ELEMENT (owner field report
    // 2026-12-11 ~06:55 CST): the element his first touch
    // blessed — at the gate, at the sign-in, anywhere — is
    // the element the line sounds through, so a line the page
    // initiates is heard without a fresh tap on the stage.
    // A surface with no shared element (no Audio on it) keeps
    // the per-line element it always had. The prime's mute
    // never survives into a line: the element is unmuted and
    // marked busy, so a mid-line tap's prime leaves it alone.
    const shared = blessedSayRoadElement();
    if (shared) {
      setSayRoadElementBusy(true);
      shared.muted = false;
      shared.src = objectUrl;
      audio = shared;
    } else {
      audio = new Audio(objectUrl);
    }
    const staged = await stageAudio(audio);
    if (gen !== generation) return;
    const element = audio;
    await waitForAudioStart(element, gen);
    if (gen !== generation) return;
    // THE START IS PROVEN: sound is leaving the device in the
    // generated voice. From here the line is speaking for
    // exactly the audio's own length.
    audioProven = true;
    // The seat's SPEAKING mark rises at this proven start —
    // and the line's envelope goes on the bridge as the
    // speech sync, so the talking clip rides THIS line's own
    // envelope on THIS element's clock (owner verdict
    // 2026-12-11 ~06:59 CST).
    noteProvenStart();
    publishSpeechSync(envelope, element, gen);
    if (staged) startStagedSampling(gen);
    else driveLevelFromElement(element, gen, envelope);
    await waitForAudioEnd(element, gen);
    if (gen !== generation) return;
    clearAudio();
    bridge.setSpeechLevel(0);
    onEnded();
  };

  const speakNow = async (
    text: string,
    onEnded: () => void,
    godId?: string,
  ): Promise<void> => {
      // Every road below speaks the line the engines may read:
      // the owner's pronunciation spellings ride it (spokenText,
      // above) — the say road's request, the cloud request, and
      // the browser utterance all take this one string, so the
      // word is said his way whichever road carries the line.
      text = spokenText(text);
      const currentGeneration = ++generation;
      if (!voiceId) {
        // No cloud voice configured: the say road first (the
        // generated voice — Piper on this machine, the neural
        // voice online), the browser engine as the honest
        // fallback when the say road cannot speak the line.
        try {
          await speakWithSay(text, onEnded, currentGeneration, godId);
        } catch {
          if (currentGeneration !== generation) return;
          clearAudio();
          speakWithBrowser(text, onEnded);
        }
        return;
      }

      try {
        const { audioBase64, contentType } = await requestElevenLabsAudio({
          data: { text, voiceId },
        });
        if (currentGeneration !== generation) return;
        const binary = atob(audioBase64);
        const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
        const audioBlob = new Blob([bytes], { type: contentType });
        objectUrl = URL.createObjectURL(audioBlob);
        // The shared blessed element carries this road too
        // (see speakWithSay): one element, primed at his
        // first touch anywhere, for every generated line.
        const sharedEl = blessedSayRoadElement();
        if (sharedEl) {
          setSayRoadElementBusy(true);
          sharedEl.muted = false;
          sharedEl.src = objectUrl;
          audio = sharedEl;
        } else {
          audio = new Audio(objectUrl);
        }
        // The mouth's supply on this road too (the say road's
        // law, 2026-12-10): staged, the provider samples the
        // analyser for the line's length; direct, the audio's
        // own decoded envelope drives the level. Before this
        // pass this road fed the face nothing at all.
        const envelope = computeSpeechEnvelope(audioBlob);
        const staged = await stageAudio(audio);
        if (currentGeneration !== generation) return;
        const element = audio;
        if (staged) startStagedSampling(currentGeneration);
        else driveLevelFromElement(element, currentGeneration, envelope);
        audio.onended = () => {
          if (currentGeneration !== generation) return;
          clearAudio();
          bridge.setSpeechLevel(0);
          onEnded();
        };
        audio.onerror = () => {
          if (currentGeneration !== generation) return;
          clearAudio();
          bridge.setSpeechLevel(0);
          speakWithBrowser(text, onEnded);
        };
        await audio.play();
        if (currentGeneration !== generation) return;
        // play() resolving is this road's proven start: the
        // seat's mark rises, and the line's envelope goes on
        // the bridge as the speech sync, as on the say road.
        noteProvenStart();
        publishSpeechSync(envelope, element, currentGeneration);
      } catch (error) {
        if (currentGeneration !== generation) return;
        clearAudio();
        console.error("ElevenLabs speech failed; using browser speech.", error);
        speakWithBrowser(text, onEnded);
      }
  };

  // THE SAY ROAD GOES FIRST (owner order 2026-12-10 — "The
  // voice sounds super robotic. I need you to fix it to sound
  // way more smoother than it does."): four passes tuned the
  // phone's speech engine and it stayed robotic, because that
  // engine's voices are the ceiling. The road order is now
  // the reverse of the fourth pass's: EVERY line takes the
  // say road first — the generated voice (Piper's lab on the
  // Parrot, the neural voice online) — and the phone engine
  // speaks only when the say road fails the line. The fourth
  // pass's law is not repealed but carried into the new road:
  // a line counts as spoken only when sound actually starts
  // (the audio element's 'playing' event on this road, the
  // utterance's start event on the engine's), and a line no
  // road could begin defers with SOUND WAITING lit to his
  // next touch (the deferral in speakWithBrowser) instead of
  // ending unheard. The gesture gate above still holds a
  // page-initiated line until his first touch — the say road
  // is tried inside that touch's flush, like every road
  // before it.
  const dispatchSpeak = (
    text: string,
    onEnded: () => void,
    godId?: string,
  ): Promise<void> => {
    return speakNow(text, onEnded, godId);
  };

  // The gate's release (see THE GESTURE GATE above): the
  // unlock gesture calls this; the held line speaks at once,
  // through the very same road an unlocked line takes —
  // inside the gesture's own task, which is the one road an
  // unproven engine cannot refuse (see dispatchSpeak above).
  flushHeld = () => {
    if (deferTimer) {
      window.clearTimeout(deferTimer);
      deferTimer = 0;
    }
    const held = heldLine;
    heldLine = null;
    noteHeld();
    if (held) void dispatchSpeak(held.text, held.onEnded, held.godId);
  };

  return {
    speak(text, onEnded, godId) {
      if (activationHeld()) {
        // Held, not dropped: the newest line stands; a
        // replaced line's waiter is released so nothing that
        // waits on its end can hang on a line never spoken.
        heldLine?.onEnded();
        heldLine = { text, onEnded, godId };
        noteHeld();
        return Promise.resolve();
      }
      return dispatchSpeak(text, onEnded, godId);
    },
    stop() {
      generation += 1;
      // The seat's mark stands down with the line (the
      // driving provider only, see noteProvenStart): a stop
      // that lands mid-line never leaves SPEAKING standing
      // over silence.
      if (drivesSeatState) {
        try {
          if (bridge.state === "SPEAKING") bridge.setState("LISTENING");
        } catch {
          /* the stand-down must never cost the stop */
        }
      }
      if (deferTimer) {
        window.clearTimeout(deferTimer);
        deferTimer = 0;
      }
      if (heldLine) {
        const held = heldLine;
        heldLine = null;
        noteHeld();
        held.onEnded();
      }
      // NO BARE CANCEL AGAINST AN IDLE ENGINE (owner voice
      // defect, 2026-12-09 — the other half of the root in
      // speakWithBrowser's watchdog note): the say path calls
      // stop() before EVERY line, speaking or not, so on the
      // phone road every line was preceded by a cancel() fired
      // at an engine that had nothing playing, and the speak
      // itself landed only after an awaited network attempt —
      // the exact sequence after which iOS Safari's engine
      // takes later utterances in silence. A stop now cancels
      // only what is actually live — this provider's standing
      // utterance, or the engine's own report of speech
      // standing or underway — and an idle engine is left
      // untouched, so the next line's speak meets it clean.
      try {
        const synth = globalThis.speechSynthesis;
        if (utterance || synth?.speaking || synth?.pending) {
          synth?.cancel();
        }
      } catch {
        /* an engine that cannot report its state keeps the old road */
        try {
          globalThis.speechSynthesis?.cancel();
        } catch {
          /* no engine here at all */
        }
      }
      if (speechWatchdog) {
        window.clearTimeout(speechWatchdog);
        speechWatchdog = 0;
      }
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
        animationFrame = 0;
      }
      utterance = null;
      clearAudio();
    },
  };
}
