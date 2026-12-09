import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MAAT_STACK, MaatPresence } from "../avatar/MaatPresence";

/**
 * HER SEAT STACK (owner field report 2026-12-09 ~08:24 CST:
 * "small little bufferings in between" her movements on his
 * computer — the single-img remount swap blanked her for
 * 17–50ms on a clip's first showing). His seat keeps every
 * clip resident and swaps by visibility; these pins hold
 * the shape: the whole stack mounted, exactly one clip
 * active and visible, the play-once law on the stack
 * entries, and her daughter's single img untouched.
 */
describe("Ma'at's seat stack — every clip resident, the swap a flip", () => {
  it("mounts all nine of her clips from the start", () => {
    const html = renderToStaticMarkup(
      <MaatPresence ready avatarState="IDLE" voiceListening={false} acting={false} captioned={false} />,
    );
    expect(MAAT_STACK).toHaveLength(9);
    for (const clip of MAAT_STACK) {
      expect(html).toContain(clip.src);
      expect(html).toContain(`data-clip="${clip.id}"`);
    }
    expect(html.match(/maat-presence__img--stack/g)).toHaveLength(9);
  });

  it("exactly one clip stands active and visible — the waking on open", () => {
    const html = renderToStaticMarkup(
      <MaatPresence ready avatarState="IDLE" voiceListening={false} acting={false} captioned={false} />,
    );
    expect(html.match(/data-active="true"/g)).toHaveLength(1);
    expect(html).toContain('data-clip="waking" data-active="true"');
    expect(html.match(/visibility:visible/g)).toHaveLength(1);
    expect(html.match(/visibility:hidden/g)).toHaveLength(8);
  });

  it("the play-once law: gestures and actions restart, loops never do", () => {
    const byId = new Map(MAAT_STACK.map((c) => [c.id, c.playOnce]));
    expect(byId.get("waking")).toBe(true);
    expect(byId.get("working")).toBe(true);
    expect(byId.get("milestone")).toBe(true);
    expect(byId.get("action-wave")).toBe(true);
    expect(byId.get("action-thumbs-up")).toBe(true);
    expect(byId.get("action-orb-play")).toBe(true);
    expect(byId.get("idle")).toBe(false);
    expect(byId.get("working-loop")).toBe(false);
    expect(byId.get("making")).toBe(false);
  });

  it("her daughter's figure keeps the single img — no stack, no wave clips", () => {
    const html = renderToStaticMarkup(
      <MaatPresence ready avatarState="IDLE" voiceListening={false} acting={false} captioned={false} figure="first" />,
    );
    expect(html).not.toContain("maat-presence__img--stack");
    expect(html).not.toContain("/maat-presence/action-");
    expect(html.match(/<img/g)).toHaveLength(1);
  });
});
