import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Eye } from "lucide-react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AugiePresence } from "@/avatar/AugiePresence";
import { AvatarBridge } from "@/avatar/AvatarBridge";
import { CommandBox } from "@/avatar/CommandBox";
import {
  SPEAKING_CLIP_FPS,
  SPEAKING_CLIP_OPENNESS,
} from "@/avatar/speakingClipProfile";
import { nearestClosedClipTime } from "@/avatar/speechSync";
import {
  MILESTONE_FLASH_MS,
  PRESENCE_ASSETS,
  PRESENCE_POSTER,
  presenceKindFor,
  type PresenceSignals,
} from "@/avatar/presenceState";

/**
 * Augie's living presence (owner order 2026-11-22): the circular face
 * in the Command box grip must show only what Augie is actually doing.
 * These tests pin the signal → animation mapping so the face can never
 * drift into random decoration, and pin the milestone flash to the
 * real completion of a thinking cycle.
 */

const base: PresenceSignals = {
  ready: true,
  avatarState: "IDLE",
  voiceListening: false,
  acting: false,
  milestone: false,
};

describe("presence state mapping", () => {
  it("connecting while the stage is not ready, whatever else is true", () => {
    expect(presenceKindFor({ ...base, ready: false })).toBe("connecting");
    expect(
      presenceKindFor({ ...base, ready: false, avatarState: "THINKING", milestone: true }),
    ).toBe("connecting");
  });

  it("idle at rest, and the glitch state falls back to the idle face", () => {
    expect(presenceKindFor(base)).toBe("idle");
    expect(presenceKindFor({ ...base, avatarState: "GLITCH" })).toBe("idle");
  });

  it("working while the brain thinks", () => {
    expect(presenceKindFor({ ...base, avatarState: "THINKING" })).toBe("working");
  });

  it("speaking always shows the talking face — the owner's rule, whoever produced the line", () => {
    expect(presenceKindFor({ ...base, avatarState: "SPEAKING" })).toBe("speaking");
    expect(presenceKindFor({ ...base, avatarState: "SPEAKING", acting: true })).toBe("speaking");
    expect(PRESENCE_ASSETS.speaking.video).toBe("/augie-presence/speaking.mp4");
  });

  it("making while Augie visibly acts without speaking (world flight, presenting)", () => {
    expect(presenceKindFor({ ...base, acting: true })).toBe("making");
    // Thinking outranks the acting beat: the brain at work is working.
    expect(presenceKindFor({ ...base, avatarState: "THINKING", acting: true })).toBe("working");
  });

  it("waiting while listening for the operator", () => {
    expect(presenceKindFor({ ...base, avatarState: "LISTENING" })).toBe("waiting");
    expect(presenceKindFor({ ...base, voiceListening: true })).toBe("waiting");
  });

  it("milestone outranks the live state while its flash lasts — in the shared mapping; the Osiris seat suppresses the signal while he speaks (component pins below)", () => {
    expect(presenceKindFor({ ...base, avatarState: "SPEAKING", milestone: true })).toBe(
      "milestone",
    );
    expect(presenceKindFor({ ...base, milestone: true })).toBe("milestone");
  });

  it("every kind resolves to a presence asset, with the brief's pairings", () => {
    // K30 RESTORED (owner order 2026-12-14 ~19:07 EST —
    // "put Osiris back there, how he was talking and
    // everything... it'll be K30"): every kind stands on
    // the ORIGINAL form's own set in /augie-presence/ — its
    // clips and its matted image for the kind. The symbol
    // and shadow sets stand whole on disk, set aside,
    // never deleted (the keeps tests below).
    const RESTORED_IMAGES: Record<keyof typeof PRESENCE_ASSETS, string> = {
      connecting: "/augie-presence/matted/idle.webp",
      idle: "/augie-presence/matted/idle.webp",
      working: "/augie-presence/matted/working.webp",
      speaking: "/augie-presence/matted/speaking.webp",
      making: "/augie-presence/matted/making.webp",
      waiting: "/augie-presence/matted/working.webp",
      milestone: "/augie-presence/matted/milestone.webp",
    };
    for (const kind of Object.keys(PRESENCE_ASSETS) as Array<keyof typeof PRESENCE_ASSETS>) {
      expect(PRESENCE_ASSETS[kind].video).toMatch(/^\/augie-presence\/.+\.mp4$/);
      expect(PRESENCE_ASSETS[kind].label.length).toBeGreaterThan(0);
      expect(PRESENCE_ASSETS[kind].image).toBe(RESTORED_IMAGES[kind]);
    }
    // Owner's brief: idle doubles as connecting, working doubles as waiting.
    expect(PRESENCE_ASSETS.connecting.video).toBe(PRESENCE_ASSETS.idle.video);
    expect(PRESENCE_ASSETS.waiting.video).toBe(PRESENCE_ASSETS.working.video);
    expect(PRESENCE_POSTER).toBe("/augie-presence/still.webp");
  });
});

