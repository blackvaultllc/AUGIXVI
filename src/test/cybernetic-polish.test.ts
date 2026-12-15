import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * THE CYBERNETIC EGYPTIAN POLISH (owner order 2026-12-11
 * ~09:54 CST): the menus were "not balanced, hard to see";
 * the windows "very dark and transparent — they need to
 * stick out more, more cybernetic... the things that don't
 * have any elements in it, just information, need to look
 * better." The polish is ONE late layer —
 * src/avatar/cybernetic-polish.css, imported in AvatarStage
 * after phone-fix-pass.css — that gives every stage surface
 * a near-solid ground and a defined gold frame, and gives
 * the status panel the ground it never had. Dress only:
 * these pins hold the layer's law (grounds, frames, the
 * import's place) so a later pass cannot quietly thin a
 * surface back into the rain.
 */

const polish = readFileSync(
  resolve(__dirname, "../avatar/cybernetic-polish.css"),
  "utf8",
);
const stage = readFileSync(
  resolve(__dirname, "../avatar/AvatarStage.tsx"),
  "utf8",
);

function block(selector: string): string {
  const at = polish.indexOf(selector);
  expect(at, `selector ${selector} stands in the polish layer`).toBeGreaterThan(-1);
  const open = polish.indexOf("{", at);
  const close = polish.indexOf("}", open);
  return polish.slice(open, close);
}

describe("the cybernetic Egyptian polish layer", () => {
  it("stands imported in the stage after the phone-fix pass, so its dress wins the cascade", () => {
    const phoneFix = stage.indexOf('import "./phone-fix-pass.css";');
    const polishImport = stage.indexOf('import "./cybernetic-polish.css";');
    expect(phoneFix).toBeGreaterThan(-1);
    expect(polishImport).toBeGreaterThan(phoneFix);
  });

  it("the voice cluster stands at 95% on a defined gold frame", () => {
    const b = block(".avatar-stage .voice-cluster");
    expect(b).toContain("background: rgb(0 0 0 / 95%)");
    expect(b).toContain("border-color: rgb(255 217 77 / 78%)");
  });

  it("the status panel finally carries its own ground and frame", () => {
    const b = block(".avatar-stage .avatar-status-panel");
    expect(b).toContain("background: rgb(5 6 4 / 96%)");
    expect(b).toContain("border: 1px solid rgb(255 217 77 / 60%)");
  });

  it("the panel's clusters stand full-width on the panel's ground, undimmed", () => {
    const b = block(".avatar-stage .avatar-status-panel div.avatar-hud");
    expect(b).toContain("width: 100%");
    expect(b).toContain("background: transparent");
    expect(b).toContain("opacity: 1");
  });

  it("floating windows stand at 97% warm black under a defined gold frame", () => {
    const b = block(".avatar-stage .floating-window");
    expect(b).toContain("background: rgb(7 6 3 / 97%)");
    expect(b).toContain("border-color: rgb(212 175 55 / 62%)");
  });

  it("the window header stands as a plate with a circuit trace along its edge", () => {
    const b = block(".avatar-stage .floating-window__bar");
    expect(b).toContain("rgb(255 217 77 / 40%)");
    expect(b).toContain("#0a0906");
    expect(block(".avatar-stage .floating-window__title")).toContain("color: #ffd94d");
  });

  it("plain information inside the windows gets a readable measure", () => {
    expect(block(".avatar-stage .floating-window__body")).toContain("line-height: 1.55");
  });

  it("the quick menu's frame sharpens and its group heads stand as ruled plates", () => {
    expect(block(".avatar-stage .stage-quick-menu__panel")).toContain(
      "border-color: rgb(255 217 77 / 62%)",
    );
    const head = block(".avatar-stage .stage-quick-menu__group-head");
    expect(head).toContain("border-bottom: 1px solid rgb(255 217 77 / 28%)");
    expect(head).toContain("text-transform: uppercase");
  });

  it("Osiris's menu and abilities stand at 97%, the ability rows lifted off the bleed", () => {
    expect(block(".avatar-stage .osiris-medallion__menu")).toContain(
      "background: rgb(6 6 4 / 97%)",
    );
    expect(block(".avatar-stage .osiris-medallion__abilities")).toContain(
      "background: rgb(4 4 3 / 97%)",
    );
    expect(block(".avatar-stage .osiris-medallion__ability")).toContain(
      "background: rgb(14 12 5 / 92%)",
    );
  });

  it("the medallion menu, the slash ledger, and his bar carry the same dress", () => {
    expect(block(".avatar-stage .medallion-menu__panel")).toContain(
      "background: rgb(5 6 4 / 97%)",
    );
    expect(block(".avatar-stage .avatar-command-box__menu")).toContain(
      "background: rgb(7 6 3 / 98%)",
    );
    const bar = block(".avatar-stage .osiris-medallion__bar");
    // THE DESK IS TRANSPARENT (owner order 2026-12-14
    // ~21:43 EST): the bar band carries no table surface —
    // the matrix shows through; the controls keep their own
    // small backings in the base sheets.
    expect(bar).toContain("background: transparent");
    expect(bar).toContain("border-color: transparent");
  });

  it("the layer moves no measured box: no position, inset, or height anywhere", () => {
    // Dress only — the fit law's measured boxes (fbc7955) are
    // not this layer's to move. The one width in the file is
    // the status rows' 100% fill of the panel they already
    // stand in — the panel's own box does not change.
    expect(polish).not.toMatch(/(^|[;{]\s*)(height|position|inset|top|left|right|bottom)\s*:/m);
    const widths = polish.match(/(^|[;{]\s*)width\s*:[^;]+;/gm) ?? [];
    expect(widths).toHaveLength(1);
    expect(widths[0]).toContain("width: 100%");
  });
});
