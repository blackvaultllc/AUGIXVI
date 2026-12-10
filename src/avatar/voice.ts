import type { AvatarBridge } from "./AvatarBridge";
import { requestElevenLabsAudio } from "./elevenlabs.server";
import {
  configureSpeechUtterance,
  currentSpeechVoices,
  loadSpeechVolume,
  noteSpeechVoicePick,
  speechAudioGain,
  warmSpeechVoices,
  type SpeechGender,
} from "./speechVoice";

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
};

export function createVoiceProvider(
  bridge: AvatarBridge,
  options: VoiceOptions = {},
): VoiceProvider {
  const voiceId = options.voiceId ?? import.meta.env["VITE_ELEVENLABS_VOICE_ID"];
  const speakerGender = options.speakerGender ?? "male";
  const volumeScale = Math.min(1, Math.max(0, options.volumeScale ?? 1));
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
  // Until it stands, NO line from this provider waits on a
  // network attempt before speaking (see dispatchSpeak below),
  // and a line the engine accepts but never begins is not
  // merely retried once and dropped — it is DEFERRED to his
  // next touch (see the deferral in speakWithBrowser), because
  // on his phone the standing flow defeats every earlier cure:
  // his gestures (the gate name, the sign-in taps) all land
  // BEFORE this provider exists, so the unlock's prime — the
  // only in-gesture utterance — never fires in the provider's
  // life before the greeting; the stage, seeing hasBeenActive,
  // fires her greeting on a 600ms timer; and that speak, called
  // from a timer after an awaited 503 fetch, is the unprimed
  // engine's first-ever utterance, which iOS Safari swallows
  // in silence. The 1200ms watchdog's one re-speak dies the
  // same death — it too lands outside any gesture, on an
  // engine still unprimed — and the timed road then ended the
  // line as if she had spoken. Prime, resume, cancel-discipline
  // and the verified start each treated one symptom; the
  // engine was simply never once spoken to inside a gesture.
  let enginePrimed = false;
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
      // the first thing the proven engine says is her line.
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
  let utterance: SpeechSynthesisUtterance | null = null;
  let animationFrame = 0;
  let generation = 0;
  // The browser road's start watchdog (see speakWithBrowser):
  // provider-scope so stop() can stand it down with the line.
  let speechWatchdog = 0;

  const clearAudio = () => {
    bridge.disconnectAudioSource();
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audio = null;
    }
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
      objectUrl = null;
    }
    if (audioContext) {
      void audioContext.close();
      audioContext = null;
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
    // report): a line that BOTH attempts failed to begin on
    // an engine that has never once been proven is not ended
    // as if spoken — it is handed to the gate's hold, the
    // SOUND WAITING mark stands on the bridge where he can
    // see it, and his next touch speaks the line inside that
    // gesture (the unlock's flush rides dispatchSpeak, whose
    // unproven-engine road is this very function, called in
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

      try {
        utterance.addEventListener?.("start", () => {
          started = true;
          // A begun line is the engine's proof (see
          // enginePrimed above): from here the configured
          // roads may carry later lines, and no line ever
          // needs the deferral again.
          enginePrimed = true;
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
        // 2026-12-09, fourth report): the first watchdog's
        // re-speak was the end of the road — if it too never
        // began, the timed animation simply played out and
        // the line ended unheard, indistinguishable from
        // speech. On an engine that has never been proven,
        // that second silent acceptance is exactly the
        // unprimed-engine signature, and the cure is not a
        // third blind attempt in another timer task: the
        // line DEFERS to his next touch (see defer above),
        // which speaks it inside a gesture — the one road
        // an unprimed engine cannot refuse. On a proven
        // engine the retry's failure is a different fault
        // and the timed road ends the line as before.
        speechWatchdog = window.setTimeout(() => {
          speechWatchdog = 0;
          if (settled || started || engineFailed) return;
          if (enginePrimed) return;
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
   * operator's first interaction the browser holds every new
   * AudioContext "suspended", and resume() can stay pending forever
   * without a gesture. The old code awaited resume() with no bound —
   * a line spoken before any click could hang the whole speak()
   * before play() was ever reached — and once an element is wired
   * into a suspended graph it outputs silence even while "playing".
   * So: try to resume with a short bound; only wire the element
   * into the graph when the context is actually running. When it
   * isn't, close the context untouched and return false — the
   * caller plays the element directly, at full volume, through its
   * own output. Returns true when the staged graph carries it.
   */
  const stageAudio = async (element: HTMLAudioElement): Promise<boolean> => {
    // The provider's scale rides the gain when the graph
    // carries the line (below); an element that ends up
    // playing directly carries it on its own volume instead —
    // one application per road, never two.
    element.volume = 1;
    let context: AudioContext;
    try {
      context = new AudioContext();
    } catch {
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
      void context.close().catch(() => undefined);
      element.volume = volumeScale;
      return false;
    }
    audioContext = context;
    const source = context.createMediaElementSource(element);
    const gain = context.createGain();
    gain.gain.value = speechAudioGain() * volumeScale;
    source.connect(gain);
    bridge.connectAudioSource(gain);
    return true;
  };

  /**
   * Piper (owner item 2026-11-21): Augie's LOCAL voice, generated by
   * Piper on this machine via /api/say — no cloud, works grid-down.
   * Throws when Piper isn't installed/answering so the caller falls
   * back to the browser voice; the fallback is honest (the Logs/Test
   * Area can check /api/say directly).
   */
  const speakWithPiper = async (
    text: string,
    onEnded: () => void,
    gen: number,
    godId?: string,
  ) => {
    const response = await fetch("/api/say", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, ...(godId ? { godId } : {}) }),
    });
    if (!response.ok) throw new Error(`Piper route answered ${response.status}`);
    const blob = await response.blob();
    if (gen !== generation) return;
    objectUrl = URL.createObjectURL(blob);
    audio = new Audio(objectUrl);
    await stageAudio(audio);
    audio.onended = () => {
      if (gen !== generation) return;
      clearAudio();
      bridge.setSpeechLevel(0);
      onEnded();
    };
    audio.onerror = () => {
      if (gen !== generation) return;
      clearAudio();
      bridge.setSpeechLevel(0);
      speakWithBrowser(text, onEnded);
    };
    await audio.play();
  };

  const speakNow = async (
    text: string,
    onEnded: () => void,
    godId?: string,
  ): Promise<void> => {
      const currentGeneration = ++generation;
      if (!voiceId) {
        // No cloud voice configured: Piper (local) first, browser as
        // the honest fallback when Piper isn't on this host.
        try {
          await speakWithPiper(text, onEnded, currentGeneration, godId);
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
        objectUrl = URL.createObjectURL(new Blob([bytes], { type: contentType }));
        audio = new Audio(objectUrl);
        await stageAudio(audio);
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
      } catch (error) {
        if (currentGeneration !== generation) return;
        clearAudio();
        console.error("ElevenLabs speech failed; using browser speech.", error);
        speakWithBrowser(text, onEnded);
      }
  };

  // THE FIRST LINE RIDES THE ENGINE DIRECTLY (owner voice
  // defect, 2026-12-09, fourth report): until an utterance
  // start has PROVEN the engine (enginePrimed above), a line
  // takes the browser road at once, in the caller's own task
  // — no awaited network attempt (the Piper fetch that 503s
  // on the online surface, the cloud voice fetch) stands
  // between the call and speak(). That ordering is the whole
  // repair for the startup greeting: when the stage's first
  // interaction fires her line, speak() lands inside the
  // gesture itself; when the line fires from the stage's
  // timer (his sign-in already spent the session's gestures
  // before this provider existed), it at least lands at once,
  // and if the unproven engine swallows it anyway, the
  // verified-start watchdogs defer it to his next touch
  // instead of ending it unheard. Once a line has begun, the
  // configured roads carry later lines as they always have.
  const dispatchSpeak = (
    text: string,
    onEnded: () => void,
    godId?: string,
  ): Promise<void> => {
    if (!enginePrimed) {
      speakWithBrowser(text, onEnded);
      return Promise.resolve();
    }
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
