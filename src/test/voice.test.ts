import { afterEach, describe, expect, it, vi } from "vitest";
import { AvatarBridge } from "@/avatar/AvatarBridge";

const { requestElevenLabsAudio } = vi.hoisted(() => ({
  requestElevenLabsAudio: vi.fn(),
}));

vi.mock("@/avatar/elevenlabs.server", () => ({ requestElevenLabsAudio }));

import { createVoiceProvider } from "@/avatar/voice";
import {
  loadSpeechVolume,
  noteSpeechVoicePick,
  pickSpeechVoice,
  saveSpeechVolume,
  speechAudioGain,
  speechVoicePickRecord,
} from "@/avatar/speechVoice";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("voice provider", () => {
  it("uses browser speech when no ElevenLabs voice is configured", async () => {
    const speak = vi.fn();
    const speech = { speak, cancel: vi.fn() };
    class MockUtterance {
      rate = 1;
      pitch = 1;
      constructor(readonly text: string) {}
    }
    vi.stubGlobal("speechSynthesis", speech);
    vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn(() => 1),
    );
    const provider = createVoiceProvider(new AvatarBridge(), { voiceId: "" });

    await provider.speak("Fallback voice.", vi.fn());

    expect(speak).toHaveBeenCalledWith(expect.objectContaining({ text: "Fallback voice." }));
    expect(requestElevenLabsAudio).not.toHaveBeenCalled();
    provider.stop();
  });

  it("resumes the engine in the same breath as the speak — a paused engine swallows lines whole", async () => {
    // The defect this pins (owner refinement, 2026-12-08): he has
    // not heard her say a word since the swap. On the phone road
    // every line passes a cancel() and an awaited network attempt
    // before speak() — the exact pattern after which iOS leaves
    // speechSynthesis PAUSED, accepting utterances and saying
    // none of them. The speak invocation itself is captured
    // here: resume() first, then speak() with the line, the
    // gods' pitch, and his standing volume — the actual call
    // and its parameters, not a state change.
    const calls: string[] = [];
    const utterances: { text: string; pitch: number; volume: number }[] = [];
    const speak = vi.fn((utterance: { text: string; pitch: number; volume: number }) => {
      calls.push("speak");
      utterances.push(utterance);
    });
    const resume = vi.fn(() => {
      calls.push("resume");
    });
    const speech = { speak, resume, cancel: vi.fn(), getVoices: vi.fn(() => []) };
    class MockUtterance {
      rate = 1;
      pitch = 1;
      volume = 1;
      voice: unknown = null;
      constructor(readonly text: string) {}
    }
    vi.stubGlobal("speechSynthesis", speech);
    vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn(() => 1),
    );
    const provider = createVoiceProvider(new AvatarBridge(), { voiceId: "" });

    await provider.speak("I can hear you.", vi.fn());

    expect(calls).toEqual(["resume", "speak"]);
    const utterance = utterances[0] as { text: string; pitch: number; volume: number };
    expect(utterance.text).toBe("I can hear you.");
    expect(utterance.pitch).toBe(0.5);
    expect(utterance.volume).toBe(loadSpeechVolume());
    provider.stop();
  });

  it("primes speech synthesis inside the first gesture — iOS drops unprimed synthesis", () => {
    // The defect this pins (owner, 2026-12-08): on his phone every
    // line rides speechSynthesis (no Piper there), and iOS Safari
    // silently swallows synthesis that was never first spoken inside
    // a user gesture — the old unlock warmed only WebAudio, so the
    // words printed and no voice ever sounded.
    const speak = vi.fn();
    const speech = { speak, cancel: vi.fn(), getVoices: vi.fn(() => []) };
    class MockUtterance {
      rate = 1;
      pitch = 1;
      volume = 1;
      constructor(readonly text: string) {}
    }
    vi.stubGlobal("speechSynthesis", speech);
    vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
    const provider = createVoiceProvider(new AvatarBridge(), { voiceId: "" });
    speak.mockClear();

    window.dispatchEvent(new Event("pointerdown"));

    expect(speak).toHaveBeenCalledWith(expect.objectContaining({ volume: 0 }));
    provider.stop();
  });
});

