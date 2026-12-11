import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * THE SAY ROAD'S PRIMER (owner field report 2026-12-11
 * ~06:55 CST — "until I click the screen I don't hear
 * nothing"): the say road owns ONE element and ONE context,
 * and his first touch ANYWHERE — the landing gate's taps,
 * the sign-in's, long before the stage exists — primes that
 * exact path. These tests pin the primer's shape: nothing
 * is blessed before a touch; the touch resumes the shared
 * context and begins silence on the shared element itself;
 * the blessing, once landed, is the element the lines ride;
 * and a refused prime leaves nothing muted behind it.
 */

class MockAudio {
  static instances: MockAudio[] = [];
  static playImpl: () => Promise<void> = () => Promise.resolve();
  src = "";
  muted = false;
  paused = true;
  ended = false;
  playCalls = 0;
  mutedWhenPlayed: boolean | null = null;
  constructor() {
    MockAudio.instances.push(this);
  }
  play() {
    this.playCalls += 1;
    this.mutedWhenPlayed = this.muted;
    this.paused = false;
    return MockAudio.playImpl();
  }
  pause() {
    this.paused = true;
  }
  load() {}
  removeAttribute() {}
}

class MockAudioContext {
  static instances: MockAudioContext[] = [];
  state = "suspended";
  resume = vi.fn(async () => {
    this.state = "running";
  });
  close = vi.fn(async () => undefined);
  constructor() {
    MockAudioContext.instances.push(this);
  }
}

async function flushMicrotasks(rounds = 10) {
  for (let i = 0; i < rounds; i++) await Promise.resolve();
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("the say road's primer — the first touch anywhere primes the exact path", () => {
  it("nothing is blessed before a touch; the first touch resumes the shared context and begins silence on the shared element", async () => {
    MockAudio.instances = [];
    MockAudioContext.instances = [];
    MockAudio.playImpl = () => Promise.resolve();
    vi.stubGlobal("Audio", MockAudio);
    vi.stubGlobal("AudioContext", MockAudioContext);
    const mod = await import("@/avatar/sayRoadAudio");

    // Before any touch: no element, no blessing — a line
    // would take the standing fresh-element road.
    expect(mod.sayRoadElementBlessed()).toBe(false);
    expect(mod.blessedSayRoadElement()).toBeNull();
    expect(MockAudio.instances).toHaveLength(0);

    window.dispatchEvent(new Event("pointerdown"));
    await flushMicrotasks();

    // The shared context was created once and resumed inside
    // the gesture.
    expect(MockAudioContext.instances).toHaveLength(1);
    expect(MockAudioContext.instances[0]!.resume).toHaveBeenCalled();
    // The shared element played the silent file, muted, and
    // the blessing landed when the play verifiably began.
    expect(MockAudio.instances).toHaveLength(1);
    const element = MockAudio.instances[0]!;
    expect(element.playCalls).toBe(1);
    expect(element.src).toContain("data:audio/wav");
    expect(element.mutedWhenPlayed).toBe(true);
    expect(mod.sayRoadElementBlessed()).toBe(true);
    expect(mod.blessedSayRoadElement()).toBe(element);
    // The prime's mute never survives the blessing.
    expect(element.muted).toBe(false);

    // A second touch creates nothing and plays nothing —
    // the road already stands primed.
    window.dispatchEvent(new Event("pointerdown"));
    await flushMicrotasks();
    expect(MockAudio.instances).toHaveLength(1);
    expect(MockAudioContext.instances).toHaveLength(1);
    expect(element.playCalls).toBe(1);
  });

  it("a refused prime leaves the element unmuted and the blessing standing down — the next touch tries again", async () => {
    MockAudio.instances = [];
    MockAudioContext.instances = [];
    MockAudio.playImpl = () => Promise.reject(new Error("autoplay refused"));
    vi.stubGlobal("Audio", MockAudio);
    vi.stubGlobal("AudioContext", MockAudioContext);
    const mod = await import("@/avatar/sayRoadAudio");

    window.dispatchEvent(new Event("pointerdown"));
    await flushMicrotasks();

    const element = MockAudio.instances.at(-1)!;
    expect(element.playCalls).toBe(1);
    expect(mod.sayRoadElementBlessed()).toBe(false);
    expect(mod.blessedSayRoadElement()).toBeNull();
    // Never leave a later line muted by a failed prime.
    expect(element.muted).toBe(false);
  });
});