describe("AugiePresence component", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  function face(container: HTMLElement) {
    const root = container.querySelector(".augie-presence");
    const img = container.querySelector(".augie-presence__image");
    expect(root).not.toBeNull();
    expect(img).not.toBeNull();
    return { root: root!, img: img! };
  }

  it("shows the connecting face (the matted idle image) before the stage is ready", () => {
    const { container } = render(
      <AugiePresence ready={false} avatarState="IDLE" voiceListening={false} acting={false} />,
    );
    const { root, img } = face(container);
    expect(root.getAttribute("data-presence")).toBe("connecting");
    expect(img.getAttribute("src")).toBe("/augie-presence/matted/idle.webp");
    // No media element stands in the face at all — the
    // matted image animates by its own nature, so no
    // autoplay road can refuse it (the law the old video
    // play-healing served, carried by the new medium).
    expect(container.querySelector("video")).toBeNull();
  });

  it("works while thinking, then the talking face stands at once when he speaks — no milestone over the line (owner field report 2026-12-09 ~23:08)", () => {
    // THE FLASH LOOP HE REPORTED — "it kind of flash loops
    // itself back": the flash used to arm on the THINKING
    // exit at the very moment speech began and, ranked above
    // the live state, covered the first 2600ms of every reply
    // with the mouth-closed completion face — a line whose
    // speaking window ran shorter than the flash never showed
    // the talking face at all, and the flash stood on alone
    // after the line ended, looping, then came back on the
    // next reply. The rig's log of three live cycles read the
    // same every time: working → speaking ~0–180ms (or never)
    // → milestone the full ~2600ms → waiting. The law now: a
    // cycle that completes INTO speech is spent by the speech.
    const { container, rerender } = render(
      <AugiePresence ready avatarState="THINKING" voiceListening={false} acting={false} />,
    );
    expect(face(container).root.getAttribute("data-presence")).toBe("working");
    expect(face(container).img.getAttribute("src")).toBe("/augie-presence/matted/working.webp");

    rerender(<AugiePresence ready avatarState="SPEAKING" voiceListening={false} acting={false} />);
    expect(face(container).root.getAttribute("data-presence")).toBe("speaking");
    expect(face(container).img.getAttribute("src")).toBe("/augie-presence/matted/speaking.webp");

    // The talking face stands for the whole line — well past
    // the old flash window, no milestone ever stands over it.
    act(() => {
      vi.advanceTimersByTime(MILESTONE_FLASH_MS + 100);
    });
    expect(face(container).root.getAttribute("data-presence")).toBe("speaking");

    // And when the line ends, no flash pops in after it
    // either — the cycle was spent by the speech.
    rerender(<AugiePresence ready avatarState="LISTENING" voiceListening acting={false} />);
    expect(face(container).root.getAttribute("data-presence")).toBe("waiting");
    act(() => {
      vi.advanceTimersByTime(MILESTONE_FLASH_MS + 100);
    });
    expect(face(container).root.getAttribute("data-presence")).toBe("waiting");
  });

  it("a short reply inside the old flash window: talking face during the line, waiting after — the milestone never stands (owner field reports 2026-12-09 ~22:07 and ~23:08)", () => {
    // The two reported shapes, pinned together: the ~22:07
    // freeze (a short reply's THINKING → SPEAKING → LISTENING
    // ran inside the flash window and the milestone face
    // stranded forever) and the ~23:08 flash loop (the flash
    // re-arming over every reply). Under the new law the
    // short line shows the talking face for its whole length
    // and settles to waiting — no milestone at any point.
    const { container, rerender } = render(
      <AugiePresence ready avatarState="THINKING" voiceListening={false} acting={false} />,
    );
    rerender(<AugiePresence ready avatarState="SPEAKING" voiceListening={false} acting={false} />);
    expect(face(container).root.getAttribute("data-presence")).toBe("speaking");

    rerender(<AugiePresence ready avatarState="LISTENING" voiceListening acting={false} />);
    act(() => {
      vi.advanceTimersByTime(MILESTONE_FLASH_MS + 100);
    });
    expect(face(container).root.getAttribute("data-presence")).toBe("waiting");

    // The next speaking turn reaches the talking face — his
    // lips move again.
    rerender(<AugiePresence ready avatarState="SPEAKING" voiceListening={false} acting={false} />);
    expect(face(container).root.getAttribute("data-presence")).toBe("speaking");
    expect(face(container).img.getAttribute("src")).toBe("/augie-presence/matted/speaking.webp");
  });

  it("a completion with no speech still flashes the milestone — and the flash falls on time", () => {
    // The flash keeps its honest job: a thinking cycle that
    // completes WITHOUT speech (a muted line, the voice off)
    // still earns its brief completion face, and it falls at
    // MILESTONE_FLASH_MS (the ref-timer law of the ~22:07
    // repair stands untouched).
    const { container, rerender } = render(
      <AugiePresence ready avatarState="THINKING" voiceListening={false} acting={false} />,
    );
    rerender(<AugiePresence ready avatarState="LISTENING" voiceListening acting={false} />);
    expect(face(container).root.getAttribute("data-presence")).toBe("milestone");
    expect(face(container).img.getAttribute("src")).toBe("/augie-presence/matted/milestone.webp");

    act(() => {
      vi.advanceTimersByTime(MILESTONE_FLASH_MS + 100);
    });
    expect(face(container).root.getAttribute("data-presence")).toBe("waiting");
  });

  it("a standing flash is spent the moment he begins to speak", () => {
    // A speechless completion's flash is standing when a
    // proactive line begins (no thinking cycle between): the
    // talking face takes the face at once, not after 2600ms.
    const { container, rerender } = render(
      <AugiePresence ready avatarState="THINKING" voiceListening={false} acting={false} />,
    );
    rerender(<AugiePresence ready avatarState="LISTENING" voiceListening acting={false} />);
    expect(face(container).root.getAttribute("data-presence")).toBe("milestone");

    rerender(<AugiePresence ready avatarState="SPEAKING" voiceListening={false} acting={false} />);
    expect(face(container).root.getAttribute("data-presence")).toBe("speaking");
    expect(face(container).img.getAttribute("src")).toBe("/augie-presence/matted/speaking.webp");
  });

  it("the standing face needs no play road at all — an animated image cannot be refused (the matted medium carries the old autoplay law)", () => {
    // The video era's wound (owner field report 2026-12-09
    // ~22:07 CST — a refused autoplay left a still standing
    // where the animation should be) has no shape here: the
    // face is an animated image, which moves by its own
    // nature on every engine, iOS included. No media element,
    // no play() to refuse, no poster standing in for motion.
    const { container } = render(
      <AugiePresence ready avatarState="IDLE" voiceListening={false} acting={false} />,
    );
    expect(container.querySelector("video")).toBeNull();
    expect(face(container).img.getAttribute("src")).toBe("/augie-presence/matted/idle.webp");
  });

  it("no milestone flash when speech did not come out of a thinking cycle — straight to the talking face", () => {
    const { container, rerender } = render(
      <AugiePresence ready avatarState="IDLE" voiceListening={false} acting={false} />,
    );
    rerender(<AugiePresence ready avatarState="SPEAKING" voiceListening={false} acting={false} />);
    expect(face(container).root.getAttribute("data-presence")).toBe("speaking");
    expect(face(container).img.getAttribute("src")).toBe("/augie-presence/matted/speaking.webp");
  });

  it("makes while Augie acts without speaking", () => {
    const { container } = render(
      <AugiePresence ready avatarState="IDLE" voiceListening={false} acting={true} />,
    );
    expect(face(container).root.getAttribute("data-presence")).toBe("making");
    expect(face(container).img.getAttribute("src")).toBe("/augie-presence/matted/making.webp");
  });

  it("waits while listening", () => {
    const { container } = render(
      <AugiePresence ready avatarState="LISTENING" voiceListening acting={false} />,
    );
    expect(face(container).root.getAttribute("data-presence")).toBe("waiting");
  });

  it("NO drawn mouth layer stands in any state — the rejected 2026-12-10 overlay (owner field report 2026-12-11 ~02:40: 'it's not on the avatar and it's really big and scary') never returns; the mouth LIGHT the shadow form carried is gone with that form (owner order 2026-12-14 ~19:07 EST) — the restored form's own mouth moves in its sheets, pinned in the living-layer describe below", () => {
    const { container, rerender } = render(
      <AugiePresence ready avatarState="IDLE" voiceListening={false} acting={false} />,
    );
    expect(container.querySelector(".augie-presence__mouth")).toBeNull();

    rerender(<AugiePresence ready avatarState="SPEAKING" voiceListening={false} acting={false} />);
    expect(face(container).root.getAttribute("data-presence")).toBe("speaking");
    // The speaking face is the clip itself — the restored
    // form's talking face whose own mouth moves in the
    // sheets — and no DRAWN mouth is laid over it, on any
    // render, with or without the bridge.
    expect(face(container).img.getAttribute("src")).toBe("/augie-presence/matted/speaking.webp");
    expect(container.querySelector(".augie-presence__mouth")).toBeNull();
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(container.querySelector(".augie-presence__mouth")).toBeNull();

    rerender(<AugiePresence ready avatarState="LISTENING" voiceListening acting={false} />);
    expect(container.querySelector(".augie-presence__mouth")).toBeNull();
  });

  it("the seat stands STILL — the disc carries no transform, no transition, in any state, over time (owner order 2026-12-10 ~22:26 — 'He needs to stay still')", () => {
    const { container, rerender } = render(
      <AugiePresence ready avatarState="IDLE" voiceListening={false} acting={false} />,
    );
    const root = face(container).root as HTMLElement;
    expect(root.style.transform).toBe("");
    expect(root.style.transition).toBe("");
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(root.style.transform).toBe("");
    rerender(<AugiePresence ready avatarState="SPEAKING" voiceListening={false} acting={false} />);
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect((face(container).root as HTMLElement).style.transform).toBe("");
    // The aura's light stands at rest too — one fixed
    // opacity, no shimmer clock.
    const aura = container.querySelector(".augie-presence__aura") as HTMLElement;
    expect(aura.style.opacity).toBe("0.17");
  });
});

