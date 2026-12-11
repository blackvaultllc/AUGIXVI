import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * THE MUSIC KEY, THE HIDE KEY, AND THE FIT PASS (owner field
 * reports 2026-12-11 ~02:46–02:48 CST, from his phone on the
 * live build):
 *  - "There's no button to control the music to turn it off
 *    or mute" — a visible music key now stands in the stage's
 *    icon row, its state readable at a glance.
 *  - "I want to be able to hide everything on the screen and
 *    just talk to him directly with no keyboard or nothing" —
 *    the hide key beside it: one tap, every control gone,
 *    Osiris alone in the rain, conversation raised; one tap
 *    anywhere brings everything back as it was.
 *  - "make the stuff fit properly" — at phone widths the
 *    six-key row wraps to two right-aligned rows of three so
 *    it can never run under the voice cluster again (the
 *    overflow-audit rig's measurements stand in the CSS
 *    comment in phone-fix-pass.css).
 */
const stageSource = readFileSync(
  path.join(process.cwd(), "src/avatar/AvatarStage.tsx"),
  "utf8",
);
const medallionSource = readFileSync(
  path.join(process.cwd(), "src/avatar/OsirisSeatMedallion.tsx"),
  "utf8",
);
const phoneFixCss = readFileSync(
  path.join(process.cwd(), "src/avatar/phone-fix-pass.css"),
  "utf8",
);

describe("the music key — visible in the icon row, state at a glance", () => {
  it("stands in the stage's top bar, wired to the standing focus-sound toggle", () => {
    expect(stageSource).toContain("stage-top-bar__music");
    expect(stageSource).toContain("onClick={toggleFocusSound}");
  });

  it("reads its state at a glance: pressed state set, sounding vs crossed speaker", () => {
    expect(stageSource).toContain("aria-pressed={focusSoundOn}");
    expect(stageSource).toContain('stage-top-bar__music${focusSoundOn ? " is-on" : ""}');
    expect(stageSource).toContain("<Volume2");
    expect(stageSource).toContain("<VolumeX");
  });

  it("the menu switch stands as it was — the stage key is the control of record, not a replacement", () => {
    expect(stageSource).toContain("onToggleFocusSound={toggleFocusSound}");
    expect(medallionSource).toContain("onToggleFocusSound");
  });
});

describe("talk only — the clean screen with Osiris standing in it", () => {
  it("the hide key stands in the icon row beside the music key, findable before hiding", () => {
    const musicAt = stageSource.indexOf("stage-top-bar__music");
    const hideAt = stageSource.indexOf("stage-top-bar__hide");
    expect(musicAt).toBeGreaterThan(-1);
    expect(hideAt).toBeGreaterThan(musicAt);
    expect(stageSource).toContain("onClick={enterTalkOnly}");
  });

  it("hiding raises the conversation when it stands off, and remembers the state he had", () => {
    expect(stageSource).toContain("talkOnlyPriorConversationRef");
    expect(stageSource).toContain(
      "if (!conversationOnRef.current) setConversationMode(true);",
    );
    expect(stageSource).toContain(
      "talkOnlyPriorConversationRef.current === false && conversationOnRef.current",
    );
  });

  it("one plain tap on the stage is the way back — no corner tricks", () => {
    expect(stageSource).toContain("onClick={handleStageTap}");
    expect(stageSource).toContain("exitTalkOnly()");
  });

  it("the seat STANDS under the clean screen now — the medallion is handed its bare-face form", () => {
    expect(stageSource).toContain("chromeHidden={clearScreen}");
    // The seat's render gate no longer carries the clear-screen veto.
    expect(stageSource).toContain(
      "{worldScreen === \"live\" &&\n        !captainsOfficeOpen &&\n        !councilOsirisPop.shown &&\n        helperGod !== \"osiris\" && (",
    );
  });

  it("the medallion renders its face alone while chrome is hidden — no bar, no menu", () => {
    expect(medallionSource).toContain("chromeHidden = false");
    expect(medallionSource).toContain("osiris-medallion--bare");
    expect(medallionSource).toContain("!chromeHidden && menuOpen");
    expect(medallionSource).toContain("!chromeHidden && !barFolded");
  });

  it("the icon row itself hides while talk-only stands", () => {
    expect(stageSource).toContain("{!clearScreen && (\n      <div className=\"stage-top-bar\">");
  });

  it("while the conversation sleeps, the seat is not handed a listening face", () => {
    expect(stageSource).toContain("voiceListening={voiceListening && !conversationSleeping}");
  });
});

describe("the fit pass — the six-key row can never run under the cluster at phone widths", () => {
  it("the phone law wraps the top bar and caps its measure", () => {
    const fitBlock = phoneFixCss.slice(phoneFixCss.indexOf("FIT PASS"));
    expect(fitBlock).toContain("@media (max-width: 700px)");
    expect(fitBlock).toContain("flex-wrap: wrap");
    expect(fitBlock).toContain("justify-content: flex-end");
    expect(fitBlock).toContain("max-width: 10.5rem");
  });

  it("the status panel steps down below the taller wrapped row", () => {
    const fitBlock = phoneFixCss.slice(phoneFixCss.indexOf("FIT PASS"));
    expect(fitBlock).toContain(".avatar-status-panel");
    expect(fitBlock).toContain("top: 6.5rem");
  });
});
