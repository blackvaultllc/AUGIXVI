import { describe, expect, it } from "vitest";
import { StageCameraSession, type StageCameraDeps } from "@/avatar/stageCamera";

/**
 * HER EYES — THE CAMERA LAW (owner order 2026-12-08): the
 * stage camera opens only on his tap, closes the instant he
 * taps again (every track stopped, the elements emptied),
 * and holds nothing — a frame is captured for the vision
 * door and the session keeps no copy. These pins drive the
 * session with a fake camera so the law is proven without a
 * device.
 */

function fakeDeps(opts: { failOpen?: boolean; frame?: string | null } = {}) {
  const track = { stopped: false, stop() { this.stopped = true; } };
  const stream = { getTracks: () => [track] };
  const video = {
    srcObject: null as unknown,
    videoWidth: 640,
    videoHeight: 480,
    play: async () => undefined,
  };
  const deps: StageCameraDeps = {
    getUserMedia: async () => {
      if (opts.failOpen) throw new Error("denied");
      return stream as unknown as MediaStream;
    },
    createVideoElement: () => video as unknown as HTMLVideoElement,
    captureFrame: () => (opts.frame === undefined ? "QUJD" : opts.frame),
  };
  return { deps, track, video };
}

describe("her eyes — the stage camera session", () => {
  it("stands OFF by default — no camera until his tap", () => {
    const { deps } = fakeDeps();
    const session = new StageCameraSession(deps);
    expect(session.on).toBe(false);
    expect(session.capture()).toBeNull();
  });

  it("opens on his tap and captures a frame for the vision door", async () => {
    const { deps, video } = fakeDeps();
    const session = new StageCameraSession(deps);
    await expect(session.start()).resolves.toBe(true);
    expect(session.on).toBe(true);
    expect(video.srcObject).not.toBeNull();
    expect(session.capture()).toBe("QUJD");
  });

  it("a second start while open changes nothing", async () => {
    const { deps } = fakeDeps();
    const session = new StageCameraSession(deps);
    await session.start();
    await expect(session.start()).resolves.toBe(true);
    expect(session.on).toBe(true);
  });

  it("his tap closes it instantly: every track stopped, element emptied", async () => {
    const { deps, track, video } = fakeDeps();
    const session = new StageCameraSession(deps);
    await session.start();
    session.stop();
    expect(session.on).toBe(false);
    expect(track.stopped).toBe(true);
    expect(video.srcObject).toBeNull();
    expect(session.capture()).toBeNull();
  });

  it("a camera that will not open reports failure and stays off", async () => {
    const { deps } = fakeDeps({ failOpen: true });
    const session = new StageCameraSession(deps);
    await expect(session.start()).resolves.toBe(false);
    expect(session.on).toBe(false);
    expect(session.capture()).toBeNull();
  });

  it("a frame that is not ready yet captures as nothing, never an error", async () => {
    const { deps } = fakeDeps({ frame: null });
    const session = new StageCameraSession(deps);
    await session.start();
    expect(session.capture()).toBeNull();
  });

  it("the preview mirrors the same stream — what he sees is what she sees", async () => {
    const { deps } = fakeDeps();
    const session = new StageCameraSession(deps);
    const preview = {
      srcObject: null as unknown,
      play: async () => undefined,
    };
    session.attachPreview(preview as unknown as HTMLVideoElement);
    await session.start();
    expect(preview.srcObject).not.toBeNull();
    session.stop();
    expect(preview.srcObject).toBeNull();
  });
});
