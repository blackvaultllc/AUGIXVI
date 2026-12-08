import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  SANDBOX_BINARY,
  SANDBOX_CODE_WORDS,
  SANDBOX_CREED,
  SANDBOX_DENSITY,
  SANDBOX_FONT_SIZE,
  SANDBOX_GLYPHS,
  SANDBOX_GOLD,
  SANDBOX_KATAKANA,
  SANDBOX_RED,
  SANDBOX_RED_SHARE,
  SANDBOX_SPEED_LEVEL,
  SANDBOX_SPEED_STEPS,
  RAIN_PHONE_PAINT_MS,
  makeSandboxColumn,
  pickSandboxToken,
  rainDprCap,
  rainPhoneTrim,
  sandboxColumnGlyphs,
  sandboxGlyph,
  stepSandboxColumn,
} from "@/avatar/sandboxRain";
import { SandboxRain } from "@/avatar/SandboxRain";

/**
 * THE SANDBOX MATRIX LAW (owner order 2026-12-07 13:17 CST):
 * the Matrix of the construct is the rain he approved in the
 * Matrix Rain Sandbox — gold and red streams, katakana and
 * binary glyphs, his code spelling down the streams — standing
 * as the login background, the stage background, and the rain
 * inside the Command Deck's Osiris box. These pins hold the
 * port to the sandbox's own values.
 */

/** A deterministic rng: hands back the given values in a ring. */
function ringRng(values: number[]): () => number {
  let i = 0;
  return () => values[i++ % values.length]!;
}

describe("the sandbox rain — the sandbox's own values", () => {
  it("the glyph set is the sandbox's: katakana + binary, binary weighted double", () => {
    expect(SANDBOX_GLYPHS).toBe(SANDBOX_KATAKANA + SANDBOX_BINARY + SANDBOX_BINARY);
    expect(SANDBOX_BINARY).toBe("01010100110101");
    for (const glyph of SANDBOX_GLYPHS) {
      expect(SANDBOX_KATAKANA.includes(glyph) || glyph === "0" || glyph === "1").toBe(true);
    }
    expect(sandboxGlyph(() => 0)).toBe(SANDBOX_GLYPHS.charAt(0));
  });

  it("the palettes are the sandbox's: gold leads, red the accent at 38%", () => {
    expect(SANDBOX_GOLD).toEqual({ body: "255, 190, 10", head: "255, 244, 190" });
    expect(SANDBOX_RED).toEqual({ body: "255, 45, 45", head: "255, 210, 200" });
    expect(SANDBOX_RED_SHARE).toBe(0.38);
    expect(SANDBOX_FONT_SIZE).toBe(12);
    expect(SANDBOX_DENSITY).toBe(0.7);
    expect(SANDBOX_SPEED_STEPS[SANDBOX_SPEED_LEVEL]).toBe(1.1);
  });

  it("his code rides the streams: the sandbox's words and the creed", () => {
    expect(SANDBOX_CODE_WORDS).toContain("OSIRIS");
    expect(SANDBOX_CODE_WORDS).toContain("KING ZERO");
    expect(SANDBOX_CODE_WORDS).toContain("IEM");
    expect(SANDBOX_CREED).toBe("TIME IS EVERYTHING AND EVERYTHING IS TIME");
  });

  it("token picking follows the sandbox's chances: most streams plain, some worded, few the creed", () => {
    // rng >= 0.34 on the first roll: no token.
    expect(pickSandboxToken(ringRng([0.9]))).toBeNull();
    // First roll under 0.34, second under 0.14: the creed.
    expect(pickSandboxToken(ringRng([0.2, 0.05]))).toBe(SANDBOX_CREED);
    // First roll under 0.34, second over 0.14, third picks the word.
    expect(pickSandboxToken(ringRng([0.2, 0.5, 0]))).toBe(SANDBOX_CODE_WORDS[0]);
  });

  it("a word stream spells its word down the column, letter by letter as it falls", () => {
    const column = makeSandboxColumn(0, ringRng([0.5]));
    column.token = "IEM";
    column.tokPos = 0;
    column.lastRow = -9999;
    const first = sandboxColumnGlyphs(column, 0, ringRng([0.5]));
    expect(first.head).toBe("E"); // tokPos advanced to 1 on the new row: I<-E... head is the current letter
    expect(first.body).toBe("I");
    expect(first.body2).toBe("M");
    // Same row again: the spelling does not advance.
    const same = sandboxColumnGlyphs(column, 0, ringRng([0.5]));
    expect(same.head).toBe("E");
    // The next row advances one more letter.
    const next = sandboxColumnGlyphs(column, 1, ringRng([0.5]));
    expect(next.head).toBe("M");
    expect(next.body).toBe("E");
  });

  it("a plain stream's glyphs all come from the sandbox set", () => {
    const column = makeSandboxColumn(0, ringRng([0.5]));
    column.token = null;
    const glyphs = sandboxColumnGlyphs(column, 0, ringRng([0.13, 0.57, 0.91]));
    for (const glyph of [glyphs.head, glyphs.body, glyphs.body2]) {
      expect(SANDBOX_GLYPHS.includes(glyph)).toBe(true);
    }
  });

  it("a stream that falls past the bottom is reborn at the top with a fresh roll", () => {
    const column = makeSandboxColumn(0, ringRng([0.5]));
    column.y = 100; // far below a 100px surface at fontSize 34
    stepSandboxColumn(column, 1, 100, 34, ringRng([0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.99]));
    expect(column.y).toBeLessThanOrEqual(0);
    expect(column.tokPos).toBe(0);
    expect(column.lastRow).toBe(-9999);
  });
});

