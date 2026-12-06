import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GateSnapshot } from "@/avatar/GateSnapshot";
import { SIGN_IN_PHOTO_NOTICE } from "@/avatar/signInPhotoNotice";

/**
 * THE GATE SNAPSHOT (owner orders 2026-12-06: disclosure
 * ~16:03 CST, required step ~16:04 CST, owner override
 * ~16:05 CST).
 *
 * Required mode is the law for every account but the owner's:
 * the disclosure stands at the step, the camera opens, and
 * NOTHING is captured or submitted until the person taps the
 * button — no snapshot, no entry. Owner mode is his own door:
 * the capture runs itself as it always has, settles picture or
 * no picture, and bars nothing.
 */

let getUserMedia: ReturnType<typeof vi.fn>;
let fakeStream: { getTracks: () => { stop: ReturnType<typeof vi.fn> }[] };

function stubCamera(grants: boolean) {
  fakeStream = { getTracks: () => [{ stop: vi.fn() }] };
  getUserMedia = vi.fn(async () => {
    if (!grants) throw new DOMException("denied", "NotAllowedError");
    return fakeStream;
  });
  Object.defineProperty(navigator, "mediaDevices", {
    configurable: true,
    value: { getUserMedia },
  });
  Object.defineProperty(HTMLVideoElement.prototype, "videoWidth", {
    configurable: true,
    get: () => 640,
  });
  Object.defineProperty(HTMLVideoElement.prototype, "videoHeight", {
    configurable: true,
    get: () => 480,
  });
  Object.defineProperty(HTMLVideoElement.prototype, "readyState", {
    configurable: true,
    get: () => 2,
  });
  HTMLVideoElement.prototype.play = vi.fn(async () => undefined);
  HTMLCanvasElement.prototype.getContext = vi.fn(
    () => ({ drawImage: () => undefined }) as unknown as CanvasRenderingContext2D,
  ) as unknown as typeof HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.toBlob = function (callback: BlobCallback) {
    callback(new Blob([new Uint8Array([0xff, 0xd8, 1])], { type: "image/jpeg" }));
  } as typeof HTMLCanvasElement.prototype.toBlob;
}

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => "blob:snapshot");
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  Reflect.deleteProperty(navigator, "mediaDevices");
});

describe("the disclosure at the snapshot step", () => {
  it("stands in both modes, with the link to the full notice", async () => {
    stubCamera(false);
    const { unmount } = render(<GateSnapshot mode="required" />);
    expect(screen.getByText(SIGN_IN_PHOTO_NOTICE.shortNotice)).toBeInTheDocument();
    const link = screen.getByRole("link", { name: SIGN_IN_PHOTO_NOTICE.linkLabel });
    expect(link).toHaveAttribute("href", "/sign-in-photo-notice");
    unmount();

    render(<GateSnapshot mode="owner" onSettled={() => undefined} />);
    expect(screen.getByText(SIGN_IN_PHOTO_NOTICE.shortNotice)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: SIGN_IN_PHOTO_NOTICE.linkLabel })).toHaveAttribute(
      "href",
      "/sign-in-photo-notice",
    );
  });

  it("the full notice speaks only the practice — no mechanics, no matching claims", () => {
    const whole = [
      SIGN_IN_PHOTO_NOTICE.shortNotice,
      SIGN_IN_PHOTO_NOTICE.intro,
      ...SIGN_IN_PHOTO_NOTICE.sections.map((section) => `${section.heading} ${section.body}`),
    ].join(" ");
    // The company and the reason stand plainly.
    expect(whole).toContain("IEM Corporation");
    expect(whole).toContain("never sell");
    // The truth of the system: a person reviews; no machine matches.
    expect(whole).toContain("We do not run automated face recognition");
    // Nothing of the inside leaks: no systems, no storage
    // technology, no thresholds, no other doors.
    for (const forbidden of [
      "Supabase",
      "registry",
      "database",
      "Durable Object",
      "biometric template",
      "face matching",
      "Montu",
      "gate log",
    ]) {
      expect(whole).not.toContain(forbidden);
    }
  });
});

describe("required mode — no snapshot, no entry", () => {
  it("captures nothing until the button is tapped, then submits exactly once", async () => {
    stubCamera(true);
    const onSnapshot = vi.fn();
    const onSubmitted = vi.fn();
    render(<GateSnapshot mode="required" onSnapshot={onSnapshot} onSubmitted={onSubmitted} />);

    const button = await screen.findByRole("button", { name: "Take my snapshot" });
    await waitFor(() => expect(button).toBeEnabled());
    // The camera is open and the preview stands — and still
    // nothing has been captured or submitted.
    expect(getUserMedia).toHaveBeenCalledWith({ video: true });
    expect(onSnapshot).not.toHaveBeenCalled();
    expect(onSubmitted).not.toHaveBeenCalled();

    fireEvent.click(button);

    await waitFor(() => expect(onSubmitted).toHaveBeenCalledTimes(1));
    expect(onSnapshot).toHaveBeenCalledTimes(1);
    expect(onSnapshot.mock.calls[0]?.[0]).toBeInstanceOf(Blob);
    expect(await screen.findByText(/Your snapshot is submitted/)).toBeInTheDocument();
    // The button is gone once the snapshot is in.
    expect(screen.queryByRole("button", { name: "Take my snapshot" })).toBeNull();
  });

  it("a refused camera means no snapshot and no submission — the door states it plainly", async () => {
    stubCamera(false);
    const onSubmitted = vi.fn();
    render(<GateSnapshot mode="required" onSubmitted={onSubmitted} />);

    expect(
      await screen.findByText(/sign-in is not available until the camera is allowed/),
    ).toBeInTheDocument();
    expect(onSubmitted).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Take my snapshot" })).toBeNull();
  });

  it("no camera support at all: no submission, and the door says why", async () => {
    const onSubmitted = vi.fn();
    render(<GateSnapshot mode="required" onSubmitted={onSubmitted} />);

    expect(await screen.findByText(/sign-in is not available in this browser/)).toBeInTheDocument();
    expect(onSubmitted).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Take my snapshot" })).toBeNull();
  });
});

describe("owner mode — the waived step", () => {
  it("takes the picture itself, as usual, with no button anywhere", async () => {
    stubCamera(true);
    const onSnapshot = vi.fn();
    const onSettled = vi.fn();
    render(<GateSnapshot mode="owner" onSnapshot={onSnapshot} onSettled={onSettled} />);

    await waitFor(() => expect(onSettled).toHaveBeenCalledTimes(1));
    expect(onSnapshot).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "Take my snapshot" })).toBeNull();
    expect(await screen.findByText(/Your picture was taken/)).toBeInTheDocument();
  });

  it("a refused camera still settles — his fields never wait on a picture", async () => {
    stubCamera(false);
    const onSnapshot = vi.fn();
    const onSettled = vi.fn();
    render(<GateSnapshot mode="owner" onSnapshot={onSnapshot} onSettled={onSettled} />);

    await waitFor(() => expect(onSettled).toHaveBeenCalledTimes(1));
    expect(onSnapshot).not.toHaveBeenCalled();
    expect(
      screen.getByText(/Sign in with your email and password — this attempt is still written/),
    ).toBeInTheDocument();
  });
});
