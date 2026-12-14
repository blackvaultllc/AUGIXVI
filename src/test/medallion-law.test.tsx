import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { OsirisMedallion } from "@/avatar/OsirisMedallion";

/**
 * THE MEDALLION LAW (owner order 2026-11-24 ~16:57 EST, reinforced
 * ~17:05 EST over his screenshot of the gods-on-the-sides build):
 *
 * - NO EDGE FIGURES: the tall side strips are OFF the stage
 *   entirely — nothing stands on the left or right edges.
 * - ANUBIS CENTER AT REST — AND ALONE (the one-god order of
 *   2026-11-26 ~04:32 CST, superseding the resting circles):
 *   Anubis stands in the middle at his regular front size and
 *   NO other god is rendered; a called god stands as a SMALLER
 *   circle — his pop-up — while he holds the call; dismissal
 *   returns the call to Anubis and the stage is his alone.
 *   (The call-state behavior itself is pinned in
 *   god-stage.test.tsx; here: the shape law and the wiring.)
 * - ONE CIRCLE FORMAT (the 17:05 reinforcement, his words: "both
 *   of the other guards should not look in that shape or format —
 *   they should look like Osiris looks"): EVERY god's medallion
 *   is a true round circle — equal width and height, full-circle
 *   radius, the face centered and cover-fit inside. Not oval,
 *   not tall, not a strip, not a rounded rectangle. jsdom has no
 *   layout, so the geometry is pinned at the stylesheet: every
 *   rule that sizes a god's face pairs its width with the SAME
 *   height, and the circle format (radius + hidden overflow +
 *   cover-fit face) is carried by all three gods alike.
 * - OSIRIS'S POP-UP: while he is called, his medallion stands
 *   bare on the stage — no box, no panel, no border drawn
 *   around him by a container — with his four keys and his
 *   message option inside his three-lines menu, and his
 *   direct-message screen opening under him. At rest he is
 *   not on the stage at all (the one-god order above).
 */


/**
 * THE STAGE'S SIDE OF THE TOOLS PANEL (owner order 2026-12-07
 * 06:12 CST): the three-lines trigger no longer stands on the
 * medallion — the stage's top-cluster circle owns the open
 * state. This harness stands in for the stage in these tests:
 * its button is the trigger, the medallion only renders the
 * panel the trigger opens.
 */
function OsirisHarness({
  props,
}: {
  props: Parameters<typeof OsirisMedallion>[0];
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label="Osiris's tools — his keys, message tools, abilities, and Ledger"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      />
      <OsirisMedallion {...props} toolsOpen={open} onToolsOpenChange={setOpen} />
    </>
  );
}

const styles = readFileSync(resolve(process.cwd(), "src/styles.css"), "utf8");
const fixCss = readFileSync(
  resolve(process.cwd(), "src/avatar/stage-fix-round.css"),
  "utf8",
);
const stageSource = readFileSync(
  resolve(process.cwd(), "src/avatar/AvatarStage.tsx"),
  "utf8",
);
const osirisSource = readFileSync(
  resolve(process.cwd(), "src/avatar/OsirisMedallion.tsx"),
  "utf8",
);

/** Every rule body for an exact selector opening, in order. */
function ruleBodies(css: string, selector: string): string[] {
  const bodies: string[] = [];
  let from = 0;
  for (;;) {
    const start = css.indexOf(selector, from);
    if (start === -1) break;
    const open = css.indexOf("{", start);
    bodies.push(css.slice(open, css.indexOf("}", open)));
    from = start + 1;
  }
  return bodies;
}

function widthOf(body: string): string | null {
  return body.match(/width:\s*([^;]+);/)?.[1]?.trim() ?? null;
}
function heightOf(body: string): string | null {
  return body.match(/height:\s*([^;]+);/)?.[1]?.trim() ?? null;
}

