/**
 * THE WORD BOX LAW (owner order 2026-12-06): the speech bubble
 * beside the speaking god is OFF the stage by default. The
 * operator toggles it from the chat box — "/wordbox on" brings
 * it back, "/wordbox off" hides it — and the choice persists
 * with his other stage settings (speechBubble.ts). The bubble
 * component and its speaking-state rule stand untouched; only
 * the stage render is governed.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { loadWordBox, saveWordBox, WORD_BOX_KEY } from "@/avatar/speechBubble";
import { SLASH_COMMANDS } from "@/avatar/command/slashCommands";

describe("the word box preference", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("defaults OFF with nothing saved", () => {
    expect(loadWordBox()).toBe(false);
  });

  it("persists the operator's choice across reloads", () => {
    saveWordBox(true);
    expect(localStorage.getItem(WORD_BOX_KEY)).toBe("on");
    expect(loadWordBox()).toBe(true);
    saveWordBox(false);
    expect(localStorage.getItem(WORD_BOX_KEY)).toBe("off");
    expect(loadWordBox()).toBe(false);
  });
});

describe("the word box on the stage", () => {
  const stage = readFileSync(
    resolve(process.cwd(), "src/avatar/AvatarStage.tsx"),
    "utf8",
  );

  it("the bubble render is gated on the word box switch", () => {
    const gate = stage.indexOf("wordBoxOn &&");
    const render = stage.indexOf("<SpeechBubble");
    expect(gate).toBeGreaterThan(-1);
    expect(render).toBeGreaterThan(gate);
  });

  it("the chat box carries the /wordbox on and /wordbox off commands", () => {
    expect(stage).toContain("/wordbox");
    expect(stage).toContain("saveWordBox(true)");
    expect(stage).toContain("saveWordBox(false)");
  });

  it("both commands stand in the universal catalog — nothing hidden", () => {
    const forms = SLASH_COMMANDS.map((c) => c.command);
    expect(forms).toContain("/wordbox on");
    expect(forms).toContain("/wordbox off");
  });
});
