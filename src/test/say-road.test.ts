/**
 * THE NEURAL SAY ROAD (owner order 2026-12-10 ~00:23 CST —
 * "The voice sounds super robotic. I need you to fix it to
 * sound way more smoother than it does."): /api/say is real on
 * the online surface now — a generated neural voice — and the
 * road order is reversed: say audio FIRST, the phone's speech
 * engine only as the fallback when the say road fails. These
 * tests pin the three laws of the new road:
 *
 *  1. ROAD ORDER — a line takes the say road first; the
 *     engine is handed the line only when the say road
 *     refuses it (route down) or its audio never begins.
 *  2. SPEAKING FOLLOWS THE AUDIO — a line counts as spoken
 *     only when the element's 'playing' event fires, and it
 *     ends on 'ended': exactly the real audio's length, no
 *     timed estimates.
 *  3. THE READOUT NAMES THE ROAD — a line the neural road
 *     carries records "Say road · Ryan (neural)"; a line the
 *     fallback carries records the engine's pick.
 *
 * And the handler's half: where no Piper binary stands, the
 * say route serves the neural MP3 with its road header; where
 * the neural road also fails, the 503 names both failures.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AvatarBridge } from "@/avatar/AvatarBridge";

const { synthesizeEdgeSpeech, edgeVoiceForGod } = vi.hoisted(() => ({
  synthesizeEdgeSpeech: vi.fn(),
  edgeVoiceForGod: vi.fn(),
}));

vi.mock("@/avatar/edgeTts.server", () => ({
  synthesizeEdgeSpeech,
  edgeVoiceForGod,
}));

import { createVoiceProvider } from "@/avatar/voice";
import {
  noteSpeechVoicePick,
  sayRoadPickRecord,
  voiceRouteRecord,
} from "@/avatar/speechVoice";
import { handleSayRequest } from "@/avatar/piper.server";

/* ------------------------------ fixtures ------------------------------ */

class MockAudio {
  static instances: MockAudio[] = [];
  src = "";
  volume = 1;
  paused = true;
  ended = false;
  currentTime = 0;
  duration = 2;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  listeners = new Map<string, Array<() => void>>();
  playCalls = 0;

  constructor(src?: string) {
    if (src) this.src = src;
    MockAudio.instances.push(this);
  }
  addEventListener(type: string, cb: () => void) {
    const list = this.listeners.get(type) ?? [];
    list.push(cb);
    this.listeners.set(type, list);
  }
  removeEventListener(type: string, cb: () => void) {
    const list = this.listeners.get(type) ?? [];
    this.listeners.set(
      type,
      list.filter((fn) => fn !== cb),
    );
  }
  fire(type: string) {
    for (const cb of this.listeners.get(type) ?? []) cb();
    if (type === "ended") this.onended?.();
    if (type === "error") this.onerror?.();
  }
  play() {
    this.playCalls += 1;
    this.paused = false;
    return Promise.resolve();
  }
  pause() {
    this.paused = true;
  }
  load() {}
  removeAttribute() {}
}

