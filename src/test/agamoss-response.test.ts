import { describe, expect, it } from "vitest";
import {
  brainReplyToGesture,
  describeCameraResponse,
  easedGestureStepsFor,
  easedNoGesture,
  easedPanGesture,
  easedYesGesture,
  gestureDurationMs,
  matchCameraResponse,
  sweepGesture,
  voiceMayCommand,
  BRAIN_YESNO_SYSTEM,
  GESTURE_PROFILE,
} from "@/avatar/cameras/agamoss";

/**
 * THE AGAMOSS RESPONSE MAP (owner orders 2026-12-04) — the
 * pins: ONE name for the whole fleet. Every mapped phrase
 * resolves at ANY hearing camera, because the camera that
 * hears the Captain is the one that answers; a registered
 * name is an internal identifier only, and a line naming a
 * different unit is not the hearing camera's to answer. The
 * gesture profiles are bounded and eased (shoulder, swing,
 * shoulder — never a flat slam); a stubbed brain's replies
 * route yes → nod, no → shake, unclear → neither; and the
 * voice gate the runtime wraps around the map stands exactly
 * as it always has.
 */

const FLEET = ["Bastet", "Bes", "Agamoss v1"];
const othersFor = (hearing: string) => FLEET.filter((n) => n !== hearing);

describe("the command map — every phrase resolves at any post in the fleet", () => {
  it("attend: look at me / turn to me / turn this way", () => {
    for (const post of FLEET) {
      const others = othersFor(post);
      expect(matchCameraResponse("look at me", post, others)).toEqual({ kind: "attend" });
      expect(matchCameraResponse("turn to me", post, others)).toEqual({ kind: "attend" });
      expect(matchCameraResponse("turn toward me", post, others)).toEqual({ kind: "attend" });
      expect(matchCameraResponse("turn this way", post, others)).toEqual({ kind: "attend" });
      expect(matchCameraResponse("face me", post, others)).toEqual({ kind: "attend" });
    }
  });

  it("the one spoken name works as a vocative at any post — 'Agamoss, look at me'", () => {
    for (const post of FLEET) {
      expect(matchCameraResponse("Agamoss, look at me", post, othersFor(post))).toEqual({ kind: "attend" });
      expect(matchCameraResponse("Agamoss turn left", post, othersFor(post))).toEqual({
        kind: "pan",
        direction: -1,
      });
    }
  });

  it("a unit's own registered name in the line is forgiven — it is not an address anymore", () => {
    expect(matchCameraResponse("Bastet, look at me", "Bastet", othersFor("Bastet"))).toEqual({ kind: "attend" });
    expect(matchCameraResponse("Basset, look at me", "Bastet", othersFor("Bastet"))).toEqual({ kind: "attend" });
    expect(matchCameraResponse("Bassett turn left", "Bastet", othersFor("Bastet"))).toEqual({
      kind: "pan",
      direction: -1,
    });
  });

  it("smooth pans: turn left / turn right by a set amount", () => {
    for (const post of FLEET) {
      const others = othersFor(post);
      expect(matchCameraResponse("turn left", post, others)).toEqual({ kind: "pan", direction: -1 });
      expect(matchCameraResponse("turn to the left", post, others)).toEqual({ kind: "pan", direction: -1 });
      expect(matchCameraResponse("turn right", post, others)).toEqual({ kind: "pan", direction: 1 });
      expect(matchCameraResponse("look right", post, others)).toEqual({ kind: "pan", direction: 1 });
    }
  });

  it("look around is the sweep, go home is the trip home", () => {
    for (const post of FLEET) {
      const others = othersFor(post);
      expect(matchCameraResponse("look around", post, others)).toEqual({ kind: "sweep" });
      expect(matchCameraResponse("look around the room", post, others)).toEqual({ kind: "sweep" });
      expect(matchCameraResponse("go home", post, others)).toEqual({ kind: "home" });
      expect(matchCameraResponse("go back home", post, others)).toEqual({ kind: "home" });
    }
  });

  it("direct head answers: nod yes / shake no as commands", () => {
    for (const post of FLEET) {
      const others = othersFor(post);
      expect(matchCameraResponse("nod yes", post, others)).toEqual({ kind: "gesture", gesture: "yes" });
      expect(matchCameraResponse("say yes", post, others)).toEqual({ kind: "gesture", gesture: "yes" });
      expect(matchCameraResponse("nod your head", post, others)).toEqual({ kind: "gesture", gesture: "yes" });
      expect(matchCameraResponse("shake no", post, others)).toEqual({ kind: "gesture", gesture: "no" });
      expect(matchCameraResponse("say no", post, others)).toEqual({ kind: "gesture", gesture: "no" });
      expect(matchCameraResponse("shake your head", post, others)).toEqual({ kind: "gesture", gesture: "no" });
    }
  });

  it("a line naming a DIFFERENT unit is not the hearing camera's to answer", () => {
    expect(matchCameraResponse("Bes, turn left", "Bastet", othersFor("Bastet"))).toBeNull();
    expect(matchCameraResponse("tell Bes to look at me", "Bastet", othersFor("Bastet"))).toBeNull();
    expect(matchCameraResponse("Bastet, turn left", "Bes", othersFor("Bes"))).toBeNull();
  });

  it("the bare fleet name and unmapped lines resolve nothing", () => {
    for (const post of FLEET) {
      const others = othersFor(post);
      expect(matchCameraResponse("agamoss", post, others)).toBeNull();
      expect(matchCameraResponse("bastet", post, others)).toBeNull();
      expect(matchCameraResponse("what time is it", post, others)).toBeNull();
      expect(matchCameraResponse("the weather is nice today", post, others)).toBeNull();
    }
  });

  it("the record's words name what the hearing camera did", () => {
    expect(describeCameraResponse({ kind: "attend" })).toContain("look at you");
    expect(describeCameraResponse({ kind: "pan", direction: -1 })).toContain("left");
    expect(describeCameraResponse({ kind: "pan", direction: 1 })).toContain("right");
    expect(describeCameraResponse({ kind: "sweep" })).toContain("looked around");
    expect(describeCameraResponse({ kind: "home" })).toContain("home");
    expect(describeCameraResponse({ kind: "gesture", gesture: "yes" })).toContain("nodded yes");
    expect(describeCameraResponse({ kind: "gesture", gesture: "no" })).toContain("shook no");
  });
});

