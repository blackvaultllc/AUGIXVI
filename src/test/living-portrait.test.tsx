import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AnubisPresence } from "@/avatar/AnubisPresence";
import { BlackHatterPresence } from "@/avatar/BlackHatterPresence";
import { MontuPresence } from "@/avatar/MontuPresence";
import { ANUBIS_FEATURES, MONTU_FEATURES, speakingMsForText } from "@/avatar/LivingPortrait";
import { pupilByteRects, pupilShineRects } from "@/avatar/binaryBlink";

/**
 * LIVING FACES (owner order 2026-11-22, the core defect): the
 * medallions were still portraits — frozen. Both faces now carry
 * blinking eyelids and a mouth that moves while their face speaks:
 * Anubis when Anubis answers, the Black Hatter when he speaks the
 * Captain's typed words. These tests pin the overlays to the
 * portraits and the mouth to the speaking signal.
 *
 * SUPERSEDED FOR ANUBIS ONLY (owner design 2026-11-27 ~23:10
 * CST): his lids are REMOVED — his eyes shine gold and his blink
 * is one byte flashing inside both eyes (binaryBlink.ts). Montu
 * and the Black Hatter keep the lid rig these tests still pin.
 *
 * PROMOTED (owner order 2026-11-28): the sandbox's approved
 * living treatment stands on the main stage — the blink is
 * PUPIL-STRICT (four bits inside each pupil, each eye rolling
 * its own, on the measured pupil displays), the shine stands
 * on his irises and rises at attention, and his jaw is the
 * sandbox's tight mouth patch traveling 1.25. The Anubis pins
 * below hold that geometry; the lid faces are untouched.
 */