describe("the sandbox rain — the component", () => {
  it("renders one canvas in a rain root; the landing rain keeps the front door's weave marker and the full-cover mark", () => {
    const { container } = render(<SandboxRain surface="outside" variant="page" weave />);
    const root = container.querySelector(".sandbox-rain");
    expect(root).not.toBeNull();
    expect(root!.classList.contains("sandbox-rain--page")).toBe(true);
    expect(root!.getAttribute("data-weave")).toBe("true");
    expect(root!.getAttribute("data-full-cover")).toBe("true");
    expect(container.querySelector("canvas.sandbox-rain__canvas")).not.toBeNull();
    expect(container.textContent?.trim()).toBe("");
  });

  it("the same rain without the weave marker is the plain rain — the cover belongs to the front alone", () => {
    const { container } = render(<SandboxRain surface="outside" variant="page" />);
    const root = container.querySelector(".sandbox-rain");
    expect(root!.getAttribute("data-weave")).toBeNull();
  });

  it("the inside rain wears no weave marker — the cover belongs to the front alone", () => {
    const { container } = render(<SandboxRain surface="inside" variant="stage" />);
    const root = container.querySelector(".sandbox-rain");
    expect(root).not.toBeNull();
    expect(root!.getAttribute("data-weave")).toBeNull();
    expect(root!.getAttribute("data-rain-surface")).toBe("inside");
  });
});

describe("the sandbox rain — where it stands (owner order 2026-12-07)", () => {
  const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

  it("the login stands on it", () => {
    const gate = read("src/avatar/OperatorGate.tsx");
    expect(gate).toContain('<SandboxRain surface="outside" variant="page" weave={weave} />');
  });

  it("the stage stands on it", () => {
    const stage = read("src/avatar/AvatarStage.tsx");
    expect(stage).toContain('<SandboxRain surface="inside" variant="stage" />');
  });

  it("the Office stands on it", () => {
    const office = read("src/avatar/CaptainsOffice.tsx");
    expect(office).toContain('<SandboxRain surface="inside" variant="fill" />');
  });

  it("the Deck's Osiris box rains inside, behind him — and the Matrix window is the same rain", () => {
    const deck = read("src/avatar/CommandDeckView.tsx");
    expect(deck).toContain("office-command-deck__core-rain");
    expect(deck).toContain('<SandboxRain surface="inside" variant="fill" fontSize={15} />');
    expect(deck).toContain('<SandboxRain surface="inside" variant="fill" fontSize={14} />');
    expect(deck).not.toContain("OsirisMatrixLining");
  });
});

describe("the sandbox rain — the phone trim (owner order 2026-12-08)", () => {
  it("the trim is phone-scoped: phone widths, or a coarse pointer at tablet width", () => {
    expect(rainPhoneTrim(390, false)).toBe(true);
    expect(rainPhoneTrim(820, false)).toBe(true);
    expect(rainPhoneTrim(821, false)).toBe(false);
    expect(rainPhoneTrim(1024, true)).toBe(true);
    expect(rainPhoneTrim(1024, false)).toBe(false);
    expect(rainPhoneTrim(1440, true)).toBe(false);
  });

  it("under the trim the canvas backs at device pixels 1:1; the desktop keeps its sharpness", () => {
    expect(rainDprCap(true)).toBe(1);
    expect(rainDprCap(false)).toBe(2);
  });

  it("the phone paint cadence is a steady ~30 a second — the rain's design untouched", () => {
    expect(RAIN_PHONE_PAINT_MS).toBe(33);
    // The design values the trim must never reach:
    expect(SANDBOX_FONT_SIZE).toBe(12);
    expect(SANDBOX_DENSITY).toBe(0.7);
  });
});