describe("the living layer — K30 RESTORED: the original form stands steady and its own mouth moves in the sheets (owner order 2026-12-14 ~19:07 EST, superseding the shadow form and its face of light of 2026-12-14 16:09–16:29 CST)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("the seat render (with the bridge) carries the living figure layer — and NO face of light: the eyes, the nose flame, the mouth line and the staff flare belonged to the set-aside shadow form and never stand on the restored form", () => {
    const bridge = new AvatarBridge();
    const { container } = render(
      <AugiePresence ready avatarState="IDLE" voiceListening={false} acting={false} bridge={bridge} />,
    );
    expect(container.querySelector(".augie-presence__figure")).not.toBeNull();
    expect(container.querySelector(".augie-presence__face-lights")).toBeNull();
    expect(container.querySelector(".augie-presence__eye--left")).toBeNull();
    expect(container.querySelector(".augie-presence__eye--right")).toBeNull();
    expect(container.querySelector(".augie-presence__nose-flame")).toBeNull();
    expect(container.querySelector(".augie-presence__mouth-line")).toBeNull();
    expect(container.querySelector(".augie-presence__staff-flare")).toBeNull();
    expect(container.querySelector(".augie-presence__mouth")).toBeNull();
    expect(container.querySelector(".augie-presence__mouth-glow")).toBeNull();
    act(() => {
      vi.advanceTimersByTime(120);
    });
    // The figure layer breathes (its transform is written by
    // the drive) while the DISC itself never takes one — the
    // seat does not wander; the body inside it lives.
    const figure = container.querySelector(".augie-presence__figure") as HTMLElement;
    expect(figure.style.transform).toContain("scale(");
    const root = container.querySelector(".augie-presence") as HTMLElement;
    expect(root.style.transform).toBe("");
  });

  it("NO SHAKE (owner order 2026-12-14 16:09 CST — 'I don't like when it shakes when it talks'): no speech-driven oscillation term stands in the figure's drive", () => {
    const source = readFileSync(resolve(process.cwd(), "src/avatar/AugiePresence.tsx"), "utf8");
    // The fast head jitter (sin(now / 190)) and the
    // speech-level scale swell (level * 0.012) are REMOVED —
    // while speaking, the figure stays steady and the
    // talking rides the speaking sheets' own mouth.
    expect(source).not.toContain("Math.sin(now / 190)");
    expect(source).not.toContain("level * 0.012");
    expect(source).not.toContain("now / 190");
  });

  it("speaking stands the talking face itself — the sheets' own mouth, no overlay answering the meter", () => {
    const bridge = new AvatarBridge();
    bridge.setSpeechLevel(0.9);
    const { container } = render(
      <AugiePresence ready avatarState="SPEAKING" voiceListening={false} acting={false} bridge={bridge} />,
    );
    act(() => {
      vi.advanceTimersByTime(300);
    });
    const root = container.querySelector(".augie-presence") as HTMLElement;
    expect(root.getAttribute("data-presence")).toBe("speaking");
    expect(container.querySelector(".augie-presence__image")?.getAttribute("src")).toBe(
      "/augie-presence/matted/speaking.webp",
    );
    expect(container.querySelector(".augie-presence__mouth-line")).toBeNull();
    expect(container.querySelector(".augie-presence__face-lights")).toBeNull();
  });

  it("a standing voice level with no speech changes nothing — the idle face stands, no light answers the meter alone", () => {
    const bridge = new AvatarBridge();
    bridge.setSpeechLevel(0.9);
    const { container } = render(
      <AugiePresence ready avatarState="IDLE" voiceListening={false} acting={false} bridge={bridge} />,
    );
    act(() => {
      vi.advanceTimersByTime(300);
    });
    const root = container.querySelector(".augie-presence") as HTMLElement;
    expect(root.getAttribute("data-presence")).toBe("idle");
    expect(container.querySelector(".augie-presence__mouth-line")).toBeNull();
    expect(container.querySelector(".augie-presence__face-lights")).toBeNull();
  });

  it("the panel render (no bridge) carries no living layer and no face lights — its standing stills stand", () => {
    const { container } = render(
      <AugiePresence ready avatarState="SPEAKING" voiceListening={false} acting={false} />,
    );
    expect(container.querySelector(".augie-presence__figure")).toBeNull();
    expect(container.querySelector(".augie-presence__face-lights")).toBeNull();
    expect(container.querySelector(".augie-presence__mouth-line")).toBeNull();
  });

  it("the seat's framing anchors stand in the stylesheet — NO RING frame (owner order 2026-12-14 ~21:43 EST supersedes the ~16:24 CST circle), one framing both states, the restored form centered (owner order ~19:07 EST)", () => {
    const css = readFileSync(
      resolve(process.cwd(), "src/avatar/command-deck-stage.css"),
      "utf8",
    );
    expect(css).toContain(".avatar-stage .osiris-seat-medallion .augie-presence__image");
    expect(css).toContain("object-position: 50% 50%");
    expect(css).toContain(".avatar-stage .osiris-seat-medallion .augie-presence__canvas");
    // ONE framing stands for standing and speaking alike —
    // no speaking override re-anchors the canvas.
    expect(css).not.toMatch(/data-presence="speaking"[^}]*object-position/);
    // THE GOLD CIRCLE STANDS AGAIN (owner reversal
    // 2026-12-15 ~00:25 EST — "put the circle back, its
    // better that way"), superseding the 2026-12-14
    // ~21:43 EST removal: the seat's own rule carries the
    // pre-removal dress — the 2px gold border and the 50%
    // round clip of the circular frame.
    expect(css).toMatch(/\.stage-osiris-center \.osiris-seat-medallion \.augie-presence\s*\{[^}]*border:\s*2px solid/);
    expect(css).toMatch(/\.stage-osiris-center \.osiris-seat-medallion \.augie-presence\s*\{[^}]*border-radius:\s*50%/);
    expect(css).not.toMatch(/\.stage-osiris-center \.osiris-seat-medallion \.augie-presence\s*\{[^}]*border:\s*none/);
    // The face-of-light dress is GONE from the stylesheet —
    // it belonged to the shadow form, set aside whole.
    expect(css).not.toContain(".augie-presence__eye--left");
    expect(css).not.toContain(".augie-presence__nose-flame");
    expect(css).not.toContain(".augie-presence__mouth-line");
    // The radial mouth disc of the superseded treatment is
    // gone from the stylesheet.
    expect(css).not.toMatch(/\.augie-presence__mouth-glow\s*\{/);
  });
});

