import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MaatPresence } from "../avatar/MaatPresence";

/**
 * HER SEAT, ANIMATED (owner ruling, voice call 2026-12-09
 * ~20:35 CST — "Not working let's do animated"). This file
 * held the seat-stack pins of the clip era (every clip
 * resident, the swap a flip — the road that answered the
 * buffering report of 2026-12-09 ~08:24 CST). The animated
 * figure ends the question the stack answered: there is
 * nothing to swap. One drawn figure stands in her seat and
 * her states are poses on it, moved by transition — so
 * these pins hold the new shape: exactly one figure, no
 * img, no clip path, no stack machinery in her source, the
 * waking pose on open, and her daughter's single img
 * untouched.
 */
describe("Ma'at's animated seat — one figure, poses, no swaps", () => {
  it("mounts exactly one figure from the start — the animated Ma'at, no img at all", () => {
    const html = renderToStaticMarkup(
      <MaatPresence ready avatarState="IDLE" voiceListening={false} acting={false} captioned={false} />,
    );
    expect(html.match(/data-figure="maat-animated"/g)).toHaveLength(1);
    expect(html).not.toContain("<img");
    expect(html).not.toContain("/maat-presence/");
    expect(html).not.toContain("maat-presence__img--stack");
    expect(html).not.toContain("data-clip=");
  });

  it("the waking pose stands on open — her eyes closed, her head bowed", () => {
    const html = renderToStaticMarkup(
      <MaatPresence ready avatarState="IDLE" voiceListening={false} acting={false} captioned={false} />,
    );
    expect(html).toContain('data-presence="waking"');
    expect(html).toContain('data-pose="waking"');
  });

  it("no stack machinery stands in her source — the stack is retired whole", () => {
    const presenceSource = readFileSync(
      path.join(process.cwd(), "src/avatar/MaatPresence.tsx"),
      "utf8",
    );
    expect(presenceSource).not.toContain("MAAT_STACK");
    expect(presenceSource).not.toContain("clipEpochs");
    expect(presenceSource).toContain("<MaatAnimatedFigure");
  });

  it("the figure carries her whole identity — feather, circlet, collar, dress", () => {
    const html = renderToStaticMarkup(
      <MaatPresence ready avatarState="IDLE" voiceListening={false} acting={false} captioned={false} />,
    );
    expect(html).toContain("maf-feather");
    expect(html).toContain("maf-collar");
    expect(html).toContain('data-part="headphones"');
    expect(html).toContain('data-part="laptop"');
    expect(html).toContain('data-part="orb"');
  });

  it("her daughter's figure keeps the single img — no animated figure, no wave paths", () => {
    const html = renderToStaticMarkup(
      <MaatPresence ready avatarState="IDLE" voiceListening={false} acting={false} captioned={false} figure="first" />,
    );
    expect(html).not.toContain("maat-animated");
    expect(html).not.toContain("maat-presence__img--stack");
    expect(html).not.toContain("/maat-presence/action-");
    expect(html.match(/<img/g)).toHaveLength(1);
    expect(html).toContain("/maat-presence-first/waking.webp");
  });
});
