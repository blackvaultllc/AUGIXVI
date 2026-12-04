import { describe, expect, it } from "vitest";
import {
  cameraPhraseFor,
  cameraWatchers,
  framingFor,
  replyGesture,
  transitionCamera,
} from "@/avatar/osirisCamera";

/**
 * OSIRIS'S CAMERA (owner orders 2026-12-01): the wake phrase,
 * Going Dark honored exactly (it ends on "wake up" alone; the
 * wake phrase never breaks it), Montu's permission by
 * extension only, the answer in motion, and the view framing
 * that looks at him.
 */
describe("the camera phrases", () => {
  it("hears the wake, the dark, and the waking — spoken or typed", () => {
    expect(cameraPhraseFor("Osiris awaken")).toBe("awaken");
    expect(cameraPhraseFor("osiris, awaken")).toBe("awaken");
    expect(cameraPhraseFor("awaken")).toBe("awaken");
    expect(cameraPhraseFor("I'm going dark")).toBe("going-dark");
    expect(cameraPhraseFor("going dark")).toBe("going-dark");
    expect(cameraPhraseFor("wake up")).toBe("wake-up");
    expect(cameraPhraseFor("Osiris, wake up")).toBe("wake-up");
  });

  it("ordinary speech is not the camera's", () => {
    expect(cameraPhraseFor("what do you see in the room")).toBeNull();
    expect(cameraPhraseFor("open the battle box")).toBeNull();
    expect(cameraPhraseFor("tell me about the dark web")).toBeNull();
  });
});

describe("the mode machine — Going Dark honored exactly", () => {
  it("the wake wakes from sleep", () => {
    expect(transitionCamera("asleep", "asleep", "awaken")).toEqual({
      mode: "awake",
      priorMode: "asleep",
      consumed: true,
    });
  });

  it("going dark remembers where it fell from", () => {
    expect(transitionCamera("awake", "asleep", "going-dark")).toEqual({
      mode: "dark",
      priorMode: "awake",
      consumed: true,
    });
    expect(transitionCamera("asleep", "asleep", "going-dark")).toEqual({
      mode: "dark",
      priorMode: "asleep",
      consumed: true,
    });
  });

  it("wake up ends the dark, restoring exactly what stood before it", () => {
    expect(transitionCamera("dark", "awake", "wake-up")).toEqual({
      mode: "awake",
      priorMode: "awake",
      consumed: true,
    });
    expect(transitionCamera("dark", "asleep", "wake-up")).toEqual({
      mode: "asleep",
      priorMode: "asleep",
      consumed: true,
    });
  });

  it("the wake phrase never breaks the dark", () => {
    expect(transitionCamera("dark", "awake", "awaken")).toEqual({
      mode: "dark",
      priorMode: "awake",
      consumed: true,
    });
  });

  it("outside the dark, wake up is not the camera's word", () => {
    expect(transitionCamera("awake", "asleep", "wake-up").consumed).toBe(false);
    expect(transitionCamera("asleep", "asleep", "wake-up").consumed).toBe(false);
  });
});

describe("permission — the camera is Osiris's", () => {
  it("Montu watches only by the Captain's extension", () => {
    expect(cameraWatchers(false)).toEqual(["osiris"]);
    expect(cameraWatchers(true)).toEqual(["osiris", "montu"]);
  });
});

describe("the answer in motion", () => {
  it("a yes-led reply nods; a no-led reply shakes", () => {
    expect(replyGesture("Yes, Captain — it is done.")).toBe("nod");
    expect(replyGesture("yes")).toBe("nod");
    expect(replyGesture("No. That door stays shut.")).toBe("shake");
    expect(replyGesture("No, Captain.")).toBe("shake");
  });

  it("any other reply carries no gesture — the motion invents nothing", () => {
    expect(replyGesture("The report stands ready, Captain.")).toBeNull();
    expect(replyGesture("Yesterday's log is complete.")).toBeNull();
    expect(replyGesture("")).toBeNull();
  });
});

describe("the framing that looks at him", () => {
  it("no face: the whole room, unmoving", () => {
    expect(framingFor(null, 640, 480)).toEqual({
      scale: 1,
      originX: 50,
      originY: 50,
      tx: 0,
      ty: 0,
    });
  });

  it("a centered face: zoom on his center, no travel needed", () => {
    const f = framingFor({ cx: 0.5, cy: 0.5, w: 0.2 }, 640, 480);
    expect(f.scale).toBeCloseTo(2.1);
    expect(f.originX).toBe(50);
    expect(f.tx).toBe(0);
    expect(f.ty).toBe(0);
  });

  it("a face at the edge is carried to the center, zoom capped", () => {
    const f = framingFor({ cx: 0.15, cy: 0.3, w: 0.1 }, 640, 480);
    expect(f.scale).toBe(2.6);
    expect(f.originX).toBe(15);
    expect(f.tx).toBeCloseTo(0.35 * 640);
    expect(f.ty).toBeCloseTo(0.2 * 480);
  });

  it("a large face is never zoomed out past the room", () => {
    const f = framingFor({ cx: 0.5, cy: 0.5, w: 0.6 }, 640, 480);
    expect(f.scale).toBe(1);
  });
});