function stubEngine() {
  const speak = vi.fn();
  const speech = {
    speak,
    cancel: vi.fn(),
    resume: vi.fn(),
    getVoices: vi.fn(() => [{ name: "Daniel", lang: "en-GB", voiceURI: "com.apple.voice.compact.en-GB.Daniel" }]),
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
  return { speak, speech };
}

function sayResponseOk(): Response {
  return {
    ok: true,
    status: 200,
    headers: new Headers({
      "Content-Type": "audio/mpeg",
      "X-Augie-Voice": "osiris/en-GB-RyanNeural",
      "X-Augie-Voice-Road": "edge",
    }),
    blob: async () => new Blob([new Uint8Array([1, 2, 3, 4])], { type: "audio/mpeg" }),
  } as unknown as Response;
}

async function flushMicrotasks(rounds = 25) {
  for (let i = 0; i < rounds; i++) await Promise.resolve();
}

beforeEach(() => {
  MockAudio.instances = [];
  vi.stubGlobal("Audio", MockAudio);
  const urlStatics = URL as unknown as Record<string, unknown>;
  urlStatics["createObjectURL"] = vi.fn(() => "blob:say-road");
  urlStatics["revokeObjectURL"] = vi.fn();
  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn(() => 1),
  );
  noteSpeechVoicePick(null);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

/* --------------------------- the road order --------------------------- */

describe("the say road goes first (owner order 2026-12-10)", () => {
  it("a line the say road speaks never touches the phone engine, and ends on the audio's own end", async () => {
    const { speak } = stubEngine();
    const fetchSpy = vi.fn(async () => sayResponseOk());
    vi.stubGlobal("fetch", fetchSpy);
    const provider = createVoiceProvider(new AvatarBridge(), { voiceId: "" });
    const ended = vi.fn();

    const pending = provider.speak("Zero. I am here.", ended, "osiris");
    await flushMicrotasks();

    // The say road was taken first, in Osiris's name.
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [, init] = fetchSpy.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(init.body as string)).toEqual({
      text: "Zero. I am here.",
      godId: "osiris",
    });
    const element = MockAudio.instances[0];
    expect(element).toBeDefined();
    expect(element!.playCalls).toBe(1);
    // The engine was never handed the line.
    expect(speak).not.toHaveBeenCalled();
    // And the line has NOT ended: no sound has verifiably
    // started yet, so nothing may proceed as if she spoke.
    expect(ended).not.toHaveBeenCalled();

    // The verified start: 'playing'. The line is speaking —
    // but still not ended; its length is the audio's.
    element!.fire("playing");
    await flushMicrotasks();
    expect(ended).not.toHaveBeenCalled();

    // The audio's own end ends the line — exactly then.
    element!.ended = true;
    element!.fire("ended");
    await pending;
    expect(ended).toHaveBeenCalledTimes(1);
    provider.stop();
  });

  it("the readout names the say road and its neural voice", async () => {
    stubEngine();
    vi.stubGlobal("fetch", vi.fn(async () => sayResponseOk()));
    const provider = createVoiceProvider(new AvatarBridge(), { voiceId: "" });

    const pending = provider.speak("A line for the record.", vi.fn(), "osiris");
    await flushMicrotasks();
    const element = MockAudio.instances[0];
    element!.fire("playing");
    await flushMicrotasks();
    expect(sayRoadPickRecord()).toEqual({
      voice: "en-GB-RyanNeural",
      label: "Ryan",
    });
    expect(voiceRouteRecord()).toEqual({
      kind: "say",
      voice: "en-GB-RyanNeural",
      label: "Ryan",
    });
    element!.ended = true;
    element!.fire("ended");
    await pending;
    provider.stop();
  });

  it("when the say route refuses the line, the engine fallback carries it — and the record follows", async () => {
    const { speak } = stubEngine();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: false, status: 503 }) as unknown as Response),
    );
    const provider = createVoiceProvider(new AvatarBridge(), { voiceId: "" });

    await provider.speak("The fallback line.", vi.fn(), "osiris");
    expect(MockAudio.instances).toHaveLength(0);
    expect(speak).toHaveBeenCalledTimes(1);
    // The record names the engine's road, not the say road's.
    expect(voiceRouteRecord()?.kind).toBe("engine");
    provider.stop();
  });

  it("audio that never begins is a failed road — the engine takes the line", async () => {
    vi.useFakeTimers();
    const { speak } = stubEngine();
    vi.stubGlobal("fetch", vi.fn(async () => sayResponseOk()));
    const provider = createVoiceProvider(new AvatarBridge(), { voiceId: "" });

    const pending = provider.speak("Can you hear me now.", vi.fn(), "osiris");
    await vi.advanceTimersByTimeAsync(0);
    const element = MockAudio.instances[0];
    expect(element!.playCalls).toBe(1);
    expect(speak).not.toHaveBeenCalled();

    // Three seconds pass and no 'playing' ever fires: the
    // line never started on this road, so the engine is
    // handed it — the line is not counted as spoken.
    await vi.advanceTimersByTimeAsync(3000);
    expect(speak).toHaveBeenCalledTimes(1);
    const utterance = speak.mock.calls[0]?.[0] as { text: string };
    expect(utterance.text).toBe("Can you hear me now.");
    provider.stop();
    await pending.catch(() => undefined);
  });

  it("on the staged road the provider samples the analyser itself — the level the face's mouth reads is the real audio's (owner field report 2026-12-10 ~01:52)", async () => {
    // THE MOUTH'S SUPPLY LINE: staged through the WebAudio
    // graph, the line's level lives in the bridge's analyser.
    // It used to be sampled only by the renderer; a standing-
    // down renderer starved it and the seat's mouth (which
    // reads the same level) never moved. The provider now
    // samples the analyser for the line's own length.
    stubEngine();
    vi.stubGlobal("fetch", vi.fn(async () => sayResponseOk()));
    class MockAudioContext {
      state = "running";
      destination = {};
      resume = vi.fn(async () => undefined);
      close = vi.fn(async () => undefined);
      createMediaElementSource = vi.fn(() => ({ connect: vi.fn() }));
      createGain = vi.fn(() => ({
        gain: { value: 0 },
        context: this,
        connect: vi.fn(),
      }));
      createAnalyser = vi.fn(() => ({
        fftSize: 1024,
        connect: vi.fn(),
        disconnect: vi.fn(),
        getFloatTimeDomainData: (arr: Float32Array) => {
          arr.fill(0.4);
        },
      }));
    }
    vi.stubGlobal("AudioContext", MockAudioContext);
    const rafQueue: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      rafQueue.push(cb);
      return rafQueue.length;
    });
    vi.stubGlobal("cancelAnimationFrame", vi.fn());

    const bridge = new AvatarBridge();
    const sampleSpy = vi.spyOn(bridge, "sampleAudio");
    const provider = createVoiceProvider(bridge, { voiceId: "" });
    const ended = vi.fn();
    const pending = provider.speak("A staged line for the face.", ended, "osiris");
    await flushMicrotasks();

    const element = MockAudio.instances[0];
    expect(element).toBeDefined();
    element!.fire("playing");
    await flushMicrotasks();

    // Pump the frames the provider queued: the analyser is
    // sampled and the bridge's level stands at the audio's
    // measured RMS (0.4 in every bin, ×4, clamped to 1).
    for (let round = 0; round < 3; round++) {
      const queued = rafQueue.splice(0);
      for (const cb of queued) cb(0);
    }
    expect(sampleSpy).toHaveBeenCalled();
    expect(bridge.speechLevel).toBeGreaterThan(0);

    element!.ended = true;
    element!.fire("ended");
    await pending;
    expect(ended).toHaveBeenCalledTimes(1);
    provider.stop();
  });

  it("on the direct road the level is the audio's OWN decoded envelope — on cue with the sound, resting in its gaps (owner field report 2026-12-10 ~22:24)", async () => {
    // No AudioContext stands on this surface, so the staging
    // graph refuses and the element plays DIRECT. Its drive
    // used to be a synthetic syllable sine — a fixed rhythm
    // that flapped the mouth in the line's silences as
    // readily as on its words: motion, never on cue. The
    // road now decodes the blob it already holds and drives
    // the level from the audio's real envelope (RMS per
    // 20ms bucket, the bridge's ×4 law), read at the
    // element's own currentTime.
    stubEngine();
    // This test's response carries a blob with a working
    // arrayBuffer (the shared fixture's jsdom Blob has none,
    // and the envelope decode reads the blob's bytes).
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          ({
            ok: true,
            status: 200,
            headers: new Headers({
              "Content-Type": "audio/mpeg",
              "X-Augie-Voice": "osiris/en-GB-RyanNeural",
              "X-Augie-Voice-Road": "edge",
            }),
            blob: async () =>
              ({
                arrayBuffer: async () => new ArrayBuffer(8),
              }) as unknown as Blob,
          }) as unknown as Response,
      ),
    );
    // A two-second decoded line: a loud first second
    // (constant 0.4 → RMS 0.4 → level 1, clamped), then a
    // silent second (level 0 — the gap between phrases).
    class MockOfflineAudioContext {
      async decodeAudioData() {
        const data = new Float32Array(2000);
        data.fill(0.4, 0, 1000);
        return {
          sampleRate: 1000,
          length: 2000,
          numberOfChannels: 1,
          duration: 2,
          getChannelData: () => data,
        };
      }
      async close() {}
    }
    vi.stubGlobal("OfflineAudioContext", MockOfflineAudioContext);
    const rafQueue: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      rafQueue.push(cb);
      return rafQueue.length;
    });
    vi.stubGlobal("cancelAnimationFrame", vi.fn());

    const bridge = new AvatarBridge();
    const provider = createVoiceProvider(bridge, { voiceId: "" });
    const ended = vi.fn();
    const pending = provider.speak("A direct line for the face.", ended, "osiris");
    await flushMicrotasks();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await flushMicrotasks();

    const element = MockAudio.instances[0];
    expect(element).toBeDefined();
    element!.fire("playing");
    await flushMicrotasks();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await flushMicrotasks();

    const pump = () => {
      const queued = rafQueue.splice(0);
      for (const cb of queued) cb(0);
    };

    // Mid-word in the loud second: the level stands at the
    // envelope's own mark — full, where the sound is full.
    element!.currentTime = 0.5;
    pump();
    expect(bridge.speechLevel).toBe(1);

    // In the silent second the level RESTS at zero — the
    // old sine drive would still be flapping here on its
    // own clock. The mouth closes between phrases because
    // the audio does.
    element!.currentTime = 1.5;
    pump();
    expect(bridge.speechLevel).toBe(0);

    element!.ended = true;
    element!.fire("ended");
    await pending;
    expect(ended).toHaveBeenCalledTimes(1);
    provider.stop();
  });
});