describe("the gesture profiles — bounded, eased, alive", () => {
  it("the profile block stands complete and inside its bounds", () => {
    const p = GESTURE_PROFILE;
    expect(p.peakVelocity).toBeGreaterThan(0);
    expect(p.peakVelocity).toBeLessThanOrEqual(1);
    expect(p.easeVelocity).toBeGreaterThan(0);
    expect(p.easeVelocity).toBeLessThan(p.peakVelocity);
    // A nod or shake cycle lands in the natural band — visible, not machinery.
    expect(p.nodHalfMs * 2).toBeGreaterThanOrEqual(600);
    expect(p.nodHalfMs * 2).toBeLessThanOrEqual(1100);
    expect(p.shakeHalfMs * 2).toBeGreaterThanOrEqual(600);
    expect(p.shakeHalfMs * 2).toBeLessThanOrEqual(1100);
    expect(p.sweepVelocity).toBeLessThan(p.peakVelocity);
    expect(p.panMs).toBeGreaterThan(0);
    expect(p.settleMs).toBeGreaterThan(0);
  });

  it("every step of every gesture is a legal PTZ step", () => {
    for (const steps of [easedYesGesture(), easedNoGesture(), easedPanGesture(1), sweepGesture()]) {
      for (const step of steps) {
        expect(Math.abs(step.velocity)).toBeLessThanOrEqual(GESTURE_PROFILE.peakVelocity);
        expect(step.ms).toBeGreaterThan(0);
      }
    }
  });

  it("a swing eases: shoulder, full swing, shoulder — never a flat slam", () => {
    const yes = easedYesGesture();
    const firstSwing = yes.slice(0, 3);
    expect(Math.abs(firstSwing[0]!.velocity)).toBe(GESTURE_PROFILE.easeVelocity);
    expect(Math.abs(firstSwing[1]!.velocity)).toBe(GESTURE_PROFILE.peakVelocity);
    expect(Math.abs(firstSwing[2]!.velocity)).toBe(GESTURE_PROFILE.easeVelocity);
    expect(firstSwing.every((s) => s.axis === "tilt")).toBe(true);
  });

  it("YES is two nods, NO is three shakes — the head code's counts, eased", () => {
    const yes = easedYesGesture();
    const tiltSigns = yes.filter((s) => s.velocity !== 0).map((s) => Math.sign(s.velocity));
    expect(tiltSigns.filter((v) => v > 0).length).toBe(6); // 2 nods × down-swing × 3 segments
    expect(tiltSigns.filter((v) => v < 0).length).toBe(6); // 2 nods × up-swing × 3 segments
    expect(gestureDurationMs(yes)).toBeGreaterThanOrEqual(1400);
    expect(gestureDurationMs(yes)).toBeLessThanOrEqual(2600);

    const no = easedNoGesture();
    const panSigns = no.filter((s) => s.velocity !== 0).map((s) => Math.sign(s.velocity));
    expect(panSigns.filter((v) => v < 0).length).toBe(9); // 3 shakes × left-swing × 3 segments
    expect(panSigns.filter((v) => v > 0).length).toBe(9);
    expect(gestureDurationMs(no)).toBeGreaterThanOrEqual(2200);
    expect(gestureDurationMs(no)).toBeLessThanOrEqual(3600);
  });

  it("the commanded pan is one swing of exactly the profile's travel", () => {
    const pan = easedPanGesture(-1);
    expect(pan).toHaveLength(3);
    expect(pan.every((s) => s.axis === "pan" && s.velocity < 0)).toBe(true);
    expect(gestureDurationMs(pan)).toBe(GESTURE_PROFILE.panMs);
  });

  it("the sweep goes out, across, and back — with held beats", () => {
    const sweep = sweepGesture();
    const signs = sweep.filter((s) => s.velocity !== 0).map((s) => Math.sign(s.velocity));
    expect(signs.some((v) => v < 0)).toBe(true);
    expect(signs.some((v) => v > 0)).toBe(true);
    expect(sweep.some((s) => s.velocity === 0)).toBe(true); // the held beats at each end
    expect(gestureDurationMs(sweep)).toBeLessThanOrEqual(8000);
  });
});

