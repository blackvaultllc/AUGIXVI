import { fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FloatingWindow } from "@/avatar/windows/FloatingWindow";

/**
 * THE PHONE PASS OF 2026-12-08 (owner reports from his iPhone):
 *
 * 1. THE MISSING BAR — "I can't even see where to type in
 *    anything but the computer I can see it." Osiris's typing
 *    bar was seated ABSOLUTE at the bottom of the stage, and
 *    on iOS the fixed stage's box is the layout viewport —
 *    taller than the visible screen — so the bar sat below
 *    the visible area, behind the browser's bottom bar, with
 *    the stage's overflow hidden: unreachable. The seat is
 *    FIXED now (the visual viewport, the §51b/§55b road his
 *    phone already proved), lifted by the safe-area inset,
 *    and the stage's own box takes height:100dvh.
 *
 * 2. THE PHONE SHEET — windows on the phone were desktop
 *    windows: dragged by a title bar, stretched by a corner
 *    grip. His order: a window on the phone opens like a
 *    phone app — a full-screen sheet, one big close key, the
 *    body scrolling inside. Desktop windows are untouched.
 */

const fixCss = readFileSync(resolve(process.cwd(), "src/avatar/stage-fix-round.css"), "utf8");
const appCss = readFileSync(resolve(process.cwd(), "src/styles.css"), "utf8");

describe("the typing bar's seat — fixed to the screen he sees", () => {
  it("the bar's standing seat is position:fixed with the safe-area lift", () => {
    const seat = fixCss.slice(fixCss.indexOf("THE SEAT IS FIXED TO THE VIEWPORT"));
    const rule = seat.slice(seat.indexOf(".avatar-stage .osiris-medallion__bar {"));
    const body = rule.slice(0, rule.indexOf("}"));
    expect(body).toContain("position: fixed");
    expect(body).toContain("bottom: calc(14px + env(safe-area-inset-bottom, 0px))");
    expect(body).toContain("left: 50%");
    expect(body).toContain("width: min(640px, 94vw)");
    expect(body).toContain("z-index: 90");
  });

  it("the stage's box tracks the dynamic (visible) viewport height", () => {
    const stage = appCss.slice(appCss.indexOf(".avatar-stage {"));
    const body = stage.slice(0, stage.indexOf("}"));
    expect(body).toContain("position: fixed");
    expect(body).toContain("height: 100dvh");
  });
});

describe("the phone sheet — windows open like phone apps", () => {
  it("the sheet dress is fenced to the phone breakpoint", () => {
    const section = fixCss.slice(fixCss.indexOf("58) THE PHONE SHEET"));
    expect(section).toContain("@media (max-width: 700px)");
    expect(section).toContain(".avatar-stage .floating-window.floating-window--sheet {");
    expect(section).toContain("inset: 0");
    expect(section).toContain("border-radius: 0");
    expect(section).toContain("env(safe-area-inset-bottom, 0px)");
    expect(section).toContain(".floating-window--sheet .floating-window__button");
    expect(section).toContain("width: 2.75rem");
  });
});

describe("floating window — sheet form at phone width", () => {
  const captureSpy = vi.fn();

  function stubViewport(matches: boolean) {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === "(max-width: 700px)" ? matches : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      onchange: null,
      dispatchEvent: vi.fn(),
    }));
  }

  beforeEach(() => {
    localStorage.clear();
    captureSpy.mockClear();
    Element.prototype.setPointerCapture = captureSpy;
    Element.prototype.releasePointerCapture = vi.fn();
  });

  it("at phone width the window is a sheet: no inline geometry, no grip, one key", () => {
    stubViewport(true);
    const { container } = render(
      <FloatingWindow id="sheet-win" title="Logs" onClose={vi.fn()}>
        <p>sheet body</p>
      </FloatingWindow>,
    );
    const win = container.querySelector(".floating-window");
    expect(win).not.toBeNull();
    expect(win!.classList.contains("floating-window--sheet")).toBe(true);
    // No desktop geometry rides the sheet.
    expect((win as HTMLElement).style.left).toBe("");
    expect((win as HTMLElement).style.top).toBe("");
    expect((win as HTMLElement).style.width).toBe("");
    expect((win as HTMLElement).style.height).toBe("");
    // No resize grip, no minimize/maximize — the close key alone.
    expect(container.querySelector(".floating-window__grip")).toBeNull();
    expect(screen.queryByRole("button", { name: "Minimize Logs" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Maximize Logs" })).toBeNull();
    expect(screen.getByRole("button", { name: "Close Logs" })).not.toBeNull();
    expect(screen.getByText("sheet body")).not.toBeNull();
  });

  it("a sheet never starts a drag from its title bar", () => {
    stubViewport(true);
    render(
      <FloatingWindow id="sheet-drag" title="Notes" onClose={vi.fn()}>
        <p>body</p>
      </FloatingWindow>,
    );
    const ev = new window.MouseEvent("pointerdown", { bubbles: true, cancelable: true, button: 0 });
    Object.defineProperty(ev, "pointerId", { value: 1 });
    fireEvent(screen.getByText("Notes"), ev);
    expect(captureSpy).not.toHaveBeenCalled();
  });

  it("a saved minimized state still opens whole on the phone", () => {
    stubViewport(true);
    localStorage.setItem(
      "augi.window.sheet-min",
      JSON.stringify({ x: 10, y: 10, w: 300, h: 200, minimized: true }),
    );
    const { container } = render(
      <FloatingWindow id="sheet-min" title="Pulse" onClose={vi.fn()}>
        <p>whole body</p>
      </FloatingWindow>,
    );
    expect(container.querySelector(".floating-window--minimized")).toBeNull();
    expect(screen.getByText("whole body")).not.toBeNull();
  });

  it("at desktop width the window keeps its desktop form whole", () => {
    stubViewport(false);
    const { container } = render(
      <FloatingWindow id="desk-win" title="Logs" onClose={vi.fn()}>
        <p>desk body</p>
      </FloatingWindow>,
    );
    const win = container.querySelector(".floating-window") as HTMLElement;
    expect(win.classList.contains("floating-window--sheet")).toBe(false);
    expect(win.style.left).not.toBe("");
    expect(win.style.width).not.toBe("");
    expect(container.querySelector(".floating-window__grip")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Minimize Logs" })).not.toBeNull();
    expect(screen.getByRole("button", { name: "Maximize Logs" })).not.toBeNull();
  });
});
