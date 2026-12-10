import type { AvatarBridge } from "./AvatarBridge";
import { requestElevenLabsAudio } from "./elevenlabs.server";
import {
  configureSpeechUtterance,
  loadSpeechVolume,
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
    };
    globalThis.addEventListener?.("pointerdown", unlock, { once: true });
    globalThis.addEventListener?.("keydown", unlock, { once: true });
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

  // The gate's release (see THE GESTURE GATE above): the
  // unlock gesture calls this; the held line speaks at once,
  // through the very same road an unlocked line takes.
  flushHeld = () => {
    const held = heldLine;
    heldLine = null;
    noteHeld();
    if (held) void speakNow(held.text, held.onEnded, held.godId);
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
      return speakNow(text, onEnded, godId);
    },
    stop() {
      generation += 1;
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