describe("living medallion faces", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("Anubis's binary blink (owner design 2026-11-27): NO lids on his face — his eyes shine gold, and a mouth stands over the portrait", () => {
    const { container } = render(
      <AnubisPresence ready speaking={false} listening={false} acting={false} />,
    );
    // The lid rig is GONE for Anubis — upper and lower lids alike.
    expect(container.querySelector('[data-testid="living-lid-left"]')).toBeNull();
    expect(container.querySelector('[data-testid="living-lid-right"]')).toBeNull();
    expect(container.querySelector('[data-testid="living-lid-bottom-left"]')).toBeNull();
    expect(container.querySelector('[data-testid="living-lid-bottom-right"]')).toBeNull();
    // At rest his eyes SHINE GOLD — one shine standing on each
    // IRIS at the sandbox's measured seat — and no bits stand
    // in his pupils yet.
    const shine = container.querySelector<HTMLElement>('[data-testid="living-eye-shine-left"]');
    expect(shine).not.toBeNull();
    expect(container.querySelector('[data-testid="living-eye-shine-right"]')).not.toBeNull();
    const shines = pupilShineRects();
    expect(shine!.style.left).toBe(`${shines.left.left}%`);
    expect(shine!.style.top).toBe(`${shines.left.top}%`);
    expect(shine!.style.width).toBe(`${shines.left.width}%`);
    expect(shine!.style.height).toBe(`${shines.left.height}%`);
    // Not at attention in this render — the shine rests low.
    expect(shine!.classList.contains("is-attention")).toBe(false);
    expect(container.querySelector('[data-testid="living-binary-eye-left"]')).toBeNull();
    const mouth = container.querySelector<HTMLElement>('[data-testid="living-mouth"]');
    expect(mouth).not.toBeNull();
    // At rest the mouth is shut — the portrait's own mouth shows.
    expect(mouth!.style.opacity).toBe("0");
  });

  it("the bits flash inside BOTH pupils on his cadence — four bits in each eye, each eye its own roll, clipped to the pupil displays — then are gone", () => {
    const { container } = render(
      <AnubisPresence ready speaking={false} listening={false} acting={false} />,
    );
    const flash = () => container.querySelector<HTMLElement>('[data-testid="living-binary-eye-left"]');
    expect(flash()).toBeNull();
    // Within twelve seconds of stage time a blink must have
    // flashed (cadence 2.3–5.6s, checked in slices so the
    // one-second flash is caught standing).
    let sawFlash = false;
    for (let i = 0; i < 240 && !sawFlash; i += 1) {
      act(() => {
        vi.advanceTimersByTime(50);
      });
      const left = flash();
      if (left) {
        sawFlash = true;
        const right = container.querySelector<HTMLElement>(
          '[data-testid="living-binary-eye-right"]',
        )!;
        // FOUR bits in each eye — the pupil-strict blink. Each
        // eye rolls its own (binaryBlink.test.ts pins the two
        // rolls apart); here each pupil must carry exactly
        // four 0/1 characters of its own.
        expect(left.textContent).toMatch(/^[01]{4}$/);
        expect(right.textContent).toMatch(/^[01]{4}$/);
        // Clipped to the PUPIL displays — the small ellipses
        // centered dead on his measured pupils, strictly
        // inside the old lid footprint, never over his skin.
        const bytes = pupilByteRects();
        expect(left.style.left).toBe(`${bytes.left.left}%`);
        expect(left.style.top).toBe(`${bytes.left.top}%`);
        expect(left.style.width).toBe(`${bytes.left.width}%`);
        expect(left.style.height).toBe(`${bytes.left.height}%`);
        expect(right.style.left).toBe(`${bytes.right.left}%`);
        // THE BITS RIDE THE GAZE (owner defect 2026-11-30): the
        // digits inside the clipped display carry a translate, so
        // the flash follows his pupil instead of standing at the
        // rest position while his eyes are looking elsewhere.
        const svg = left.querySelector("svg")!;
        expect(svg.style.transform).toMatch(/^translate\(-?[\d.]+%, -?[\d.]+%\)$/);
      }
    }
    expect(sawFlash).toBe(true);
    // And it clears — a flash, not a stuck byte. (Checked in
    // slices: an occasional double blink may flash once more
    // first — what must never happen is a byte that stays.)
    let sawClear = false;
    for (let i = 0; i < 80 && !sawClear; i += 1) {
      act(() => {
        vi.advanceTimersByTime(50);
      });
      sawClear = flash() === null;
    }
    expect(sawClear).toBe(true);
  });

  it("Anubis's mouth moves while he speaks and stills when he stops", () => {
    const { container, rerender } = render(
      <AnubisPresence ready speaking={false} listening={false} acting={false} />,
    );
    const mouth = () => container.querySelector<HTMLElement>('[data-testid="living-mouth"]')!;
    rerender(<AnubisPresence ready speaking listening={false} acting={false} />);
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(mouth().style.opacity).toBe("1");
    expect(mouth().style.transform).not.toBe("scaleY(0)");
    rerender(<AnubisPresence ready speaking={false} listening={false} acting={false} />);
    expect(mouth().style.opacity).toBe("0");
  });

  it("the Black Hatter's mouth moves while he speaks the Captain's typed words", () => {
    const { container } = render(<BlackHatterPresence inPerspective speaking />);
    const mouth = container.querySelector<HTMLElement>('[data-testid="living-mouth"]')!;
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(mouth.style.opacity).toBe("1");
    expect(mouth.style.transform).not.toBe("scaleY(0)");
    const root = container.querySelector(".black-hatter-presence")!;
    expect(root.classList.contains("black-hatter-presence--speaking")).toBe(true);
    expect(root.getAttribute("aria-label")).toContain("speaking");
  });

  it("Montu's face is alive too — eyelids over the falcon's eyes, a mouth at the beak (2026-11-22)", () => {
    const { container } = render(<MontuPresence ready />);
    const lidLeft = container.querySelector<HTMLElement>('[data-testid="living-lid-left"]');
    const lidRight = container.querySelector<HTMLElement>('[data-testid="living-lid-right"]');
    const mouth = container.querySelector<HTMLElement>('[data-testid="living-mouth"]');
    expect(lidLeft).not.toBeNull();
    expect(lidRight).not.toBeNull();
    expect(mouth).not.toBeNull();
    // The overlays sit on HIS measured features — the falcon's
    // eyes at (43.7, 40.5) / (56.3, 40.5), the beak's seam at
    // (50.0, 46.8) — not on another face's map.
    expect(lidLeft!.style.left).toBe(`${MONTU_FEATURES.leftEye.x - MONTU_FEATURES.eyeW / 2}%`);
    expect(lidLeft!.style.top).toBe(`${MONTU_FEATURES.leftEye.y - MONTU_FEATURES.eyeH / 2}%`);
    expect(lidRight!.style.left).toBe(`${MONTU_FEATURES.rightEye.x - MONTU_FEATURES.eyeW / 2}%`);
    expect(mouth!.style.left).toBe(`${MONTU_FEATURES.mouth.x - MONTU_FEATURES.mouthW / 2}%`);
    expect(mouth!.style.top).toBe(`${MONTU_FEATURES.mouth.y - MONTU_FEATURES.mouthH / 2}%`);
    // At rest the beak is shut — the portrait's own beak shows.
    expect(mouth!.style.opacity).toBe("0");
  });

  it("Montu blinks on the same cadence — he was the one frozen face (2026-11-22)", () => {
    const { container } = render(<MontuPresence ready />);
    const lid = () => container.querySelector('[data-testid="living-lid-left"]')!;
    expect(lid().classList.contains("is-closed")).toBe(false);
    let sawClosed = false;
    for (let i = 0; i < 240 && !sawClosed; i += 1) {
      act(() => {
        vi.advanceTimersByTime(50);
      });
      sawClosed = lid().classList.contains("is-closed");
    }
    expect(sawClosed).toBe(true);
  });

  it("Montu's beak moves while he speaks (2026-11-22)", () => {
    const { container } = render(<MontuPresence ready speaking />);
    const mouth = container.querySelector<HTMLElement>('[data-testid="living-mouth"]')!;
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(mouth.style.opacity).toBe("1");
    expect(container.querySelector(".montu-presence")!.classList.contains("montu-presence--speaking")).toBe(
      true,
    );
  });

  it("the Black Hatter is silent at rest — no speaking class, mouth shut", () => {
    const { container } = render(<BlackHatterPresence inPerspective speaking={false} />);
    const mouth = container.querySelector<HTMLElement>('[data-testid="living-mouth"]')!;
    expect(mouth.style.opacity).toBe("0");
    expect(
      container.querySelector(".black-hatter-presence")!.classList.contains(
        "black-hatter-presence--speaking",
      ),
    ).toBe(false);
  });
});

