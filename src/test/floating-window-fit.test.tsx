import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FloatingWindow } from "@/avatar/windows/FloatingWindow";
import { currentTalkBarDock } from "@/avatar/talkBarDock";

/**
 * TWO WINDOW ORDERS OF 2026-12-14:
 *  — THE RESIZE DEFECT (~16:32 CST): the Gate Log's grip
 *    only stretched the box sideways; a fit window's
 *    dragged height was ignored by design. The grip now
 *    sets the height too — a genuinely smaller box, its
 *    content scrolling inside.
 *  — THE TALK BAR DOCK (~16:33 CST, the owner's own
 *    remedy): the talk bar attaches into the open window's
 *    header, in the space beside the title, so it never
 *    covers the window's information. The header carries
 *    the dock; the dock registry names the newest open
 *    window as the bar's seat.
 */

describe("floating window — fit height and the talk-bar dock (owner orders 2026-12-14 ~16:32 and ~16:33 CST)", () => {
  beforeEach(() => {
    localStorage.clear();
    Element.prototype.setPointerCapture = vi.fn();
    Element.prototype.releasePointerCapture = vi.fn();
  });

  function pointer(node: Element, type: string, x = 0, y = 0) {
    const ev = new window.MouseEvent(type, {
      bubbles: true,
      cancelable: true,
      button: 0,
      clientX: x,
      clientY: y,
    });
    Object.defineProperty(ev, "pointerId", { value: 1 });
    fireEvent(node, ev);
  }

  it("the header carries the talk-bar dock between the title and the controls", () => {
    const { container } = render(
      <FloatingWindow id="win-dock" title="Gate Log" onClose={() => {}}>
        <p>body</p>
      </FloatingWindow>,
    );
    const bar = container.querySelector(".floating-window__bar")!;
    const dock = container.querySelector(".floating-window__dock");
    expect(dock).not.toBeNull();
    // Order inside the bar: title, then the dock, then the
    // window's own buttons — the title and controls stay
    // fully standing with the bar docked.
    const title = bar.querySelector(".floating-window__title");
    const buttons = bar.querySelector(".floating-window__buttons");
    expect(title).not.toBeNull();
    expect(buttons).not.toBeNull();
    expect(bar.children[0]).toBe(title);
    expect(bar.children[1]).toBe(dock);
    expect(bar.children[2]).toBe(buttons);
    // While this window stands open, the registry names
    // its dock as the talk bar's seat.
    expect(currentTalkBarDock()).toBe(dock);
    expect(screen.getByRole("button", { name: "Close Gate Log" })).toBeTruthy();
  });

  it("a fit window's grip drag sets its HEIGHT — the box can be made genuinely smaller (the Gate Log defect)", () => {
    const { container } = render(
      <FloatingWindow id="win-fit" title="Gate Log" onClose={() => {}} fitContentHeight>
        <p>line</p>
        <p>line</p>
        <p>line</p>
      </FloatingWindow>,
    );
    const root = container.querySelector(".floating-window") as HTMLElement;
    const grip = container.querySelector(".floating-window__grip")!;
    // Before any drag the fit window carries no fixed
    // height — it fits its content.
    expect(root.style.height).toBe("");
    pointer(grip, "pointerdown", 300, 300);
    pointer(grip, "pointermove", 300, 160);
    pointer(grip, "pointerup", 300, 160);
    // The drag wrote a height: the window's own state, not
    // the content's — the box is smaller by the owner's
    // hand, and the body scrolls inside it (the body's
    // standing flex/overflow in the stylesheet).
    expect(root.style.height).toMatch(/^\d+px$/);
    expect(parseFloat(root.style.height)).toBeLessThanOrEqual(160 + 140);
  });

  it("a press inside the dock never starts a window drag — the field keeps its clicks", () => {
    const capture = vi.fn();
    Element.prototype.setPointerCapture = capture;
    const { container } = render(
      <FloatingWindow id="win-dock-press" title="Gate Log" onClose={() => {}}>
        <p>body</p>
      </FloatingWindow>,
    );
    const dock = container.querySelector(".floating-window__dock")!;
    pointer(dock, "pointerdown", 10, 10);
    expect(capture).not.toHaveBeenCalled();
  });
});
