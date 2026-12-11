/**
 * THE PRESENTATION (owner order 2026-12-07): when a deity
 * shows the operator something — a panel such as PULSE — the
 * deity steps to the side, the panel rises from the dark
 * background into its own container in front with a
 * Matrix-style fade-in (black/gold/red, no blue), and
 * dismissing it fades it back while the deity returns to
 * center. The effect is wired on the one panel base, so it
 * covers the whole FloatingWindow family for every deity's
 * stage. These tests pin the mechanism: the registration
 * store, the window's part in it, and the §53 dress that
 * moves the figure.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FloatingWindow } from "../avatar/windows/FloatingWindow";
import { anyPanelOpen, registerPanel, useAnyPanelOpen } from "../avatar/presentation";

const stageSource = readFileSync(
  resolve(process.cwd(), "src/avatar/AvatarStage.tsx"),
  "utf8",
);
const fixCss = readFileSync(
  resolve(process.cwd(), "src/avatar/stage-fix-round.css"),
  "utf8",
);
// §53's own span of the sheet — the same selectors appear in
// earlier sections, so the presentation pins read from here.
const section53 = fixCss.slice(fixCss.indexOf("53) THE PRESENTATION"));

function ruleBody(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp(`${escaped}\\s*\\{([^}]*)\\}`).exec(css);
  if (!match || match[1] === undefined) throw new Error(`rule not found: ${selector}`);
  return match[1];
}

function Probe() {
  const presenting = useAnyPanelOpen();
  return <p>{presenting ? "presenting" : "at rest"}</p>;
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("the presentation store", () => {
  it("a standing panel makes the stage present; clearing it rests the stage", () => {
    render(<Probe />);
    expect(screen.getByText("at rest")).toBeTruthy();
    let clear: () => void = () => {};
    act(() => {
      clear = registerPanel("pulse");
    });
    expect(anyPanelOpen()).toBe(true);
    expect(screen.getByText("presenting")).toBeTruthy();
    act(() => clear());
    expect(anyPanelOpen()).toBe(false);
    expect(screen.getByText("at rest")).toBeTruthy();
  });

  it("two panels do not mask each other — the stage presents until the last one goes", () => {
    let clearA: () => void = () => {};
    let clearB: () => void = () => {};
    act(() => {
      clearA = registerPanel("pulse");
      clearB = registerPanel("player");
    });
    act(() => clearA());
    expect(anyPanelOpen()).toBe(true);
    act(() => clearB());
    expect(anyPanelOpen()).toBe(false);
  });
});

describe("a FloatingWindow takes its stand", () => {
  it("registers while mounted and clears on unmount", () => {
    const view = render(
      <FloatingWindow id="pulse" title="Pulse" onClose={vi.fn()}>
        <p>standing</p>
      </FloatingWindow>,
    );
    expect(anyPanelOpen()).toBe(true);
    view.unmount();
    expect(anyPanelOpen()).toBe(false);
  });

  it("X plays the fade back, then closes — and the registration clears with it", async () => {
    const onClose = vi.fn();
    const { container } = render(
      <FloatingWindow id="pulse" title="Pulse" onClose={onClose}>
        <p>standing</p>
      </FloatingWindow>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Close Pulse" }));
    expect(container.querySelector(".floating-window--closing")).not.toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    // A second press while it fades does not close twice.
    fireEvent.click(screen.getByRole("button", { name: "Close Pulse" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("the §53 dress moves every deity and raises the panel", () => {
  it("the stage carries the presenting class off the store", () => {
    expect(stageSource).toContain("useAnyPanelOpen()");
    expect(stageSource).toContain('panelPresenting ? " avatar-stage--presenting" : ""');
  });

  it("the center figure NO LONGER steps aside — his seat stands still while a panel stands (owner order 2026-12-10 ~22:26 — 'He needs to stay still')", () => {
    // The §53 step-aside (desktop: aside and smaller; phone:
    // up and smaller) is REPEALED: no rule in §53 moves the
    // seat's container, and the container carries no
    // transform transition to glide on. The presenting
    // class still stands on the stage — the panels and the
    // called gods' own easings below still read it — but
    // his seat does not move for it, on any screen.
    expect(section53).not.toContain(".avatar-stage--presenting .stage-osiris-center");
    expect(section53).not.toContain(".avatar-stage .stage-osiris-center {");
  });

  it("a called god — any god — eases back at its own edge while a panel stands", () => {
    expect(ruleBody(section53, ".avatar-stage--presenting .called-god-popup")).toContain(
      "translateX(14%) scale(0.85)",
    );
    expect(ruleBody(section53, ".avatar-stage--presenting .called-popup")).toContain(
      "translateX(-14%) scale(0.85)",
    );
  });

  it("the panel rises with the code-rain dissolve, in the house dress, no blue", () => {
    const rise = ruleBody(section53, ".avatar-stage .floating-window");
    expect(rise).toContain("animation: panel-rise-in 380ms");
    const dissolve = ruleBody(section53, ".avatar-stage .floating-window::after");
    expect(dissolve).toContain("panel-dissolve 700ms");
    expect(dissolve).toContain("255 217 77");
    expect(dissolve).toContain("229 72 77");
    expect(dissolve).not.toMatch(/blue|#0000ff|0 0 255/i);
    const closing = ruleBody(section53, ".avatar-stage .floating-window--closing");
    expect(closing).toContain("panel-fade-back 220ms");
  });

  it("the z-law stands: the window keeps z-index 80 and the fit dress", () => {
    const styles = readFileSync(resolve(process.cwd(), "src/styles.css"), "utf8");
    expect(ruleBody(styles, ".floating-window")).toContain("z-index: 80");
    expect(fixCss).toContain("53) THE PRESENTATION");
  });
});