describe("living parity — the jaw is the portrait's own pixels (2026-11-23)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("every living face carries a jaw layer made of the portrait itself", () => {
    const renders = [
      render(<AnubisPresence ready speaking={false} listening={false} acting={false} />),
      render(<BlackHatterPresence inPerspective speaking={false} />),
      render(<MontuPresence ready />),
    ];
    for (const { container } of renders) {
      const portrait = container.querySelector<HTMLImageElement>(".living-face__portrait")!;
      const jaw = container.querySelector<HTMLImageElement>('[data-testid="living-jaw"]');
      expect(jaw).not.toBeNull();
      // The jaw is a second copy of the SAME portrait — his own
      // pixels, so the face can never drift into someone else's.
      expect(jaw!.getAttribute("src")).toBe(portrait.getAttribute("src"));
    }
  });

  it("at rest the jaw sits exactly on the portrait — invisible", () => {
    const { container } = render(
      <AnubisPresence ready speaking={false} listening={false} acting={false} />,
    );
    const jaw = container.querySelector<HTMLElement>('[data-testid="living-jaw"]')!;
    expect(jaw.style.transform).toContain("translateY(0.000%)");
  });

  it("Anubis's jaw is the sandbox's talk fix (promotion 2026-11-28): a tight patch at his mouth traveling 1.25", () => {
    // The approved sandbox geometry, pinned on his map: the
    // patch is 9 x 4.6 seated at the mouth's own y (58.9) —
    // not the old wide lower-muzzle zone — and its full-open
    // travel is exactly the sandbox's 1.25% of the face.
    expect(ANUBIS_FEATURES.jawW).toBe(9);
    expect(ANUBIS_FEATURES.jawH).toBe(4.6);
    expect(ANUBIS_FEATURES.jawY).toBe(58.9);
    expect(ANUBIS_FEATURES.jawDrop).toBe(1.25);
  });

  it("at attention, Anubis's eye-shine rises (promotion 2026-11-28)", () => {
    const { container } = render(
      <AnubisPresence ready speaking={false} listening={false} acting={false} atAttention />,
    );
    for (const side of ["left", "right"] as const) {
      const shine = container.querySelector<HTMLElement>(
        `[data-testid="living-eye-shine-${side}"]`,
      )!;
      expect(shine.classList.contains("is-attention")).toBe(true);
    }
  });

  it("while Anubis speaks, the jaw drops on the speech rhythm", () => {
    const { container } = render(<AnubisPresence ready speaking listening={false} acting={false} />);
    const jaw = container.querySelector<HTMLElement>('[data-testid="living-jaw"]')!;
    act(() => {
      vi.advanceTimersByTime(400);
    });
    const match = /translateY\(([0-9.]+)%\)/.exec(jaw.style.transform);
    expect(match).not.toBeNull();
    expect(Number(match![1])).toBeGreaterThan(0);
    // And never further than his measured jaw travel.
    expect(Number(match![1])).toBeLessThanOrEqual(ANUBIS_FEATURES.jawDrop);
  });

  it("the jaw's feather mask is centered on his own mouth, not another face's", () => {
    const { container } = render(
      <AnubisPresence ready speaking={false} listening={false} acting={false} />,
    );
    const jaw = container.querySelector<HTMLElement>('[data-testid="living-jaw"]')!;
    const mask = jaw.style.getPropertyValue("--jaw-mask");
    expect(mask).toContain(
      `at ${ANUBIS_FEATURES.mouth.x}% ${ANUBIS_FEATURES.jawY}%`,
    );
  });

  it("the mouth runs in phrases — it dips near-shut between phrases while he is still speaking", () => {
    const { container } = render(<AnubisPresence ready speaking listening={false} acting={false} />);
    const mouth = () => container.querySelector<HTMLElement>('[data-testid="living-mouth"]')!;
    let sawPhraseGap = false;
    for (let i = 0; i < 40 && !sawPhraseGap; i += 1) {
      act(() => {
        vi.advanceTimersByTime(105);
      });
      const scale = /scaleY\(([0-9.]+)\)/.exec(mouth().style.transform);
      // A phrase gap: near-shut (≤0.05) but still visibly speaking
      // (opacity 1) — the breath between phrases, not silence.
      if (scale && Number(scale[1]) <= 0.05 && mouth().style.opacity === "1") {
        sawPhraseGap = true;
      }
    }
    expect(sawPhraseGap).toBe(true);
  });
});

describe("speakingMsForText — the Hatter's line length", () => {
  it("silence for no words, a floor for short lines, a ceiling for long ones", () => {
    expect(speakingMsForText("")).toBe(0);
    expect(speakingMsForText("   ")).toBe(0);
    expect(speakingMsForText("Osiris")).toBe(1300);
    const tenWords = "one two three four five six seven eight nine ten";
    expect(speakingMsForText(tenWords)).toBe(700 + 10 * 340);
    const page = Array.from({ length: 200 }, () => "word").join(" ");
    expect(speakingMsForText(page)).toBe(9000);
  });
});
