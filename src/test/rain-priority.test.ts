import { describe, expect, it } from "vitest";
import {
  RAIN_TIER_MAX,
  RAIN_TIERS,
  rainStandingDprCap,
  rainStandingPaintMs,
  rainStandingTier,
  rainTierDprCap,
  rainTierPaintMs,
} from "../avatar/sandboxRain";
import { createRainPriority } from "../avatar/rainPriority";

/**
 * HER PRIORITY OVER THE RAIN (owner order 2026-12-09: her
 * motion "still runs rough" — she must be the fastest moving
 * thing in the system). While she is in real motion the rain
 * yields: every surface stands at the governor ladder's
 * loosest step until she rests. These pins hold the hold
 * itself and the standing law it drives.
 */
describe("her priority — the hold", () => {
  it("stands while at least one holder holds, and falls when the last releases", () => {
    const priority = createRainPriority();
    expect(priority.held()).toBe(false);
    const releaseA = priority.hold();
    const releaseB = priority.hold();
    expect(priority.held()).toBe(true);
    releaseA();
    expect(priority.held()).toBe(true);
    releaseB();
    expect(priority.held()).toBe(false);
  });

  it("a release counts once — a second call does not drop another's hold", () => {
    const priority = createRainPriority();
    const releaseA = priority.hold();
    const releaseB = priority.hold();
    releaseA();
    releaseA();
    expect(priority.held()).toBe(true);
    releaseB();
    expect(priority.held()).toBe(false);
  });

  it("listeners hear transitions only, and stop hearing when they leave", () => {
    const priority = createRainPriority();
    const heard: boolean[] = [];
    const unlisten = priority.subscribe((held) => heard.push(held));
    const releaseA = priority.hold();
    const releaseB = priority.hold();
    releaseA();
    releaseB();
    unlisten();
    const releaseC = priority.hold();
    releaseC();
    expect(heard).toEqual([true, false]);
  });
});

describe("her priority — the standing law it drives", () => {
  it("at rest the standing measure is the governor's own, untouched", () => {
    for (const tier of [0, 1, 2, 3, 4]) {
      for (const trim of [false, true]) {
        expect(rainStandingDprCap(tier, trim, false)).toBe(rainTierDprCap(tier, trim));
        expect(rainStandingPaintMs(tier, trim, false)).toBe(rainTierPaintMs(tier, trim));
        expect(rainStandingTier(tier, false)).toBe(tier);
      }
    }
  });

  it("while she moves, the backing never stands above the loosest tier's cap", () => {
    for (const tier of [0, 1, 2, 3, 4]) {
      expect(rainStandingDprCap(tier, false, true)).toBe(rainTierDprCap(RAIN_TIER_MAX, false));
      expect(rainStandingTier(tier, true)).toBe(RAIN_TIER_MAX);
    }
  });

  it("while she moves, the paint never runs faster than the loosest tier's cadence — desktop or phone", () => {
    const loosest = RAIN_TIERS[RAIN_TIER_MAX]?.paintMs ?? 0;
    for (const tier of [0, 1, 2, 3, 4]) {
      expect(rainStandingPaintMs(tier, false, true)).toBeGreaterThanOrEqual(loosest);
      expect(rainStandingPaintMs(tier, true, true)).toBe(loosest);
    }
  });

  it("the phone trim's backing law survives her priority: still 1:1, only the cadence loosens", () => {
    for (const tier of [0, 1, 2, 3, 4]) {
      expect(rainStandingDprCap(tier, true, true)).toBe(1);
    }
  });
});
