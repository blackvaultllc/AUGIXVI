/**
 * ACTION COMMANDS (owner orders 2026-12-07, Part F): the
 * construct DOES — "Open a browser. Open YouTube." opens
 * its own views; "Go play Michael Jackson Thriller" searches
 * YouTube and plays the top result; "put it away" closes
 * the view. These tests pin the parsing (typed or spoken —
 * both arrive as the same command text), the report lines,
 * and the standing constraints: actions only on his command
 * (a line naming no action parses to null and stays with
 * the ordinary command chain), and Osiris's voice untouched
 * (this work adds words he says, never a voice change).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  closeReport,
  openBrowserReport,
  openYouTubeReport,
  parseActionCommand,
  parsePlayCommand,
  playReport,
  searchReport,
  securityRecordReport,
} from "../avatar/actionCommands";

describe("open a browser / open a site", () => {
  it("a bare browser opens with no page claimed", () => {
    expect(parseActionCommand("Open a browser.")).toEqual({
      kind: "open-browser",
      url: null,
      name: "the web",
    });
    expect(parseActionCommand("open the browser")).toEqual({
      kind: "open-browser",
      url: null,
      name: "the web",
    });
  });

  it("a named site opens at its address", () => {
    expect(parseActionCommand("open wikipedia")).toEqual({
      kind: "open-browser",
      url: "https://en.wikipedia.org",
      name: "Wikipedia",
    });
    expect(parseActionCommand("open google")).toEqual({
      kind: "open-browser",
      url: "https://www.google.com",
      name: "Google",
    });
  });

  it("an addressed site opens at the address as given", () => {
    expect(parseActionCommand("open example.com")).toEqual({
      kind: "open-browser",
      url: "https://example.com",
      name: "example.com",
    });
    expect(parseActionCommand("open https://news.ycombinator.com"))?.toMatchObject({
      kind: "open-browser",
      url: "https://news.ycombinator.com",
    });
  });

  it("YouTube is NOT the browser's — its view is the Player (the stage's standing road)", () => {
    expect(parseActionCommand("open youtube")).toBeNull();
    expect(parseActionCommand("open the player")).toBeNull();
  });
});

describe("search and play", () => {
  it("search youtube for X names the search", () => {
    expect(parseActionCommand("search youtube for Michael Jackson Thriller")).toEqual({
      kind: "search-youtube",
      query: "michael jackson thriller",
    });
    expect(parseActionCommand("search for lofi beats on youtube")).toEqual({
      kind: "search-youtube",
      query: "lofi beats",
    });
  });

  it("the play road takes his phrasings — play, go play, put on, open player X", () => {
    expect(parsePlayCommand("play Michael Jackson Thriller")).toBe("Michael Jackson Thriller");
    expect(parsePlayCommand("Go play Michael Jackson Thriller")).toBe("Michael Jackson Thriller");
    expect(parsePlayCommand("put on some jazz")).toBe("jazz");
    expect(parsePlayCommand("open player https://youtu.be/dQw4w9WgXcQ")).toBe(
      "https://youtu.be/dQw4w9WgXcQ",
    );
    expect(parsePlayCommand("youtube lofi beats")).toBe("lofi beats");
    expect(parsePlayCommand("what is the weather")).toBeNull();
  });
});

describe("put it away", () => {
  it("close names its view; the bare forms take any", () => {
    expect(parseActionCommand("close the player")).toEqual({ kind: "close-view", target: "player" });
    expect(parseActionCommand("close youtube")).toEqual({ kind: "close-view", target: "player" });
    expect(parseActionCommand("close the browser")).toEqual({ kind: "close-view", target: "browser" });
    expect(parseActionCommand("put it away")).toEqual({ kind: "close-view", target: "any" });
    expect(parseActionCommand("put the player away")).toEqual({ kind: "close-view", target: "player" });
  });
});

describe("no action named — the ordinary chain keeps the line", () => {
  it("plain talk parses to null", () => {
    expect(parseActionCommand("how are you today")).toBeNull();
    expect(parseActionCommand("open the notepad")).toBeNull();
    expect(parseActionCommand("tell me about the browser")).toBeNull();
    expect(parseActionCommand("")).toBeNull();
  });
});

describe("the report lines — what he says he did", () => {
  it("playing: a name plays the top result; a link plays directly", () => {
    expect(playReport("Michael Jackson Thriller", false)).toBe(
      "Playing the top result for “Michael Jackson Thriller” on YouTube.",
    );
    expect(playReport("https://youtu.be/dQw4w9WgXcQ", true)).toBe("Playing your link on YouTube.");
  });

  it("search, open, and close all report plainly — and a failed close says so", () => {
    expect(searchReport("lofi beats")).toContain("Searching YouTube for “lofi beats”");
    expect(openBrowserReport("Wikipedia")).toContain("Wikipedia stands in it");
    expect(openBrowserReport("the web")).toContain("The browser is up");
    expect(openYouTubeReport()).toContain("YouTube is up");
    expect(closeReport("The player")).toBe("The player is put away.");
    expect(closeReport(null)).toBe("Nothing is open to put away.");
  });
});

describe("security record — the typed stop-safety trigger (owner order 2026-12-07)", () => {
  it("the exact command and its standing forms parse to the trigger", () => {
    expect(parseActionCommand("security record")).toEqual({ kind: "security-record" });
    expect(parseActionCommand("Security record.")).toEqual({ kind: "security-record" });
    expect(parseActionCommand("start security record")).toEqual({ kind: "security-record" });
    expect(parseActionCommand("start the security recording")).toEqual({ kind: "security-record" });
    expect(parseActionCommand("montu security record")).toEqual({ kind: "security-record" });
    expect(parseActionCommand("Montu, start the security record")).toEqual({
      kind: "security-record",
    });
    expect(parseActionCommand("security record now")).toEqual({ kind: "security-record" });
  });

  it("a line that merely mentions a security record starts nothing", () => {
    expect(parseActionCommand("tell me about the security record")).toBeNull();
    expect(parseActionCommand("what is a security record")).toBeNull();
    expect(parseActionCommand("show me the security records")).toBeNull();
    expect(parseActionCommand("the security record from last night was clear")).toBeNull();
  });

  it("the report line never claims a recording the gates did not pass", () => {
    const line = securityRecordReport();
    expect(line).toContain("Stop Safety window is up");
    expect(line).toContain("hearing is armed");
    expect(line).not.toMatch(/recording (has begun|is on|started)/i);
  });

  it("the stage routes the trigger to the Stop Safety window with the intent", () => {
    const stage = readFileSync(resolve(process.cwd(), "src/avatar/AvatarStage.tsx"), "utf8");
    expect(stage).toContain('action.kind === "security-record"');
    expect(stage).toContain("setStopSafetyAutoStart(true)");
    expect(stage).toContain("autoStart={stopSafetyAutoStart}");
  });
});

describe("the standing constraints", () => {
  it("the views ride the FloatingWindow base — the Part B presentation stands for them", () => {
    const windows = readFileSync(resolve(process.cwd(), "src/avatar/windows/windows.tsx"), "utf8");
    expect(windows).toContain("export function BrowserWindow");
    const browserAt = windows.indexOf("export function BrowserWindow");
    expect(windows.slice(browserAt, browserAt + 3000)).toContain('id="browser"');
    expect(windows.slice(browserAt, browserAt + 3000)).toContain("FloatingWindow");
    // The refusal honesty stands in the window itself.
    expect(windows.slice(browserAt, browserAt + 4000)).toContain("refuse to stand inside another page");
  });

  it("the stage wires the actions on the command path, and the voice config is untouched", () => {
    const stage = readFileSync(resolve(process.cwd(), "src/avatar/AvatarStage.tsx"), "utf8");
    expect(stage).toContain("parseActionCommand(commandText)");
    expect(stage).toContain("parsePlayCommand(commandText)");
    expect(stage).toContain('openWindow("browser")');
    const actions = readFileSync(resolve(process.cwd(), "src/avatar/actionCommands.ts"), "utf8");
    // No voice module is imported or named by the action work:
    // Osiris's voice does not change (owner order 2026-12-07).
    expect(actions).not.toMatch(/speechVoice|piper|voiceOut|elevenlabs/i);
    const piper = readFileSync(resolve(process.cwd(), "src/avatar/piper.server.ts"), "utf8");
    expect(piper).toContain("en_US-joe-medium");
  });
});