describe("the gesture gate — a line before his first touch is held, not dropped (owner order 2026-12-09)", () => {
  function stubLockedPage() {
    const speak = vi.fn();
    const speech = { speak, cancel: vi.fn(), resume: vi.fn(), getVoices: vi.fn(() => []) };
    class MockUtterance {
      rate = 1;
      pitch = 1;
      volume = 1;
      voice: unknown = null;
      constructor(readonly text: string) {}
    }
    vi.stubGlobal("speechSynthesis", speech);
    vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn(() => 1),
    );
    Object.defineProperty(window.navigator, "userActivation", {
      value: { hasBeenActive: false },
      configurable: true,
    });
    return { speak };
  }

  afterEach(() => {
    Object.defineProperty(window.navigator, "userActivation", {
      value: undefined,
      configurable: true,
    });
  });

  it("holds a page-initiated line until the first gesture, marks SOUND WAITING on the bridge, then speaks it", async () => {
    const { speak } = stubLockedPage();
    const bridge = new AvatarBridge();
    const provider = createVoiceProvider(bridge, { voiceId: "" });

    await provider.speak("Business is steady. Nothing needed.", vi.fn());
    // Nothing reached the engine — and the hold is on the bridge.
    expect(speak).not.toHaveBeenCalled();
    expect(bridge.soundWaiting).toBe(true);

    window.dispatchEvent(new Event("pointerdown"));
    // The primer speaks inside the gesture; the held line follows.
    await new Promise((resolve) => setTimeout(resolve, 25));
    expect(bridge.soundWaiting).toBe(false);
    const texts = speak.mock.calls.map((call) => (call[0] as { text: string }).text);
    expect(texts).toContain("Business is steady. Nothing needed.");
    provider.stop();
  });

  it("the newest held line stands — a replaced line's waiter is released, never hung", async () => {
    const { speak } = stubLockedPage();
    const bridge = new AvatarBridge();
    const provider = createVoiceProvider(bridge, { voiceId: "" });
    const firstEnded = vi.fn();

    await provider.speak("First report.", firstEnded);
    await provider.speak("Second report.", vi.fn());
    expect(firstEnded).toHaveBeenCalledTimes(1);
    expect(bridge.soundWaiting).toBe(true);

    window.dispatchEvent(new Event("pointerdown"));
    await new Promise((resolve) => setTimeout(resolve, 25));
    const texts = speak.mock.calls.map((call) => (call[0] as { text: string }).text);
    expect(texts).toContain("Second report.");
    expect(texts).not.toContain("First report.");
    provider.stop();
  });

  it("stop() releases a held line's waiter and clears the mark", async () => {
    stubLockedPage();
    const bridge = new AvatarBridge();
    const provider = createVoiceProvider(bridge, { voiceId: "" });
    const ended = vi.fn();
    await provider.speak("Held line.", ended);
    expect(bridge.soundWaiting).toBe(true);
    provider.stop();
    expect(ended).toHaveBeenCalledTimes(1);
    expect(bridge.soundWaiting).toBe(false);
  });
});