describe("CommandBox — the Captain's own window carries no god", () => {
  it("the folded window is the bar — no presence slot, no console face; open, the rail carries only the grip toggle", () => {
    // SUPERSEDED (owner order 2026-11-24 ~16:57 EST): this
    // describe pinned the presence slot — Osiris's head standing
    // in the box, folded in the console face and open at the
    // rail's head. His window is his own now: the box takes no
    // presence at all. Osiris stands alone on the stage
    // (OsirisMedallion); the folded form is the bar.
    const { container } = render(
      <CommandBox
        accent="#d4af37"
        chat=""
        onChatChange={() => {}}
        onSubmit={() => {}}
        voiceAvailable={false}
        voiceListening={false}
        onToggleVoice={() => {}}
        responseLine=""
        responseSource=""
       />,
    );
    expect(container.querySelector(".avatar-command-box__console-face")).toBeNull();
    expect(container.querySelector(".avatar-command-box__bar")).not.toBeNull();
    // The bar carries the field — he can type from the fold.
    expect(screen.getByLabelText("Message for Anubis")).toBeInTheDocument();
    expect(container.querySelector(".avatar-command-box__rail")).toBeNull();
    // Open the box by tapping the bar: the rail's only button is
    // the grip toggle — no god, no window keys in this window.
    fireEvent.click(container.querySelector(".avatar-command-box__bar") as HTMLElement);
    const rail = container.querySelector(".avatar-command-box__rail");
    expect(rail).not.toBeNull();
    expect(rail!.querySelectorAll("button").length).toBe(1);
    expect(
      screen.getByRole("button", { name: /Enlarge the chat window|Shrink the chat window/ }),
    ).toBeInTheDocument();
  });

  it("the box's source carries no presence prop and no console at all", () => {
    const source = readFileSync(
      resolve(process.cwd(), "src/avatar/CommandBox.tsx"),
      "utf8",
    );
    expect(source).not.toContain("presence?:");
    expect(source).not.toContain("avatar-command-box__console");
    expect(source).not.toContain("__console");
  });
});

