import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Eye } from "lucide-react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AugiePresence } from "@/avatar/AugiePresence";
import { CommandBox } from "@/avatar/CommandBox";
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
    for (const kind of Object.keys(PRESENCE_ASSETS) as Array<keyof typeof PRESENCE_ASSETS>) {
      expect(PRESENCE_ASSETS[kind].video).toMatch(/^\/augie-presence\/.+\.mp4$/);
      expect(PRESENCE_ASSETS[kind].label.length).toBeGreaterThan(0);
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
    const video = container.querySelector("video");
    expect(root).not.toBeNull();
    expect(video).not.toBeNull();
    return { root: root!, video: video! };
  }

  it("shows the connecting face (idle clip, still poster) before the stage is ready", () => {
    const { container } = render(
      <AugiePresence ready={false} avatarState="IDLE" voiceListening={false} acting={false} />,
    );
    const { root, video } = face(container);
    expect(root.getAttribute("data-presence")).toBe("connecting");
    expect(video.getAttribute("src")).toBe("/augie-presence/idle.mp4");
    expect(video.getAttribute("poster")).toBe("/augie-presence/still.webp");
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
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
    expect(face(container).video.getAttribute("src")).toBe("/augie-presence/working.mp4");

    rerender(<AugiePresence ready avatarState="SPEAKING" voiceListening={false} acting={false} />);
    expect(face(container).root.getAttribute("data-presence")).toBe("speaking");
    expect(face(container).video.getAttribute("src")).toBe("/augie-presence/speaking.mp4");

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
    expect(face(container).video.getAttribute("src")).toBe("/augie-presence/speaking.mp4");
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
    expect(face(container).video.getAttribute("src")).toBe("/augie-presence/milestone.mp4");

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
    expect(face(container).video.getAttribute("src")).toBe("/augie-presence/speaking.mp4");
  });

  it("the standing clip is told to play, muted by property — iOS judges autoplay by the property, not the attribute", () => {
    const play = vi
      .spyOn(window.HTMLMediaElement.prototype, "play")
      .mockImplementation(() => Promise.resolve());
    const { container } = render(
      <AugiePresence ready avatarState="IDLE" voiceListening={false} acting={false} />,
    );
    const { video } = face(container);
    expect(play).toHaveBeenCalled();
    expect((video as HTMLVideoElement).muted).toBe(true);
    expect((video as HTMLVideoElement).defaultMuted).toBe(true);
    play.mockRestore();
  });

  it("no milestone flash when speech did not come out of a thinking cycle — straight to the talking face", () => {
    const { container, rerender } = render(
      <AugiePresence ready avatarState="IDLE" voiceListening={false} acting={false} />,
    );
    rerender(<AugiePresence ready avatarState="SPEAKING" voiceListening={false} acting={false} />);
    expect(face(container).root.getAttribute("data-presence")).toBe("speaking");
    expect(face(container).video.getAttribute("src")).toBe("/augie-presence/speaking.mp4");
  });

  it("makes while Augie acts without speaking", () => {
    const { container } = render(
      <AugiePresence ready avatarState="IDLE" voiceListening={false} acting={true} />,
    );
    expect(face(container).root.getAttribute("data-presence")).toBe("making");
    expect(face(container).video.getAttribute("src")).toBe("/augie-presence/making.mp4");
  });

  it("waits while listening", () => {
    const { container } = render(
      <AugiePresence ready avatarState="LISTENING" voiceListening acting={false} />,
    );
    expect(face(container).root.getAttribute("data-presence")).toBe("waiting");
  });

  it("the mouth layer stands only while he speaks (owner field report 2026-12-10 ~01:52 — the frame audit: the clip's mouth is a closed smile in all 182 frames)", () => {
    const { container, rerender } = render(
      <AugiePresence ready avatarState="IDLE" voiceListening={false} acting={false} />,
    );
    expect(container.querySelector(".augie-presence__mouth")).toBeNull();

    rerender(<AugiePresence ready avatarState="SPEAKING" voiceListening={false} acting={false} />);
    expect(face(container).root.getAttribute("data-presence")).toBe("speaking");
    expect(container.querySelector(".augie-presence__mouth")).not.toBeNull();

    rerender(<AugiePresence ready avatarState="LISTENING" voiceListening acting={false} />);
    expect(container.querySelector(".augie-presence__mouth")).toBeNull();
  });

  it("the mouth opens by the bridge's level and rests closed in its silences — for exactly the line's length", () => {
    let level = 0;
    const source = () => level;
    const { container, rerender } = render(
      <AugiePresence
        ready
        avatarState="SPEAKING"
        voiceListening={false}
        acting={false}
        speechLevelSource={source}
      />,
    );
    const mouth = container.querySelector(".augie-presence__mouth") as HTMLElement;
    expect(mouth).not.toBeNull();
    const openness = () => {
      const match = /scaleY\(([\d.]+)\)/.exec(mouth.style.transform);
      return match ? Number(match[1]) : Number.NaN;
    };

    // No sound yet (the line is still on its way): the level
    // is 0 and the mouth stands closed over the clip's smile.
    act(() => {
      vi.advanceTimersByTime(120);
    });
    expect(openness()).toBeLessThan(0.05);

    // Sound stands: the level rises and the mouth opens by it.
    level = 0.9;
    act(() => {
      vi.advanceTimersByTime(160);
    });
    expect(openness()).toBeGreaterThan(0.6);

    // The line ends — the face leaves speaking and the layer
    // goes with it; the mouth moved for the line's length only.
    rerender(
      <AugiePresence
        ready
        avatarState="LISTENING"
        voiceListening
        acting={false}
        speechLevelSource={source}
      />,
    );
    expect(container.querySelector(".augie-presence__mouth")).toBeNull();
  });

  it("with no level source the mouth layer stands but never opens — no level, no motion is fabricated", () => {
    const { container } = render(
      <AugiePresence ready avatarState="SPEAKING" voiceListening={false} acting={false} />,
    );
    const mouth = container.querySelector(".augie-presence__mouth") as HTMLElement;
    expect(mouth).not.toBeNull();
    act(() => {
      vi.advanceTimersByTime(200);
    });
    const match = /scaleY\(([\d.]+)\)/.exec(mouth.style.transform);
    expect(match).not.toBeNull();
    expect(Number(match![1])).toBeLessThan(0.05);
  });

  it("the mouth FULLY opens at speech peaks and rides mid-range on ordinary speech (owner field report 2026-12-10 ~22:24 — 'His mouth hardly open — let him be able to open his mouth')", () => {
    // The measured law behind the shaping: a real neural
    // line's bridge level (RMS × 4) medians 0.038 and peaks
    // near 0.6 — fed 1:1 it held the mouth at a slit. The
    // shaped drive seats an ordinary voiced level (0.2)
    // mid-range and a peak (0.9) at the layer's whole jaw.
    let level = 0;
    const source = () => level;
    const { container } = render(
      <AugiePresence
        ready
        avatarState="SPEAKING"
        voiceListening={false}
        acting={false}
        speechLevelSource={source}
      />,
    );
    const mouth = container.querySelector(".augie-presence__mouth") as HTMLElement;
    const openness = () => {
      const match = /scaleY\(([\d.]+)\)/.exec(mouth.style.transform);
      return match ? Number(match[1]) : Number.NaN;
    };

    level = 0.2;
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(openness()).toBeGreaterThan(0.3);
    expect(openness()).toBeLessThan(0.55);

    level = 0.9;
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(openness()).toBeGreaterThan(0.95);
  });

  it("the opening lands ON CUE — the fast attack reaches the mark within two frames of the onset (owner field report 2026-12-10 ~22:24 — 'it wasn't on cue')", () => {
    let level = 0;
    const source = () => level;
    const { container } = render(
      <AugiePresence
        ready
        avatarState="SPEAKING"
        voiceListening={false}
        acting={false}
        speechLevelSource={source}
      />,
    );
    const mouth = container.querySelector(".augie-presence__mouth") as HTMLElement;
    const openness = () => {
      const match = /scaleY\(([\d.]+)\)/.exec(mouth.style.transform);
      return match ? Number(match[1]) : Number.NaN;
    };
    act(() => {
      vi.advanceTimersByTime(120);
    });
    expect(openness()).toBeLessThan(0.05);

    // The syllable's onset: the level stands at a peak, and
    // within ~two frames the mouth is at it — the old 0.5
    // attack would still be at 0.75 and climbing.
    level = 0.9;
    act(() => {
      vi.advanceTimersByTime(34);
    });
    expect(openness()).toBeGreaterThan(0.9);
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