/* ------------------------- the say handler ---------------------------- */

describe("the say handler — the neural road where no Piper stands", () => {
  const ENV_KEYS = [
    "AUGIE_PIPER_BIN",
    "AUGIE_PIPER_MODEL",
    "AUGIE_PIPER_VOICES_DIR",
    "AUGIE_VOICE_DIR",
  ] as const;
  let savedEnv: Record<string, string | undefined> = {};

  beforeEach(() => {
    savedEnv = {};
    for (const key of ENV_KEYS) savedEnv[key] = process.env[key];
    process.env["AUGIE_PIPER_BIN"] = "/nonexistent-say-road/piper";
    process.env["AUGIE_PIPER_MODEL"] = "/nonexistent-say-road/model.onnx";
    process.env["AUGIE_PIPER_VOICES_DIR"] = "/nonexistent-say-road/voices";
    process.env["AUGIE_VOICE_DIR"] = "/nonexistent-say-road/voice-store";
    edgeVoiceForGod.mockImplementation((godId: string) =>
      godId === "zeus"
        ? null
        : godId === "maat"
          ? {
              voice: "en-US-AriaNeural",
              label: "Aria",
              pitchPercent: 0,
              factLine: "Ma'at · Aria (neural) · Microsoft Edge neural voice en-US-AriaNeural",
            }
          : {
              voice: "en-GB-RyanNeural",
              label: "Ryan",
              pitchPercent: -5,
              factLine: "Osiris · Ryan (neural) · Microsoft Edge neural voice en-GB-RyanNeural",
            },
    );
    synthesizeEdgeSpeech.mockReset();
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      if (savedEnv[key] === undefined) delete process.env[key];
      else process.env[key] = savedEnv[key];
    }
  });

  const sayRequest = (body: unknown) =>
    new Request("http://localhost/api/say", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

  it("serves the neural MP3 in Osiris's voice, under the road header", async () => {
    const mp3 = new Uint8Array(4096).fill(7);
    synthesizeEdgeSpeech.mockResolvedValue(mp3);
    const response = await handleSayRequest(
      sayRequest({ text: "Zero. I am here.", godId: "osiris" }),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("audio/mpeg");
    expect(response.headers.get("X-Augie-Voice")).toBe("osiris/en-GB-RyanNeural");
    expect(response.headers.get("X-Augie-Voice-Road")).toBe("edge");
    expect(response.headers.get("X-Augie-Voice-Fact")).toContain("Ryan (neural)");
    const body = new Uint8Array(await response.arrayBuffer());
    expect(body.length).toBe(4096);
    // The neural road was asked for Osiris's own voice.
    expect(synthesizeEdgeSpeech).toHaveBeenCalledWith(
      "Zero. I am here.",
      expect.objectContaining({ voice: "en-GB-RyanNeural" }),
    );
  });

  it("Ma'at's addressed line rides her own neural voice", async () => {
    synthesizeEdgeSpeech.mockResolvedValue(new Uint8Array(2048).fill(3));
    const response = await handleSayRequest(
      sayRequest({ text: "In balance.", godId: "maat" }),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("X-Augie-Voice")).toBe("maat/en-US-AriaNeural");
    expect(response.headers.get("X-Augie-Voice-Road")).toBe("edge");
  });

  it("when the neural road also fails, the 503 names both failures", async () => {
    synthesizeEdgeSpeech.mockRejectedValue(
      new Error("The neural voice endpoint refused the connection (HTTP 403) — no voice was produced."),
    );
    const response = await handleSayRequest(
      sayRequest({ text: "Zero.", godId: "osiris" }),
    );
    expect(response.status).toBe(503);
    const body = (await response.json()) as { error: string };
    expect(body.error).toContain("The neural voice road also failed");
    expect(body.error).toContain("403");
  });

  it("an unknown god is refused plainly on the neural road too", async () => {
    const response = await handleSayRequest(
      sayRequest({ text: "Speak.", godId: "zeus" }),
    );
    expect(response.status).toBe(503);
    const body = (await response.json()) as { error: string };
    expect(body.error).toContain("Unknown god");
    expect(synthesizeEdgeSpeech).not.toHaveBeenCalled();
  });
});