describe("the speech sync — the matted frames ride the line, not their own loop (owner verdict 2026-12-11 ~06:59 CST; the drive carried to the canvas by the matting, 2026-12-11 ~10:00 CST)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  function canvasFrame(container: HTMLElement): number {
    const canvas = container.querySelector(".augie-presence__canvas");
    expect(canvas).not.toBeNull();
    return Number(canvas!.getAttribute("data-clip-frame") ?? "0");
  }

  it("the seat's speaking face stands on the canvas over the matted image", () => {
    const bridge = new AvatarBridge();
    const { container } = render(
      <AugiePresence
        ready
        avatarState="SPEAKING"
        voiceListening={false}
        acting={false}
        bridge={bridge}
      />,
    );
    expect(container.querySelector(".augie-presence__canvas")).not.toBeNull();
    // The free-running matted image stands under the canvas
    // until the first sheet frame draws (in this headless
    // room the sheets never load, so it stands throughout).
    expect(container.querySelector(".augie-presence__image")?.getAttribute("src")).toBe(
      "/augie-presence/matted/speaking.webp",
    );
    expect(container.querySelector("video")).toBeNull();
  });

  it("a silent gap in the line parks the frames on a closed-mouth frame of the clip's own profile", () => {
    const bridge = new AvatarBridge();
    // Ten seconds of measured silence on the line's envelope.
    bridge.setSpeechSync(new Float32Array(500), () => 1.0);
    const { container } = render(
      <AugiePresence
        ready
        avatarState="SPEAKING"
        voiceListening={false}
        acting={false}
        bridge={bridge}
      />,
    );
    act(() => {
      vi.advanceTimersByTime(500);
    });
    // Parked: the frame stands at a closed mouth — the phase
    // never advanced through the gap.
    const frame = canvasFrame(container);
    expect(SPEAKING_CLIP_OPENNESS[frame]).toBeLessThanOrEqual(0.08);
    expect(frame).toBe(Math.round(nearestClosedClipTime(0) * SPEAKING_CLIP_FPS));
  });

  it("while speech sounds, the frames advance at the envelope energy's pace — faster than the free run", () => {
    const bridge = new AvatarBridge();
    const envelope = new Float32Array(500).fill(0.5); // emphatic speech
    bridge.setSpeechSync(envelope, () => 1.0);
    const { container } = render(
      <AugiePresence
        ready
        avatarState="SPEAKING"
        voiceListening={false}
        acting={false}
        bridge={bridge}
      />,
    );
    act(() => {
      vi.advanceTimersByTime(100);
    });
    const early = canvasFrame(container);
    act(() => {
      vi.advanceTimersByTime(200);
    });
    const later = canvasFrame(container);
    // The phase advanced, and kept advancing — at the
    // energy's pace (≈1.4×), ahead of the free run's frame
    // for the same span (0.3s free = frame 7).
    expect(early).toBeGreaterThan(0);
    expect(later).toBeGreaterThan(early);
    expect(later).toBeGreaterThanOrEqual(8);
  });

  it("with no sync published (the engine road), the frames free-run at the clip's own pace", () => {
    const bridge = new AvatarBridge();
    const { container } = render(
      <AugiePresence
        ready
        avatarState="SPEAKING"
        voiceListening={false}
        acting={false}
        bridge={bridge}
      />,
    );
    act(() => {
      vi.advanceTimersByTime(120);
    });
    // 120ms at the clip's own 25fps ≈ frame 3 — advanced,
    // unparked, unhurried by any plan.
    const frame = canvasFrame(container);
    expect(frame).toBeGreaterThanOrEqual(2);
    expect(frame).toBeLessThanOrEqual(4);
  });
});
