import { afterEach, describe, expect, it, vi } from "vitest";
import { AvatarBridge } from "@/avatar/AvatarBridge";

const { requestElevenLabsAudio } = vi.hoisted(() => ({
  requestElevenLabsAudio: vi.fn(),
}));

vi.mock("@/avatar/elevenlabs.server", () => ({ requestElevenLabsAudio }));

import { createVoiceProvider, spokenText } from "@/avatar/voice";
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

describe("the neural road order — say first, the engine the fallback (owner order 2026-12-10)", () => {
  // The history these tests used to pin: the fourth report
  // (2026-12-09 ~19:59 CST) — he opened the construct on his
  // phone and NO voice came at all, the greeting included,
  // because every line awaited the Piper fetch (a guaranteed
  // 503 on the online surface) before the unprimed iOS engine
  // was handed the line, and the engine swallowed it whole.
  // The repair then was engine-first until proven. The
  // owner's new order supersedes the ORDER, not the laws:
  // /api/say is a real generated voice online now (the neural
  // road), so every line takes the say road FIRST and the
  // engine speaks only when the say road fails the line; a
  // line counts as spoken only on a verified start (the
  // audio's 'playing', the utterance's start); and a line no
  // road could begin DEFERS to his next touch — SOUND
  // WAITING lit, waiter unreleased — instead of ending
  // unheard. Those are the laws pinned here now.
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

  it("the first line takes the say road first — the engine is not touched while the say road is tried", async () => {
    const { speak } = stubEngine();
    // A say fetch that never settles: the line waits on the
    // generated voice. On the superseded road the engine was
    // handed the line at once and the network came second;
    // on the neural order the engine is the fallback only,
    // and it is not handed a line the say road is carrying.
    const fetchSpy = vi.fn(() => new Promise<Response>(() => undefined));
    vi.stubGlobal("fetch", fetchSpy);
    const provider = createVoiceProvider(new AvatarBridge(), { voiceId: "" });

    const pending = provider.speak("I am here, Zero.", vi.fn());
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/say",
      expect.objectContaining({ method: "POST" }),
    );
    expect(speak).not.toHaveBeenCalled();
    provider.stop();
    void pending;
  });

  it("a line no road could begin is deferred to his next touch, not ended unheard", async () => {
    vi.useFakeTimers();
    try {
      const { speak } = stubEngine();
      // The say road is down: every fetch refuses, so every
      // line falls to the engine — which never begins them.
      const fetchSpy = vi.fn(() =>
        Promise.reject(new Error("no say road here")),
      );
      vi.stubGlobal("fetch", fetchSpy);
      const bridge = new AvatarBridge();
      const provider = createVoiceProvider(bridge, { voiceId: "" });
      const ended = vi.fn();

      await provider.speak("I am here, Zero.", ended);
      // The say road was tried FIRST, the engine behind it.
      expect(fetchSpy).toHaveBeenCalledTimes(1);
      expect(speak).toHaveBeenCalledTimes(1);
      // First watchdog: the stuck line is re-spoken on the
      // engine's own voice (the standing repair).
      vi.advanceTimersByTime(1200);
      expect(speak).toHaveBeenCalledTimes(2);
      // The retry never begins either: no road could begin
      // this line — it DEFERS. The mark stands and the waiter
      // is NOT released: she has not spoken, and nothing may
      // proceed as if she had.
      vi.advanceTimersByTime(1200);
      expect(bridge.soundWaiting).toBe(true);
      expect(ended).not.toHaveBeenCalled();

      // His next touch speaks the held line inside the
      // gesture: the flush re-runs the road order (the say
      // road refuses again, the engine is handed the line;
      // the primer rides the same dispatch before it), and
      // the held line is the last word the engine is handed.
      window.dispatchEvent(new Event("pointerdown"));
      for (let i = 0; i < 10; i++) await Promise.resolve();
      expect(bridge.soundWaiting).toBe(false);
      expect(fetchSpy).toHaveBeenCalledTimes(2);
      const texts = speak.mock.calls.map(
        (call) => (call[0] as { text: string }).text,
      );
      expect(texts[texts.length - 1]).toBe("I am here, Zero.");
      provider.stop();
    } finally {
      vi.useRealTimers();
    }
  });

  it("every line takes the say road first — a proven engine does not reorder the roads", async () => {
    const { speak } = stubEngine();
    const fetchSpy = vi.fn(() =>
      Promise.reject(new Error("no say road here")),
    );
    vi.stubGlobal("fetch", fetchSpy);
    const provider = createVoiceProvider(new AvatarBridge(), { voiceId: "" });

    await provider.speak("The first line.", vi.fn());
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const first = speak.mock.calls[0]?.[0] as {
      listeners: Map<string, (() => void)[]>;
    };
    for (const cb of first.listeners.get("start") ?? []) cb();

    // The engine is proven now — and the next line STILL
    // takes the say road first (the neural order), falling
    // back to the engine only when the say road refuses.
    await provider.speak("The second line.", vi.fn());
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(fetchSpy).toHaveBeenLastCalledWith(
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

describe("the speaking mark tells the truth — it rises at the proven start, never at the hand-over (owner field report 2026-12-11 ~06:55 CST)", () => {
  // His report: "when I start him up it says he's speaking
  // and I see him talking but until I click the screen I
  // don't hear nothing." The mark used to rise the moment a
  // line was HANDED to the voice — so a line held at the
  // gesture gate, or accepted by an engine that never began
  // it, played the talking face in silence. The seat's
  // provider now raises SPEAKING itself, at the proven
  // start only. These pins ride the engine road (the say
  // fetch is unstubbed here and refuses, as it does on any
  // surface without the route).
  function stubEngineWithEvents() {
    const speak = vi.fn();
    const speech = {
      speak,
      cancel: vi.fn(),
      resume: vi.fn(),
      getVoices: vi.fn(() => []),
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
      fireStart() {
        for (const cb of this.listeners.get("start") ?? []) cb();
      }
    }
    vi.stubGlobal("speechSynthesis", speech);
    vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn(() => 1),
    );
    return { speak, MockUtterance };
  }

  it("the seat's provider: no mark at the hand-over — the mark rises when the engine verifiably begins", async () => {
    const { speak } = stubEngineWithEvents();
    const bridge = new AvatarBridge();
    const provider = createVoiceProvider(bridge, {
      voiceId: "",
      drivesSeatState: true,
    });

    await provider.speak("Ankh, udja, seneb, Zero.", vi.fn(), "osiris");
    // The line was handed over and accepted — and has NOT
    // begun. The face must not be talking yet.
    expect(speak).toHaveBeenCalledTimes(1);
    expect(bridge.state).not.toBe("SPEAKING");

    const utterance = speak.mock.calls[0]?.[0] as { fireStart: () => void };
    utterance.fireStart();
    expect(bridge.state).toBe("SPEAKING");
    provider.stop();
    // The stop stands the mark down with the line.
    expect(bridge.state).toBe("LISTENING");
  });

  it("a provider that does not drive the seat never raises the mark", async () => {
    const { speak } = stubEngineWithEvents();
    const bridge = new AvatarBridge();
    const provider = createVoiceProvider(bridge, { voiceId: "" });

    await provider.speak("A soft acknowledgment.", vi.fn());
    const utterance = speak.mock.calls[0]?.[0] as { fireStart: () => void };
    utterance.fireStart();
    expect(bridge.state).not.toBe("SPEAKING");
    provider.stop();
  });

  it("a line held at the gesture gate raises nothing — the mark waits for the touch and the proven start", async () => {
    const { speak } = stubEngineWithEvents();
    Object.defineProperty(window.navigator, "userActivation", {
      value: { hasBeenActive: false },
      configurable: true,
    });
    try {
      const bridge = new AvatarBridge();
      const provider = createVoiceProvider(bridge, {
        voiceId: "",
        drivesSeatState: true,
      });

      await provider.speak("The startup greeting.", vi.fn(), "osiris");
      // Held, not dropped — and NOT marked as speaking.
      expect(speak).not.toHaveBeenCalled();
      expect(bridge.soundWaiting).toBe(true);
      expect(bridge.state).not.toBe("SPEAKING");

      window.dispatchEvent(new Event("pointerdown"));
      await new Promise((resolve) => setTimeout(resolve, 25));
      expect(bridge.soundWaiting).toBe(false);
      expect(speak).toHaveBeenCalled();
      // Released by the touch, but the mark still waits for
      // the sound itself to begin.
      expect(bridge.state).not.toBe("SPEAKING");
      const utterance = speak.mock.calls
        .map((call) => call[0] as { text: string; fireStart: () => void })
        .find((u) => u.text === "The startup greeting.");
      utterance!.fireStart();
      expect(bridge.state).toBe("SPEAKING");
      provider.stop();
    } finally {
      Object.defineProperty(window.navigator, "userActivation", {
        value: undefined,
        configurable: true,
      });
    }
  });

  it("a line no road begins defers — and the mark never rose for it", async () => {
    vi.useFakeTimers();
    try {
      const { speak } = stubEngineWithEvents();
      const bridge = new AvatarBridge();
      const provider = createVoiceProvider(bridge, {
        voiceId: "",
        drivesSeatState: true,
      });

      await provider.speak("A line the engine swallows.", vi.fn(), "osiris");
      expect(speak).toHaveBeenCalledTimes(1);
      // Both watchdogs pass with no start ever fired: the
      // line defers to his next touch, SOUND WAITING lit —
      // and at no point did the face claim he was speaking.
      await vi.advanceTimersByTimeAsync(1200);
      await vi.advanceTimersByTimeAsync(1200);
      expect(bridge.soundWaiting).toBe(true);
      expect(bridge.state).not.toBe("SPEAKING");
      provider.stop();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("the owner's pronunciation spelling (owner order 2026-12-16)", () => {
  it("hands the engines 'rowter' for the word 'router', case carried", () => {
    expect(spokenText("the router is down")).toBe("the rowter is down");
    expect(spokenText("Router one is up.")).toBe("Rowter one is up.");
    expect(spokenText("ROUTER DOWN")).toBe("ROWTER DOWN");
    expect(spokenText("both routers answer")).toBe("both rowters answer");
    expect(spokenText("the router's light")).toBe("the rowter's light");
  });

  it("leaves every other word — and words that merely contain it — untouched", () => {
    expect(spokenText("the route is clear")).toBe("the route is clear");
    expect(spokenText("rerouter")).toBe("rerouter");
    expect(spokenText("a line with nothing to change")).toBe(
      "a line with nothing to change",
    );
  });

  it("keeps the line's length, so the speaking timing stands", () => {
    const line = "Check the router, then the second router.";
    expect(spokenText(line)).toHaveLength(line.length);
  });
});