describe("one circle format — every god's medallion is a true round circle", () => {
  it("the resting circles (Anubis's and Montu's small medallions): square, 50% radius, clipped round", () => {
    const bodies = ruleBodies(styles, ".god-medallion {");
    expect(bodies.length).toBeGreaterThanOrEqual(2);
    // EVERY sizing rule pairs width with the identical height —
    // a tall or oval medallion cannot be expressed.
    for (const body of bodies) {
      const w = widthOf(body);
      if (w !== null) expect(heightOf(body)).toBe(w);
    }
    const base = bodies[0];
    expect(base).toContain("border-radius: 50%");
    expect(base).toContain("aspect-ratio: 1");
    expect(base).toContain("overflow: hidden");
    // The face image is cover-fit and centered — never stretched.
    const img = ruleBodies(styles, ".god-medallion__img {")[0];
    expect(img).toContain("object-fit: cover");
    expect(img).toContain("border-radius: 50%");
  });

  it("Osiris's medallion: 104×104 standing, 84×84 at phone width — equal sides both", () => {
    const bodies = ruleBodies(fixCss, ".osiris-medallion .augie-presence {");
    expect(bodies.length).toBeGreaterThanOrEqual(2);
    for (const body of bodies) {
      const w = widthOf(body);
      if (w !== null) expect(heightOf(body)).toBe(w);
    }
    expect(bodies.some((b) => b.includes("width: 104px"))).toBe(true);
    expect(bodies.some((b) => b.includes("width: 84px"))).toBe(true);
    // His circle format is the shared presence format: full
    // radius on the base rule, face clipped inside it.
    const base = ruleBodies(styles, ".augie-presence {")[0];
    expect(base).toContain("border-radius: 9999px");
  });

  it("Anubis's front medallion: every sizing pairs equal sides, full-circle radius, cover-fit face", () => {
    const bodies = ruleBodies(styles, ".anubis-presence__face {");
    expect(bodies.length).toBeGreaterThanOrEqual(2);
    for (const body of bodies) {
      const w = widthOf(body);
      if (w !== null) expect(heightOf(body)).toBe(w);
    }
    expect(
      bodies.some(
        (b) => b.includes("border-radius: 9999px") && b.includes("overflow: hidden"),
      ),
    ).toBe(true);
    const img = ruleBodies(styles, ".anubis-presence__img {")[0];
    expect(img).toContain("object-fit: cover");
    expect(img).toContain("object-position: 50% 50%");
  });

  it("Montu's front medallion: the same circle format — full radius, clipped, cover-fit face", () => {
    const bodies = ruleBodies(styles, ".montu-presence__face {");
    expect(bodies.length).toBeGreaterThanOrEqual(1);
    expect(
      bodies.some(
        (b) => b.includes("border-radius: 9999px") && b.includes("overflow: hidden"),
      ),
    ).toBe(true);
    const img = ruleBodies(styles, ".montu-presence__img {")[0];
    expect(img).toContain("object-fit: cover");
    expect(img).toContain("object-position: 50% 50%");
  });

  it("no edge figures anywhere: no side rail in the stage, the styles, or the fix sheet", () => {
    expect(stageSource).not.toContain("GodSideRail");
    expect(stageSource).not.toContain("god-side-rail");
    expect(styles).not.toContain(".god-side-rail");
    expect(fixCss).not.toContain(".god-side-rail");
    // The call pop-ups are wired — and the resting row is
    // GONE: at rest the stage renders Anubis and no other god
    // (the one-god order of 2026-11-26). Anubis renders
    // whenever a call state stands (never gated on himself
    // alone); Montu's big front presence is un-rendered; both
    // pop-ups render only while their call stands.
    expect(stageSource).toContain("<CalledGodPopUp");
    // THE RESTORATION (owner ruling, voice call 2026-12-09
    // ~21:15 CST, superseding THE LIVE SWAP of 2026-12-08):
    // the center medallion is Osiris's seat medallion again;
    // his on-call pop-up stands down whole — no call state
    // gates anything on this stage.
    expect(stageSource).toContain("<OsirisSeatMedallion");
    expect(stageSource).not.toContain("<MaatMedallion");
    expect(stageSource).not.toContain("<GodMedallions");
    expect(stageSource).not.toContain("<MontuPresence");
    expect(stageSource).toContain('worldScreen === "live" && frontGod !== null');
    expect(stageSource).toContain("montuPop.shown");
    expect(stageSource).not.toContain("osirisCallPop.shown");
    expect(stageSource).not.toContain("usePopUpPresence(osirisCalled || osirisCallBowing)");
    expect(stageSource).toContain("RESTING_FRONT");
  });
});

