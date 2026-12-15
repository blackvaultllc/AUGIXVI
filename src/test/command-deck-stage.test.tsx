import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StageDeckFrame } from "@/avatar/StageDeckFrame";
import { PRESENCE_ASSETS } from "@/avatar/presenceState";
import {
  SPEAKING_FRAME_HEIGHT,
  SPEAKING_FRAME_WIDTH,
  SPEAKING_SHEET_URLS,
  speakingFrameSource,
} from "@/avatar/mattedSpeaking";

/**
 * THE COMMAND DECK STAGE (owner order 2026-12-11 ~10:00 CST):
 * the stage takes his dashboard format — tiles, meters, a
 * warnings panel, and the core well around Osiris's box —
 * and his clips are cut out of their black so the Matrix
 * falls inside the box behind him. These pins hold: the
 * frame carries the stage's real values only, the matted
 * assets exist and are the ones the presence record names,
 * the sheet geometry maps every speaking frame, and the
 * original clips stand untouched (the matting changed the
 * ground, never the picture).
 */

const root = process.cwd();

describe("the deck frame — the stage's own facts, in his format", () => {
  it("renders the six standing tiles with the values it is handed", () => {
    const { container } = render(
      <StageDeckFrame
        status="SPEAKING"
        intensity="STRONG"
        core="NOT CONFIGURED"
        phoneBrain="READY"
        fps={60}
        particles={42000}
        level={0.5}
        sensors={{ camera: true, mic: true, hands: false }}
        stance="field"
        warnings={[]}
      />,
    );
    const tiles = container.querySelectorAll(".stage-deck__tile");
    expect(tiles).toHaveLength(6);
    const text = container.textContent ?? "";
    expect(text).toContain("SPEAKING");
    expect(text).toContain("NOT CONFIGURED");
    expect(text).toContain("STRONG");
    expect(text).toContain("FIELD");
    expect(text).toContain("K30 — CENTER CORE");
    expect(text).toContain("System Meters");
    expect(text).toContain("60 FPS");
    expect(text).toContain("No warnings — the board stands in balance.");
  });

  it("warnings stand in red only when the stage's flags raise them", () => {
    const { container } = render(
      <StageDeckFrame
        status="IDLE · OFFLINE"
        intensity="CALM"
        core="LINKED"
        phoneBrain="READY"
        fps={58}
        particles={1000}
        level={0}
        sensors={null}
        stance="seat"
        warnings={["BRAIN OFFLINE — the retry stands on this stage."]}
      />,
    );
    expect(container.querySelector(".stage-deck__warnings")?.className).toContain("has-warnings");
    expect(container.textContent).toContain("BRAIN OFFLINE");
    expect(container.textContent).not.toContain("stands in balance");
  });

  it("the chart draws one bar per sample of the voice's recent past", () => {
    const { container } = render(
      <StageDeckFrame
        status="IDLE"
        intensity="CALM"
        core="LINKED"
        phoneBrain="READY"
        fps={60}
        particles={0}
        level={0}
        sensors={null}
        stance="watch"
        warnings={[]}
      />,
    );
    expect(container.querySelectorAll(".stage-deck__chart-bar")).toHaveLength(28);
    expect(container.textContent).toContain("WATCH");
  });

  it("the stage renders the frame with its own standing values, beside the seat", () => {
    const stage = readFileSync(resolve(root, "src/avatar/AvatarStage.tsx"), "utf8");
    expect(stage).toContain("<StageDeckFrame");
    expect(stage).toContain("stageStatusLabel(state, earState)");
    expect(stage).toContain("coreStatusLabel(coreStatus)");
    expect(stage).toContain("stance={osirisStance}");
    expect(stage).toContain('import "./command-deck-stage.css";');
  });
});

describe("K30 restored — the seat stands in the Matrix, no black ground (owner order 2026-12-14 ~19:07 EST, superseding the shadow figure of 16:09 CST)", () => {
  it("every presence kind names the restored form's own matted image, and the file stands on disk", () => {
    for (const kind of Object.keys(PRESENCE_ASSETS) as Array<keyof typeof PRESENCE_ASSETS>) {
      const image = PRESENCE_ASSETS[kind].image;
      // K30 RESTORED: the seat's presented figure is the
      // ORIGINAL form again, from the preserved set in
      // public/augie-presence/ — matted, so the live rain
      // shows through (the no-black-ground law of 16:09 CST
      // stands). The shadow and symbol sets stand whole on
      // disk beside it, set aside, never deleted.
      expect(image).toMatch(/^\/augie-presence\/matted\/.+\.webp$/);
      expect(existsSync(resolve(root, `public${image}`)), image).toBe(true);
      // The form's own clip stands beside it.
      expect(existsSync(resolve(root, `public${PRESENCE_ASSETS[kind].video}`))).toBe(true);
      // The set-aside sets stand whole.
      expect(existsSync(resolve(root, "public/seat-shadow-presence/standing.webp"))).toBe(true);
    }
  });

  it("the speaking sheets stand on disk, five of them", () => {
    expect(SPEAKING_SHEET_URLS).toHaveLength(5);
    for (const url of SPEAKING_SHEET_URLS) {
      expect(existsSync(resolve(root, `public${url}`)), url).toBe(true);
    }
  });

  it("the sheet geometry maps all 250 frames inside their sheets", () => {
    for (let frame = 0; frame < 250; frame++) {
      const { sheet, sx, sy } = speakingFrameSource(frame);
      expect(sheet).toBe(Math.floor(frame / 50));
      expect(sx).toBeGreaterThanOrEqual(0);
      expect(sx + SPEAKING_FRAME_WIDTH).toBeLessThanOrEqual(10 * SPEAKING_FRAME_WIDTH);
      expect(sy).toBeGreaterThanOrEqual(0);
      expect(sy + SPEAKING_FRAME_HEIGHT).toBeLessThanOrEqual(5 * SPEAKING_FRAME_HEIGHT);
    }
    expect(speakingFrameSource(0)).toEqual({ sheet: 0, sx: 0, sy: 0 });
    expect(speakingFrameSource(249).sheet).toBe(4);
  });

  it("on the stage his face's ground is the rain itself — transparent, never a rebuilt black box", () => {
    const css = readFileSync(resolve(root, "src/avatar/command-deck-stage.css"), "utf8");
    expect(css).toContain(".avatar-stage .augie-presence");
    expect(css).toContain("background: transparent");
    // The deck frame's own law: chrome only, no pointer reach.
    expect(css).toContain("pointer-events: none");
    expect(css).toContain(".stage-deck__core-plate");
  });

  it("the presence renders the matted media — no video element stands in the face", () => {
    const source = readFileSync(resolve(root, "src/avatar/AugiePresence.tsx"), "utf8");
    expect(source).toContain("augie-presence__image");
    expect(source).toContain("augie-presence__canvas");
    expect(source).not.toContain("<video");
    expect(source).toContain("speakingFrameSource");
    expect(source).toContain("planSpeechSync");
  });
});