describe("the silent acceptance — a line the engine never begins (owner voice defect 2026-12-09)", () => {
  // The defect these pin (his third report of the same
  // silence, 2026-12-09 ~18:32 CST): on his phone every line
  // rides the browser engine, and every line's path ran a
  // bare cancel() (the say path's stop before each line)
  // followed by an awaited network attempt before speak() —
  // after which iOS Safari's engine accepts utterances and
  // begins none of them, silently, with no error event, while
  // the provider's timed speaking state played out as if she
  // had spoken. Two repairs are pinned here: stop() never
  // cancels an idle engine, and a line the engine never
  // begins is verified against the start event and spoken
  // again on the engine's own default voice.
  function stubEngine() {
    const speak = vi.fn();
    const cancel = vi.fn();
    const resume = vi.fn();
    const voices = [{ name: "Google UK English Male", lang: "en-GB" }];
    const speech = {
      speak,
      cancel,
      resume,
      getVoices: vi.fn(() => voices),
      speaking: false,
      pending: false,
    };
    class MockUtterance {
      rate = 1;
      pitch = 1;
      volume = 1;
      voice: unknown = null;
      listeners = new Map<string, (() => void)[]>();
      constructor(readonly text: string) {}
      addEventListener(type: string, cb: () => void) {
        const list = this.listeners.get(type) ?? [];
        list.push(cb);
        this.listeners.set(type, list);
      }
    }
    vi.stubGlobal("speechSynthesis", speech);
    vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn(() => 1),
    );
    return { speak, cancel, speech };
  }

  it("stop() leaves an idle engine untouched — no bare cancel before a line", () => {
    const { cancel } = stubEngine();
    const provider = createVoiceProvider(new AvatarBridge(), { voiceId: "" });
    provider.stop();
    expect(cancel).not.toHaveBeenCalled();
  });

  it("stop() still cancels a line that is actually live", async () => {
    const { cancel } = stubEngine();
    const provider = createVoiceProvider(new AvatarBridge(), { voiceId: "" });
    await provider.speak("A line underway.", vi.fn());
    provider.stop();
    expect(cancel).toHaveBeenCalled();
  });

  it("a line the engine accepts but never begins is spoken again on the engine's own voice", async () => {
    vi.useFakeTimers();
    try {
      const { speak, cancel } = stubEngine();
      const provider = createVoiceProvider(new AvatarBridge(), { voiceId: "" });

      await provider.speak("Can you hear me now.", vi.fn());
      expect(speak).toHaveBeenCalledTimes(1);
      const first = speak.mock.calls[0]?.[0] as { voice: { name: string } | null };
      // The first attempt rides the picked voice, as standing.
      expect(first.voice?.name).toBe("Google UK English Male");

      // The engine never fires start: the watchdog finds the
      // line unbegun, cancels the stuck utterance, and speaks
      // the line again at once — with NO voice pick, the
      // engine's own voice, the one road that cannot be
      // silenced by a pick the device cannot speak.
      vi.advanceTimersByTime(1200);
      expect(cancel).toHaveBeenCalledTimes(1);
      expect(speak).toHaveBeenCalledTimes(2);
      const second = speak.mock.calls[1]?.[0] as { voice: unknown; text: string };
      expect(second.text).toBe("Can you hear me now.");
      expect(second.voice).toBeNull();
      provider.stop();
    } finally {
      vi.useRealTimers();
    }
  });

  it("the pick goes on the record — the cluster's readout names the voice the line rode (fourth pass, 2026-12-09 ~23:08)", async () => {
    const { speak } = stubEngine();
    const provider = createVoiceProvider(new AvatarBridge(), { voiceId: "" });
    noteSpeechVoicePick(null);
    await provider.speak("A line for the record.", vi.fn());
    expect(speak).toHaveBeenCalledTimes(1);
    expect(speechVoicePickRecord()).toEqual({
      name: "Google UK English Male",
      voiceURI: null,
      tier: 1,
      offered: 1,
    });
    provider.stop();
  });

  it("the default-voice retry overwrites the record — the readout tells the road actually taken", async () => {
    vi.useFakeTimers();
    try {
      const { speak } = stubEngine();
      const provider = createVoiceProvider(new AvatarBridge(), { voiceId: "" });
      noteSpeechVoicePick(null);
      await provider.speak("Can you hear me now.", vi.fn());
      expect(speechVoicePickRecord()?.name).toBe("Google UK English Male");
      // The engine never begins the line: the watchdog speaks
      // it again on the engine's own voice, and the record
      // follows — the readout now says the line rode the
      // default, not the pick it first carried.
      vi.advanceTimersByTime(1200);
      expect(speak).toHaveBeenCalledTimes(2);
      expect(speechVoicePickRecord()).toEqual({
        name: null,
        voiceURI: null,
        tier: null,
        offered: 1,
      });
      provider.stop();
    } finally {
      vi.useRealTimers();
    }
  });

  it("a line the engine begins stands — no watchdog retry rides over real speech", async () => {
    vi.useFakeTimers();
    try {
      const { speak } = stubEngine();
      const provider = createVoiceProvider(new AvatarBridge(), { voiceId: "" });

      await provider.speak("A line she actually says.", vi.fn());
      const utterance = speak.mock.calls[0]?.[0] as {
        listeners: Map<string, (() => void)[]>;
      };
      for (const cb of utterance.listeners.get("start") ?? []) cb();
      vi.advanceTimersByTime(5000);
      expect(speak).toHaveBeenCalledTimes(1);
      provider.stop();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("the unproven engine — the fourth report: no voice at startup (owner voice defect 2026-12-09 ~19:59 CST)", () => {
  // The defect these pin: he opened the construct on his
  // phone, she sat there, and NO voice came at all — the
  // greeting included. His gestures (the gate name, the
  // sign-in) all land before the voice provider exists, so
  // the unlock's prime never fires in the provider's life;
  // the stage fires her greeting on a timer; and every line
  // still awaited the Piper fetch (a guaranteed 503 on the
  // online surface) before speak() — an unprimed iOS engine
  // swallows such lines whole, the one watchdog re-speak
  // dies the same death outside any gesture, and the timed
  // road ended the line as if she had spoken. The repairs
  // pinned here: until an utterance start PROVES the
  // engine, a line rides the browser road at once in the
  // caller's own task (no network first); and a line no
  // attempt could begin on an unproven engine DEFERS to
  // his next touch — SOUND WAITING lit, waiter unreleased —
  // instead of ending unheard.
  function stubEngine() {
    const speak = vi.fn();
    const cancel = vi.fn();
    const resume = vi.fn();
    const voices = [{ name: "Google UK English Male", lang: "en-GB" }];
    const speech = {
      speak,
      cancel,
      resume,
      getVoices: vi.fn(() => voices),
      speaking: false,
      pending: false,
    };
    class MockUtterance {
      rate = 1;
      pitch = 1;
      volume = 1;
      voice: unknown = null;
      listeners = new Map<string, (() => void)[]>();
      constructor(readonly text: string) {}
      addEventListener(type: string, cb: () => void) {
        const list = this.listeners.get(type) ?? [];
        list.push(cb);
        this.listeners.set(type, list);
      }
    }
    vi.stubGlobal("speechSynthesis", speech);
    vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn(() => 1),
    );
    return { speak, cancel, speech };
  }

  it("the first line takes the browser road at once — no network attempt stands before speak()", async () => {
    const { speak } = stubEngine();
    // A Piper fetch that never settles: on the old road the
    // line's speak() waited behind it and landed outside
    // every gesture; the fetch must not even be attempted
    // before the engine is proven.
    const fetchSpy = vi.fn(() => new Promise<Response>(() => undefined));
    vi.stubGlobal("fetch", fetchSpy);
    const provider = createVoiceProvider(new AvatarBridge(), { voiceId: "" });

    const pending = provider.speak("I am Ma'at, and I hold this seat.", vi.fn());
    // The speak landed synchronously, in the caller's task.
    expect(speak).toHaveBeenCalledTimes(1);
    expect(fetchSpy).not.toHaveBeenCalled();
    await pending;
    provider.stop();
  });

  it("a line no attempt could begin on an unproven engine is deferred to his next touch, not ended unheard", async () => {
    vi.useFakeTimers();
    try {
      const { speak } = stubEngine();
      const bridge = new AvatarBridge();
      const provider = createVoiceProvider(bridge, { voiceId: "" });
      const ended = vi.fn();

      await provider.speak("I am Ma'at, and I hold this seat.", ended);
      expect(speak).toHaveBeenCalledTimes(1);
      // First watchdog: the stuck line is re-spoken on the
      // engine's own voice (the standing repair).
      vi.advanceTimersByTime(1200);
      expect(speak).toHaveBeenCalledTimes(2);
      // The retry never begins either: on an unproven engine
      // that is the unprimed signature — the line now DEFERS.
      // The mark stands and the waiter is NOT released: she
      // has not spoken, and nothing may proceed as if she had.
      vi.advanceTimersByTime(1200);
      expect(bridge.soundWaiting).toBe(true);
      expect(ended).not.toHaveBeenCalled();

      // His next touch speaks the held line inside the
      // gesture (the primer rides the same dispatch; the
      // held line is the last word the engine is handed).
      window.dispatchEvent(new Event("pointerdown"));
      expect(bridge.soundWaiting).toBe(false);
      const texts = speak.mock.calls.map(
        (call) => (call[0] as { text: string }).text,
      );
      expect(texts[texts.length - 1]).toBe("I am Ma'at, and I hold this seat.");
      provider.stop();
    } finally {
      vi.useRealTimers();
    }
  });

  it("once a line has begun, later lines take the network road again", async () => {
    const { speak } = stubEngine();
    const fetchSpy = vi.fn(() => Promise.reject(new Error("no Piper here")));
    vi.stubGlobal("fetch", fetchSpy);
    const provider = createVoiceProvider(new AvatarBridge(), { voiceId: "" });

    await provider.speak("The first line.", vi.fn());
    expect(fetchSpy).not.toHaveBeenCalled();
    const first = speak.mock.calls[0]?.[0] as {
      listeners: Map<string, (() => void)[]>;
    };
    for (const cb of first.listeners.get("start") ?? []) cb();

    // The engine is proven now: the next line tries Piper
    // first (the fetch fires) and falls back to the browser
    // when Piper does not answer — the standing roads.
    await provider.speak("The second line.", vi.fn());
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/say",
      expect.objectContaining({ method: "POST" }),
    );
    const texts = speak.mock.calls.map(
      (call) => (call[0] as { text: string }).text,
    );
    expect(texts).toContain("The second line.");
    provider.stop();
  });
});

describe("the gods' voice — British, male, loud (owner order 2026-11-22)", () => {
  const fakeVoice = (name: string, lang: string) =>
    ({ name, lang }) as SpeechSynthesisVoice;

  const VOICES = [
    fakeVoice("Microsoft Zira - English (United States)", "en-US"),
    fakeVoice("Google US English", "en-US"),
    fakeVoice("Google UK English Female", "en-GB"),
    fakeVoice("Google UK English Male", "en-GB"),
    fakeVoice("Microsoft David - English (United States)", "en-US"),
  ];

  it("picks the deeper British man's voice over the default woman's voice", () => {
    expect(pickSpeechVoice(VOICES)?.name).toBe("Google UK English Male");
  });

  it("a KNOWN man's voice outranks a British voice whose gender is unknown (pass 7)", () => {
    // His phone's failure (owner order 2026-11-27 ~23:03 CST):
    // an unknown-gender British voice can be a woman's, and it
    // used to outrank a voice known to be a man's. The known man
    // wins now.
    const picked = pickSpeechVoice([
      fakeVoice("Google UK English", "en-GB"),
      fakeVoice("Microsoft David - English (United States)", "en-US"),
    ]);
    expect(picked?.name).toBe("Microsoft David - English (United States)");
  });

  it("never gives a god a woman's voice — 'female' is not read as 'male'", () => {
    const picked = pickSpeechVoice([
      fakeVoice("Google UK English Female", "en-GB"),
      fakeVoice("Microsoft David - English (United States)", "en-US"),
    ]);
    expect(picked?.name).toBe("Microsoft David - English (United States)");
  });

  // THE QUALITY LADDER (owner field report 2026-12-09 ~22:07
  // CST — "the voice of Osiris sounds too robotic"): on Apple
  // devices the same name ships in grades and the grade rides
  // the voiceURI — compact is the small robotic build every
  // device carries by default, enhanced/premium are the full
  // voices. The name alone cannot tell the twins apart.
  const appleVoice = (name: string, lang: string, voiceURI: string) =>
    ({ name, lang, voiceURI }) as SpeechSynthesisVoice;

  it("an enhanced namesake beats its compact twin — same name, better build", () => {
    const picked = pickSpeechVoice([
      appleVoice("Daniel", "en-GB", "com.apple.voice.compact.en-GB.Daniel"),
      appleVoice("Daniel", "en-GB", "com.apple.voice.enhanced.en-GB.Daniel"),
    ]);
    expect(picked?.voiceURI).toBe("com.apple.voice.enhanced.en-GB.Daniel");
  });

  it("a premium namesake beats the enhanced one", () => {
    const picked = pickSpeechVoice([
      appleVoice("Daniel", "en-GB", "com.apple.voice.enhanced.en-GB.Daniel"),
      appleVoice("Daniel", "en-GB", "com.apple.voice.premium.en-GB.Daniel"),
    ]);
    expect(picked?.voiceURI).toBe("com.apple.voice.premium.en-GB.Daniel");
  });

  it("a compact voice is never picked while a better voice stands on the device", () => {
    const picked = pickSpeechVoice([
      appleVoice("Daniel", "en-GB", "com.apple.voice.compact.en-GB.Daniel"),
      fakeVoice("Microsoft David - English (United States)", "en-US"),
    ]);
    expect(picked?.name).toBe("Microsoft David - English (United States)");
  });

  it("compact is still the pick when it is all the device offers this speaker", () => {
    const picked = pickSpeechVoice([
      appleVoice("Daniel", "en-GB", "com.apple.voice.compact.en-GB.Daniel"),
      appleVoice("Samantha", "en-US", "com.apple.voice.compact.en-US.Samantha"),
    ]);
    expect(picked?.voiceURI).toBe("com.apple.voice.compact.en-GB.Daniel");
  });

  it("a woman's better voice never pulls a god off a compact man's voice", () => {
    // The exclusion is judged among the voices usable for
    // THIS speaker: her enhanced voice does not strand him
    // with no pick at all.
    const picked = pickSpeechVoice([
      appleVoice("Daniel", "en-GB", "com.apple.voice.compact.en-GB.Daniel"),
      appleVoice("Samantha", "en-US", "com.apple.voice.enhanced.en-US.Samantha"),
    ]);
    expect(picked?.voiceURI).toBe("com.apple.voice.compact.en-GB.Daniel");
  });

  it("a female speaker gets the enhanced build of her voice, not the compact one", () => {
    const picked = pickSpeechVoice(
      [
        appleVoice("Samantha", "en-US", "com.apple.voice.compact.en-US.Samantha"),
        appleVoice("Samantha", "en-US", "com.apple.voice.enhanced.en-US.Samantha"),
      ],
      "female",
    );
    expect(picked?.voiceURI).toBe("com.apple.voice.enhanced.en-US.Samantha");
  });

  it("an enhanced pick is spoken at the gentler depth — the full voice carries its own depth", async () => {
    const voices = [
      appleVoice("Daniel", "en-GB", "com.apple.voice.compact.en-GB.Daniel"),
      appleVoice("Daniel", "en-GB", "com.apple.voice.enhanced.en-GB.Daniel"),
    ];
    const speak = vi.fn();
    const speech = { speak, cancel: vi.fn(), getVoices: () => voices };
    class MockUtterance {
      rate = 1;
      pitch = 1;
      volume = 0;
      voice: SpeechSynthesisVoice | null = null;
      constructor(readonly text: string) {}
    }
    vi.stubGlobal("speechSynthesis", speech);
    vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn(() => 1),
    );
    const provider = createVoiceProvider(new AvatarBridge(), { voiceId: "" });

    await provider.speak("The gods speak.", vi.fn());

    const utterance = speak.mock.calls[0]?.[0] as MockUtterance;
    expect(utterance.voice?.voiceURI).toBe("com.apple.voice.enhanced.en-GB.Daniel");
    expect(utterance.pitch).toBe(0.8);
    expect(utterance.rate).toBe(0.92);
    provider.stop();
  });

  it("a female speaker gets a woman's voice — and never a man's", () => {
    expect(pickSpeechVoice(VOICES, "female")?.name).toBe("Google UK English Female");
    expect(
      pickSpeechVoice([fakeVoice("Google UK English Male", "en-GB")], "female"),
    ).toBeNull();
  });

  it("browser speech speaks with the picked voice at full volume by default", async () => {
    const speak = vi.fn();
    const speech = { speak, cancel: vi.fn(), getVoices: () => VOICES };
    class MockUtterance {
      rate = 1;
      pitch = 1;
      volume = 0;
      voice: SpeechSynthesisVoice | null = null;
      constructor(readonly text: string) {}
    }
    vi.stubGlobal("speechSynthesis", speech);
    vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn(() => 1),
    );
    const provider = createVoiceProvider(new AvatarBridge(), { voiceId: "" });

    await provider.speak("The gods speak.", vi.fn());

    const utterance = speak.mock.calls[0]?.[0] as MockUtterance;
    expect(utterance.voice?.name).toBe("Google UK English Male");
    expect(utterance.volume).toBe(1);
    // DEEP (owner order 2026-11-27 ~23:03 CST, pass 7): the male
    // pitch stepped 0.8 → 0.6 — "a deep male voice", not the
    // robotic near-neutral he heard. DEEPER (owner order
    // 2026-11-28 ~01:19 CST): he heard 0.6 — "almost there" —
    // and ordered one step deeper: 0.6 → 0.5.
    expect(utterance.pitch).toBe(0.5);
    provider.stop();
  });

  it("his volume level persists, defaults to full, and drives the audio gain", () => {
    localStorage.removeItem("augi.avatar.speech-volume.v1");
    expect(loadSpeechVolume()).toBe(1);
    expect(speechAudioGain()).toBeGreaterThan(1);
    saveSpeechVolume(0.4);
    expect(loadSpeechVolume()).toBe(0.4);
    expect(speechAudioGain(0.4)).toBeCloseTo(0.6);
    localStorage.removeItem("augi.avatar.speech-volume.v1");
  });
});
