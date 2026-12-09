import { afterEach, describe, expect, it, vi } from "vitest";
import { AvatarBridge } from "@/avatar/AvatarBridge";

const { requestElevenLabsAudio } = vi.hoisted(() => ({
  requestElevenLabsAudio: vi.fn(),
}));

vi.mock("@/avatar/elevenlabs.server", () => ({ requestElevenLabsAudio }));

import { createVoiceProvider } from "@/avatar/voice";
import {
  loadSpeechVolume,
  pickSpeechVoice,
  saveSpeechVolume,
  speechAudioGain,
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