describe("question → gesture routing, with a stubbed brain", () => {
  // The stub: the runtime asks the brain and classifies the
  // reply with brainReplyToGesture; a clear verdict picks the
  // eased gesture through easedGestureStepsFor, an unclear one
  // picks nothing. These pins hold that composition.
  const route = (reply: string | null) => {
    const kind = brainReplyToGesture(reply);
    return kind === null ? null : easedGestureStepsFor(kind);
  };

  it("the brain is instructed to lead with its verdict word", () => {
    expect(BRAIN_YESNO_SYSTEM).toContain("YES");
    expect(BRAIN_YESNO_SYSTEM).toContain("UNCLEAR");
  });

  it("a yes reply routes to a nod (tilt-led steps)", () => {
    const steps = route("Yes — the road is clear tonight.");
    expect(steps).not.toBeNull();
    expect(steps![0]!.axis).toBe("tilt");
    expect(brainReplyToGesture("YES")).toBe("yes");
    expect(brainReplyToGesture("yes, it is")).toBe("yes");
  });

  it("a no reply routes to a shake (pan-led steps)", () => {
    const steps = route("No, it is not.");
    expect(steps).not.toBeNull();
    expect(steps![0]!.axis).toBe("pan");
    expect(brainReplyToGesture("NO")).toBe("no");
  });

  it("an unclear or hedging reply routes to NEITHER gesture", () => {
    expect(route("UNCLEAR — I do not have that reading.")).toBeNull();
    expect(route("It depends on the season, Captain.")).toBeNull();
    expect(route("Well, yes and no — mostly it varies.")).toBeNull();
    expect(route("")).toBeNull();
    expect(route(null)).toBeNull();
  });
});

describe("the voice gate stands unchanged around the map", () => {
  it("only the Captain's matched voice may command — the runtime's one gate", () => {
    expect(voiceMayCommand("captain")).toBe(true);
    expect(voiceMayCommand("another")).toBe(false);
    expect(voiceMayCommand(null)).toBe(false);
  });
});