describe("Osiris's pop-up — bare, his keys in his three-lines menu", () => {
  function renderOsiris(over: Partial<Parameters<typeof OsirisMedallion>[0]> = {}) {
    const props = {
      ready: true,
      avatarState: "IDLE" as const,
      voiceListening: false,
      acting: false,
      speaking: false,
      anchored: false,
      onToggleAnchor: vi.fn(),
      onResetWindow: vi.fn(),
      onOpenMenu: vi.fn(),
      onMinimizeWindow: vi.fn(),
      onSelectFace: vi.fn(),
      onDirectMessage: vi.fn(),
      ...over,
    };
    const utils = render(<OsirisHarness props={props} />);
    return { ...utils, props };
  }

  it("he renders bare: the face stands with no box, panel, or window around him", () => {
    const { container } = renderOsiris();
    const root = container.querySelector(".osiris-medallion");
    expect(root).not.toBeNull();
    // His face is right there under his own name — no container
    // class from the chat window or any panel dresses him.
    expect(root!.querySelector(".augie-presence")).not.toBeNull();
    expect(container.querySelector(".avatar-command-box")).toBeNull();
    expect(root!.className).not.toMatch(/panel|box|console/);
    // At rest the menu is closed. THE BAR stands under him
    // (owner order 2026-12-06: a bar, not a box — it is his
    // typing line, never a panel around his face).
    expect(container.querySelector(".osiris-medallion__menu")).toBeNull();
    expect(container.querySelector(".osiris-medallion__bar")).not.toBeNull();
    expect(container.querySelector(".osiris-medallion__dm")).toBeNull();
  });

  it("his face tap turns the conversation to him", () => {
    const { props } = renderOsiris();
    fireEvent.click(
      screen.getByRole("button", { name: "Talk to Osiris — turn the chat to him" }),
    );
    expect(props.onSelectFace).toHaveBeenCalledTimes(1);
  });

  it("the three-lines button pops his menu: the four keys in a row, plus his message option", () => {
    const { container, props } = renderOsiris();
    const openMenu = () =>
      fireEvent.click(screen.getByRole("button", { name: "Osiris's tools — his keys, message tools, abilities, and Ledger" }));
    openMenu();
    const menu = container.querySelector(".osiris-medallion__menu");
    expect(menu).not.toBeNull();
    // The row is horizontal — pinned at the stylesheet.
    const menuRule = ruleBodies(fixCss, ".osiris-medallion__menu {")[0];
    expect(menuRule).toContain("flex-direction: row");
    // The message option stands in the same menu.
    expect(
      screen.getByRole("menuitem", { name: "Message the Seat" }),
    ).toBeInTheDocument();
    // The four keys, same functions as they always had — each
    // one fires its act and folds the menu away behind it.
    fireEvent.click(screen.getByRole("menuitem", { name: "Anchor the chat window" }));
    expect(props.onToggleAnchor).toHaveBeenCalledTimes(1);
    expect(container.querySelector(".osiris-medallion__menu")).toBeNull();
    openMenu();
    fireEvent.click(
      screen.getByRole("menuitem", { name: "Reset the chat window to its home form" }),
    );
    expect(props.onResetWindow).toHaveBeenCalledTimes(1);
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: "Open the chat window's menu" }));
    expect(props.onOpenMenu).toHaveBeenCalledTimes(1);
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: "Minimize the chat window" }));
    expect(props.onMinimizeWindow).toHaveBeenCalledTimes(1);
  });

  it("the anchor key speaks its other state when the window is anchored", () => {
    renderOsiris({ anchored: true });
    fireEvent.click(screen.getByRole("button", { name: "Osiris's tools — his keys, message tools, abilities, and Ledger" }));
    expect(
      screen.getByRole("menuitem", { name: "Unanchor the chat window" }),
    ).toBeInTheDocument();
  });

  it("his bar stands at the bottom of the screen: he types there, the line goes to Osiris, and the response stands in his bubble — never in the bar", () => {
    const { container, props } = renderOsiris({
      line: "I stand watch, Captain.",
    });
    const bar = container.querySelector(".osiris-medallion__bar");
    expect(bar).not.toBeNull();
    // The bar stands at the BOTTOM OF THE SCREEN (placement
    // corrected 2026-12-06 ~18:43 CST): portaled into the
    // stage root, and the sheet's last word seats it on the
    // bottom edge, in the Matrix dress: black ground, no blue.
    const barRules = ruleBodies(fixCss, ".osiris-medallion__bar {");
    expect(barRules[0]).toContain("position: absolute");
    expect(barRules[0]).toContain("rgb(0 0 0");
    expect(barRules[0]).not.toContain("rgb(5 8 16");
    const seatRule = barRules[barRules.length - 1];
    expect(seatRule).toContain("bottom: 14px");
    expect(seatRule).toContain("top: auto");
    // His latest response NEVER stands in the bar (owner order
    // 2026-12-06, his phone screenshot): the bar is the typing
    // line only, so it can never grow up over him. The answer
    // stands in his speech bubble at his mouth, under his name.
    expect(container.querySelector(".osiris-medallion__bar-line")).toBeNull();
    expect(bar!.textContent).not.toContain("I stand watch, Captain.");
    const bubble = container.querySelector(".osiris-medallion__speech");
    expect(bubble).not.toBeNull();
    expect(bubble!.textContent).toContain("I stand watch, Captain.");
    expect(
      bubble!.querySelector(".osiris-medallion__speech-name")!.textContent,
    ).toBe("Osiris");
    // The menu's message key turns his eyes to the bar.
    fireEvent.click(screen.getByRole("button", { name: "Osiris's tools — his keys, message tools, abilities, and Ledger" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Message the Seat" }));
    const input = screen.getByPlaceholderText("Message the Seat");
    expect(document.activeElement).toBe(input);
    // He types in the bar and the line goes to Osiris; the
    // field clears, ready for the next one, and the bar stays.
    fireEvent.change(input, { target: { value: "Osiris, stand watch." } });
    fireEvent.click(screen.getByRole("button", { name: "Send the message to Osiris" }));
    expect(props.onDirectMessage).toHaveBeenCalledWith("Osiris, stand watch.");
    expect((input as HTMLInputElement).value).toBe("");
    expect(container.querySelector(".osiris-medallion__bar")).not.toBeNull();
    // A typed command rides the same line out of the bar —
    // /wordbox off reaches the same command path as any words.
    fireEvent.change(input, { target: { value: "/wordbox off" } });
    fireEvent.click(screen.getByRole("button", { name: "Send the message to Osiris" }));
    expect(props.onDirectMessage).toHaveBeenCalledWith("/wordbox off");
  });
});

describe("his answer stands in a speech bubble at his mouth (owner order 2026-12-06, his phone screenshot)", () => {
  function renderOsiris(over: Partial<Parameters<typeof OsirisMedallion>[0]> = {}) {
    const props = {
      ready: true,
      avatarState: "IDLE" as const,
      voiceListening: false,
      acting: false,
      speaking: false,
      anchored: false,
      onToggleAnchor: vi.fn(),
      onResetWindow: vi.fn(),
      onOpenMenu: vi.fn(),
      onMinimizeWindow: vi.fn(),
      onSelectFace: vi.fn(),
      onDirectMessage: vi.fn(),
      ...over,
    };
    const utils = render(<OsirisHarness props={props} />);
    return { ...utils, props };
  }

  it("the bubble pops at his medallion — name at its head, his words inside, a tail on it — and no bubble before he answers", () => {
    const { container, rerender, props } = renderOsiris();
    expect(container.querySelector(".osiris-medallion__speech")).toBeNull();
    rerender(<OsirisHarness props={{ ...props, line: "I stand watch, Captain." }} />);
    const bubble = container.querySelector(".osiris-medallion__speech");
    expect(bubble).not.toBeNull();
    // The bubble hangs on the medallion itself, NOT in the bar.
    expect(
      container
        .querySelector(".osiris-medallion")!
        .contains(bubble),
    ).toBe(true);
    expect(
      container.querySelector(".osiris-medallion__bar")!.contains(bubble),
    ).toBe(false);
    // His red name stands at the bubble's head, as it stood in
    // the bar — the name pop-up he likes, kept.
    const name = bubble!.querySelector(".osiris-medallion__speech-name");
    expect(name).not.toBeNull();
    expect(name!.textContent).toBe("Osiris");
    // His words stand in the bubble's own scroll well.
    const scroll = bubble!.querySelector(".osiris-medallion__speech-scroll");
    expect(scroll).not.toBeNull();
    expect(scroll!.textContent).toContain("I stand watch, Captain.");
    // A comic tail rides the bubble — the turned square that
    // points back at his mouth.
    expect(
      bubble!.querySelector(".osiris-medallion__speech-tail"),
    ).not.toBeNull();
    expect(bubble!.getAttribute("aria-label")).toBe(
      "Osiris said: I stand watch, Captain.",
    );
  });

  it("the bubble's dress is pinned: beside his head at mouth level, capped, scrolling inside, black and gold and red — no blue", () => {
    const bodies = ruleBodies(fixCss, ".osiris-medallion__speech {");
    expect(bodies.length).toBeGreaterThanOrEqual(2);
    const base = bodies[0];
    // Anchored beside the medallion, its middle at mouth level.
    expect(base).toContain("position: absolute");
    expect(base).toContain("left: calc(100% + 18px)");
    expect(base).toContain("top: 56%");
    // Capped at 38% of the stage height — it never grows over him.
    expect(base).toContain("max-height: 38vh");
    // Matrix dress: black ground, gold border, no blue anywhere.
    expect(base).toContain("rgb(0 0 0");
    expect(base).toContain("rgb(255 217 77");
    expect(base).not.toContain("rgb(5 8 16");
    expect(base).not.toContain("#f7efdb");
    // His name in the rain's red.
    const nameRule = ruleBodies(fixCss, ".osiris-medallion__speech-name {")[0];
    expect(nameRule).toContain("rgb(255 45 45)");
    // The words scroll INSIDE the bubble.
    const scrollRule = ruleBodies(fixCss, ".osiris-medallion__speech-scroll {")[0];
    expect(scrollRule).toContain("overflow-y: auto");
    // The tail: the house turned square, pointing at his mouth.
    const tailRule = ruleBodies(fixCss, ".osiris-medallion__speech-tail {")[0];
    expect(tailRule).toContain("rotate(135deg)");
    expect(tailRule).toContain("left: -9px");
  });

  it("on the phone the bubble hangs below his chin, capped at the band's measure, tail up at his mouth (owner eye-check 2026-12-07 — the seat above his head was unreadable)", () => {
    const bodies = ruleBodies(fixCss, ".osiris-medallion__speech {");
    const phone = bodies[bodies.length - 1];
    expect(phone).toContain("top: calc(100% + 12px)");
    expect(phone).not.toContain("bottom: calc(100% + 12px)");
    expect(phone).toContain("max-height: 26vh");
    expect(phone).toContain("left: 50%");
    const tailBodies = ruleBodies(fixCss, ".osiris-medallion__speech-tail {");
    const phoneTail = tailBodies[tailBodies.length - 1];
    expect(phoneTail).toContain("rotate(225deg)");
    expect(phoneTail).toContain("top: -9px");
  });

  it("the scroll follows his newest words to the bottom as the answer lands", () => {
    const { container, rerender, props } = renderOsiris({
      line: "First words.",
    });
    const scroller = container.querySelector(
      ".osiris-medallion__speech-scroll",
    ) as HTMLDivElement;
    expect(scroller).not.toBeNull();
    Object.defineProperty(scroller, "scrollHeight", {
      value: 500,
      configurable: true,
    });
    rerender(<OsirisHarness props={{ ...props, line: "First words. And more." }} />);
    expect(scroller.scrollTop).toBe(500);
  });

  it("the bar carries no answer text at all — its rules for the old in-bar line are gone from the sheet", () => {
    expect(ruleBodies(fixCss, ".osiris-medallion__bar-line {")).toHaveLength(0);
    expect(ruleBodies(fixCss, ".osiris-medallion__bar-name {")).toHaveLength(0);
    const { container } = renderOsiris({ line: "I stand watch, Captain." });
    const bar = container.querySelector(".osiris-medallion__bar");
    expect(bar).not.toBeNull();
    expect(bar!.querySelector("input")).not.toBeNull();
    expect(bar!.textContent).not.toContain("I stand watch");
  });
});

describe("the bar is the only door (owner order 2026-12-06 ~18:23 CST)", () => {
  function renderOsiris(over: Partial<Parameters<typeof OsirisMedallion>[0]> = {}) {
    const props = {
      ready: true,
      avatarState: "IDLE" as const,
      voiceListening: false,
      acting: false,
      speaking: false,
      anchored: false,
      onToggleAnchor: vi.fn(),
      onResetWindow: vi.fn(),
      onOpenMenu: vi.fn(),
      onMinimizeWindow: vi.fn(),
      onSelectFace: vi.fn(),
      onDirectMessage: vi.fn(),
      onBarControls: vi.fn(),
      ...over,
    };
    const utils = render(<OsirisHarness props={props} />);
    return { ...utils, props };
  }

  it("the bar says just Message the Seat — no 'directly' anywhere", () => {
    const { container } = renderOsiris();
    expect(screen.getByPlaceholderText("Message the Seat")).toBeInTheDocument();
    expect(container.textContent).not.toContain("Message the Seat directly");
  });

  it("hitting / in the bar shows his commands, and Enter completes one", () => {
    renderOsiris();
    const input = screen.getByPlaceholderText("Message the Seat");
    fireEvent.change(input, { target: { value: "/fl" } });
    const list = screen.getByRole("listbox", { name: "Slash commands" });
    expect(list).toBeInTheDocument();
    expect(list.textContent).toContain("/fly");
    fireEvent.keyDown(input, { key: "Enter" });
    expect((input as HTMLInputElement).value).toBe("/fly ");
    // Escape folds the token away without sending anything.
    fireEvent.change(input, { target: { value: "/wa" } });
    fireEvent.keyDown(input, { key: "Escape" });
    expect((input as HTMLInputElement).value).toBe("");
  });

  it("the bar registers its controls for the rail, and clears them standing down", () => {
    const { props, unmount } = renderOsiris();
    expect(props.onBarControls).toHaveBeenCalled();
    const controls = (props.onBarControls as ReturnType<typeof vi.fn>).mock.calls.at(-1)?.[0];
    expect(controls).not.toBeNull();
    // The rail's sparkle: submit sends the bar's draft to Osiris.
    const input = screen.getByPlaceholderText("Message the Seat");
    fireEvent.change(input, { target: { value: "Stand watch." } });
    act(() => controls.submit());
    expect(props.onDirectMessage).toHaveBeenCalledWith("Stand watch.");
    // The rail's smiley: insert lands in the draft.
    act(() => controls.insertText("⭐"));
    expect((input as HTMLInputElement).value).toBe("⭐");
    unmount();
    expect(props.onBarControls).toHaveBeenLastCalledWith(null);
  });

  it("the four keys stand inside his menu now — no rail stands on the stage (owner order 2026-12-07)", () => {
    // The section's rule carries no stage seat anymore: not
    // fixed, not at the top-left corner, not down any edge.
    const railRule = ruleBodies(fixCss, ".stage-icon-rail {")[0];
    expect(railRule).not.toContain("position: fixed");
    expect(railRule).not.toContain("top: 0.75rem");
    expect(railRule).not.toContain("left: 0.75rem");
    expect(railRule).not.toContain("z-index");
    // The keys keep their dress: round, black, gold.
    const buttonRule = ruleBodies(fixCss, ".stage-icon-rail__button {")[0];
    expect(buttonRule).toContain("background: #000");
    expect(buttonRule).toContain("rgb(255 217 77");
    expect(buttonRule).toContain("border-radius: 9999px");
    // The stage hands the section to his medallion as menu
    // tools, and the medallion renders it inside the stack.
    expect(stageSource).toContain("menuTools={");
    expect(osirisSource).toContain("osiris-medallion__menu-stack");
    expect(osirisSource).toContain("{menuTools}");
  });

  it("the menu stack is seated in clear space, capped and scrolling — a sheet on the phone (owner order 2026-12-07)", () => {
    const stackRules = ruleBodies(fixCss, ".osiris-medallion__menu-stack {");
    expect(stackRules.length).toBeGreaterThanOrEqual(2);
    // The standing seat: fixed to the viewport, above the
    // bar and the windows, never taller than its space.
    expect(stackRules[0]).toContain("position: fixed");
    expect(stackRules[0]).toContain("z-index: 95");
    expect(stackRules[0]).toContain("max-height:");
    expect(stackRules[0]).toContain("overflow-y: auto");
    // The phone seat (the second stack rule is the ≤700px
    // sheet): under the top cluster, inside the viewport.
    expect(stackRules[1]).toContain("top: 4.25rem");
    expect(stackRules[1]).toContain("left: 0.75rem");
    expect(stackRules[1]).toContain("right: 0.75rem");
    expect(stackRules[1]).toContain("max-height:");
    // The old downward seat is gone from the sheet: nothing
    // in his menu hangs off the medallion's own box anymore.
    const abilitiesRule = ruleBodies(fixCss, ".osiris-medallion__abilities {")[0];
    expect(abilitiesRule).not.toContain("top: calc(100% + 56px)");
    expect(abilitiesRule).not.toContain("position: absolute");
  });

  it("the tools seat is the top cluster's now, the gold lining is gone, and the ONE rain falls inside his container — no lining canvas stands (owner orders 2026-12-07 06:12 CST and 2026-12-10 ~22:26 CST)", () => {
    // The LAST stack rule in the sheet is the standing seat:
    // under the top cluster at the stage's top-right.
    const stackRules = ruleBodies(fixCss, ".osiris-medallion__menu-stack {");
    const seat = stackRules[stackRules.length - 2] ?? "";
    expect(seat).toContain("top: 4rem");
    expect(seat).toContain("right: 0.75rem");
    // No menu button renders on the medallion; its dress is
    // stood down in the sheet.
    expect(osirisSource).not.toContain("osiris-medallion__menu-button");
    const buttonRules = ruleBodies(fixCss, ".osiris-medallion__menu-button {");
    expect(buttonRules[buttonRules.length - 1]).toContain("display: none");
    // The gold lining around his face is gone: the last
    // augie-presence rule for his medallion carries no gold
    // border and no gold ring shadow.
    const faceRules = ruleBodies(fixCss, ".osiris-medallion .augie-presence {");
    const lastFace = faceRules[faceRules.length - 1] ?? "";
    expect(lastFace).toContain("border: none");
    expect(lastFace).not.toContain("212 175 55");
    // THE MATRIX FALLS INSIDE HIM TOO (owner order
    // 2026-12-10 ~22:26 CST — "the Matrix that's going down
    // is supposed to be going down inside his box too, to
    // make him feel like he's in the Matrix"): the separate
    // lining canvas is GONE from the stage and from the
    // sheet — it painted its own binary at 14px on an
    // opaque ground under a 0.55 dimmer, lighter and other
    // than the rain outside. His box carries no ground and
    // no canvas now: the stage's one SandboxRain stands
    // behind the seat and shows through the box around him,
    // identical inside and out.
    expect(stageSource).not.toContain("<OsirisMatrixLining");
    expect(stageSource).not.toContain('from "./OsirisMatrixLining"');
    expect(fixCss).not.toContain(".osiris-matrix-lining");
    expect(stageSource).toContain('<SandboxRain surface="inside" variant="stage" />');
  });
});

describe("his abilities and his ledger live in his three-lines menu (owner orders 2026-12-06 ~18:42–18:43 CST)", () => {
  const sensorsSource = readFileSync(
    resolve(process.cwd(), "src/avatar/sensors.ts"),
    "utf8",
  );

  function renderWithMenu(over: Partial<Parameters<typeof OsirisMedallion>[0]> = {}) {
    const props = {
      ready: true,
      avatarState: "IDLE" as const,
      voiceListening: false,
      acting: false,
      speaking: false,
      anchored: false,
      onToggleAnchor: vi.fn(),
      onResetWindow: vi.fn(),
      onOpenMenu: vi.fn(),
      onMinimizeWindow: vi.fn(),
      onSelectFace: vi.fn(),
      onDirectMessage: vi.fn(),
      abilities: { eyes: true, voice: false, ears: false, sensors: true },
      onToggleAbility: vi.fn(),
      ...over,
    };
    const utils = render(<OsirisHarness props={props} />);
    fireEvent.click(screen.getByRole("button", { name: "Osiris's tools — his keys, message tools, abilities, and Ledger" }));
    return { ...utils, props };
  }

  it("the four ability switches stand in the menu with their standing state, and each flip calls its own ability", () => {
    const { props } = renderWithMenu();
    const eyes = screen.getByRole("menuitemcheckbox", { name: /Eyes — camera vision/ });
    expect(eyes.getAttribute("aria-checked")).toBe("true");
    const voice = screen.getByRole("menuitemcheckbox", { name: /Voice — his speech/ });
    expect(voice.getAttribute("aria-checked")).toBe("false");
    expect(screen.getByRole("menuitemcheckbox", { name: /Ears — mic listening/ })).toBeInTheDocument();
    expect(screen.getByRole("menuitemcheckbox", { name: /Sensors — the sensor unit/ })).toBeInTheDocument();
    fireEvent.click(voice);
    expect(props.onToggleAbility).toHaveBeenCalledWith("voice");
    fireEvent.click(eyes);
    expect(props.onToggleAbility).toHaveBeenCalledWith("eyes");
  });

  it("the message tools stand inside his menu, at the head of the panel (owner order 2026-12-07)", () => {
    const { container } = renderWithMenu({
      menuTools: <div data-testid="menu-tools-marker">tools</div>,
    });
    const stack = container.querySelector(".osiris-medallion__menu-stack");
    expect(stack).not.toBeNull();
    const marker = screen.getByTestId("menu-tools-marker");
    // Inside the stack's panel, and FIRST in it — the tools
    // stand above the ability switches, as he ordered them
    // into the three-lines menu.
    const panel = container.querySelector(".osiris-medallion__abilities");
    expect(panel).not.toBeNull();
    expect(stack!.contains(panel)).toBe(true);
    expect(panel!.firstElementChild).toBe(marker);
    // And the key row stands in the same stack, above it.
    const keyRow = container.querySelector(".osiris-medallion__menu");
    expect(keyRow).not.toBeNull();
    expect(stack!.firstElementChild).toBe(keyRow);
  });

  it("the ledger stands in the same menu — the full command document, one tap in", () => {
    renderWithMenu();
    expect(document.querySelector(".avatar-command-doc")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Ledger — what you can type" }));
    const doc = document.querySelector(".avatar-command-doc");
    expect(doc).not.toBeNull();
    expect(doc!.textContent).toContain("nothing hidden");
  });

  it("the registered menu controls open the ledger from outside (/help rides them)", () => {
    let controls: { openLedger: () => void } | null = null;
    renderWithMenu({
      onMenuControls: (c) => {
        if (c) controls = c;
      },
    });
    expect(controls).not.toBeNull();
    act(() => controls!.openLedger());
    expect(document.querySelector(".avatar-command-doc")).not.toBeNull();
    // And the stage wires /help through exactly these controls,
    // while its own menu no longer carries the ledger.
    expect(stageSource).toContain("osirisMenuControlsRef.current?.openLedger()");
    expect(stageSource).not.toContain('label: "Commands", content:');
  });

  it("the stage drives every switch to a real path: eyes, voice, ears, sensors", () => {
    expect(stageSource).toContain("sensRef.current.startMic()");
    expect(stageSource).toContain("s.startCameraOnly()");
    expect(stageSource).toContain("sensRef.current?.stop()");
    expect(stageSource).toContain("earRef.current?.toggle()");
    expect(stageSource).toContain("saveSilentModePreference(next)");
    expect(stageSource).toContain("aiRef.current?.setMuted(next)");
    // The abilities the menu reads are the real states.
    expect(stageSource).toContain("eyes: sensor?.camera ?? false");
    expect(stageSource).toContain("voice: !silent");
    expect(stageSource).toContain("ears: voiceListening");
    expect(stageSource).toContain("sensors: sensor !== null");
  });

  it("his eyes open at login only when camera permission already stands granted — camera only, no prompt", () => {
    expect(stageSource).toContain('name: "camera" as PermissionName');
    expect(stageSource).toContain('permission?.state === "granted"');
    // The login path is the camera-only start: no mic request
    // can ride it (Sensors.startCameraOnly never touches the
    // mic block), and the per-camera switch exists for his menu.
    expect(sensorsSource).toContain("async startCameraOnly()");
    expect(sensorsSource).toContain("async setCameraEnabled(");
    const cameraOnly = sensorsSource.slice(
      sensorsSource.indexOf("async startCameraOnly()"),
      sensorsSource.indexOf("async setCameraEnabled("),
    );
    expect(cameraOnly).not.toContain("startMic");
    expect(cameraOnly).not.toContain("audio");
  });
});
