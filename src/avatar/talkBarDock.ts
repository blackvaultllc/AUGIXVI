/**
 * THE TALK BAR'S DOCK (owner defect report + his own remedy,
 * 2026-12-14 ~16:33 CST, from his live use of the deck: the
 * "Message the Seat" talk bar rendered OVER the open Gate
 * Log window, covering its information — "That should not
 * be happening... if I open a window on top, where it has
 * that opening — where it says Gate Log, and next to it is
 * a big space until you see the minimize — we can attach
 * the text box to that, so it won't be blocking the
 * information.").
 *
 * The remedy, built as he named it: every FloatingWindow
 * carries a DOCK in its title bar — the open space beside
 * its title, before its controls — and registers it here
 * while the window stands open and unminimized. The seat's
 * bar (OsirisSeatMedallion) already renders through a
 * portal to a host; while a dock stands, the bar portals
 * INTO the dock instead of its standing host at the foot
 * of the stage, so it rides with the window and never
 * covers the window's content. The window closes (or
 * minimizes), the dock unregisters, and the bar returns to
 * its standing place, unchanged.
 *
 * A stack, not a single slot: with several windows open,
 * the most recently opened window holds the bar; when it
 * closes, the bar falls back to the window beneath it, and
 * only to the stage's foot when no window stands.
 */

type DockListener = () => void;

const dockStack: HTMLElement[] = [];
const listeners = new Set<DockListener>();

function notifyDockListeners(): void {
  for (const listener of [...listeners]) listener();
}

/** Register a window's dock element; returns the unregister
 *  function (the window's unmount/minimize cleanup). */
export function registerTalkBarDock(element: HTMLElement): () => void {
  dockStack.push(element);
  notifyDockListeners();
  return () => {
    const index = dockStack.indexOf(element);
    if (index >= 0) dockStack.splice(index, 1);
    notifyDockListeners();
  };
}

/** The dock the bar belongs in right now — the newest
 *  standing window's — or null when no window stands. */
export function currentTalkBarDock(): HTMLElement | null {
  return dockStack.length > 0 ? dockStack[dockStack.length - 1]! : null;
}

export function subscribeTalkBarDock(listener: DockListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
