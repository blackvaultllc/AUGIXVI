/**
 * FLOATING WINDOW SYSTEM (owner order 2026-11-11).
 * One base for every panel: movable (drag the title bar), resizable
 * (corner grip), closable and minimizable. Position and size persist in
 * localStorage per window id. Operator-only — rendered inside the signed-in
 * stage, never exposed publicly.
 *
 * THE PRESENTATION (owner order 2026-12-07): while a window
 * stands, it is registered in the presentation store, and
 * the stage moves its deity aside for it (presentation.ts,
 * stage-fix-round.css §53). A window rises with the Matrix
 * fade-in as it mounts; pressing X plays the fade back into
 * the background first, then closes — the dismissal reverses
 * the entrance, and the deity returns to center as the
 * registration clears. Contents and the z-law (z-index 80,
 * floating-window--fit) are untouched by the effect.
 */
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Maximize2, Minimize2, Minus, X } from "lucide-react";
import {
  WINDOW_MARGIN,
  WINDOW_MIN_HEIGHT,
  WINDOW_MIN_WIDTH,
  clampWindowPosition,
  clampWindowSize,
} from "./windowGeometry";
import { registerPanel } from "../presentation";

type SavedGeometry = { x: number; y: number; w: number; h: number; minimized: boolean };

const GEOMETRY_PREFIX = "augi.window.";

function loadGeometry(id: string): SavedGeometry | null {
  try {
    const raw = globalThis.localStorage?.getItem(GEOMETRY_PREFIX + id);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      typeof (parsed as { x?: unknown })["x"] === "number" &&
      typeof (parsed as { y?: unknown })["y"] === "number"
    ) {
      const g = parsed as Partial<SavedGeometry>;
      return {
        x: g.x as number,
        y: g.y as number,
        w: typeof g.w === "number" ? g.w : 420,
        h: typeof g.h === "number" ? g.h : 320,
        minimized: g.minimized === true,
      };
    }
  } catch {
    // fall through
  }
  return null;
}

function saveGeometry(id: string, geometry: SavedGeometry) {
  try {
    globalThis.localStorage?.setItem(GEOMETRY_PREFIX + id, JSON.stringify(geometry));
  } catch {
    // best effort
  }
}

export function FloatingWindow({
  id,
  title,
  onClose,
  children,
  initialWidth = 420,
  initialHeight = 320,
  accent = "var(--avatar-hud-accent, #d4af37)",
  fitContentHeight = false,
}: {
  id: string;
  title: string;
  onClose: () => void;
  children: ReactNode;
  initialWidth?: number;
  initialHeight?: number;
  accent?: string;
  /**
   * NO EMPTY GAPS (owner law, 2026-11-22 ~19:25 CST): "when
   * something opens and there's an open gap with nothing there —
   * get rid of it." A fit-content window carries NO fixed height:
   * it opens exactly as tall as its content, capped by the
   * viewport (the body scrolls past the cap). The persisted/dragged
   * height is ignored while this is on — the grip still sets the
   * width, and maximize still fills the screen on purpose.
   */
  fitContentHeight?: boolean;
}) {
  /**
   * THE PHONE SHEET (owner order 2026-12-08): at phone widths
   * a window is not a window — it opens the way a phone app
   * opens: a full-screen sheet (stage-fix-round.css §57), no
   * drag, no resize grip, no minimize/maximize, just the
   * title bar with a full-size close key and the body
   * scrolling under it. The desktop form is untouched: the
   * sheet state is only ever the small-viewport answer, and
   * the saved geometry is neither read into it nor written
   * from it — the drag machinery simply never starts.
   */
  const [sheet, setSheet] = useState(
    () =>
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(max-width: 700px)").matches,
  );
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(max-width: 700px)");
    const onChange = (event: MediaQueryListEvent) => setSheet(event.matches);
    setSheet(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const saved = useRef(loadGeometry(id)).current;
  // Bounds (operator order 2026-11-21): saved geometry is never trusted
  // blindly — a size persisted on a big screen (or dragged huge) must
  // not reopen covering a smaller viewport. Clamp size and position to
  // the current viewport so the window always opens inside the stage
  // with clear margins; the clamped values are what get re-saved.
  const initialSize = clampWindowSize(
    saved?.w ?? initialWidth,
    saved?.h ?? initialHeight,
    window.innerWidth,
    window.innerHeight,
  );
  const initialPosition = clampWindowPosition(
    saved?.x ?? 120,
    saved?.y ?? 90,
    initialSize.w,
    initialSize.h,
    window.innerWidth,
    window.innerHeight,
  );
  const [position, setPosition] = useState(initialPosition);
  const [size, setSize] = useState(initialSize);
  const [minimized, setMinimized] = useState(saved?.minimized ?? false);
  const [maximized, setMaximized] = useState(false);
  const drag = useRef<{ mode: "move" | "resize"; dx: number; dy: number } | null>(null);
  const winRef = useRef<HTMLElement>(null);

  // THE PRESENTATION (owner order 2026-12-07): while this
  // window stands, the stage's deity stands aside for it.
  useEffect(() => registerPanel(id), [id]);

  // THE FADE BACK (the same order): X does not cut the
  // window out from under him — it plays the fade back into
  // the background (the --closing dress, §53), then closes
  // for real. A second press while it fades does nothing.
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    },
    [],
  );
  const requestClose = useCallback(() => {
    if (closing) return;
    setClosing(true);
    closeTimer.current = window.setTimeout(() => onClose(), 220);
  }, [closing, onClose]);

  useEffect(() => {
    saveGeometry(id, { ...position, ...size, minimized });
  }, [id, position, size, minimized]);

  // If the viewport itself shrinks (split screen, phone rotation, a
  // smaller browser pane), pull the window back inside the bounds
  // instead of leaving it covering the stage.
  useEffect(() => {
    const onViewportResize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const nextSize = clampWindowSize(size.w, size.h, vw, vh);
      setSize(nextSize);
      setPosition((current) =>
        clampWindowPosition(current.x, current.y, nextSize.w, minimized ? 40 : nextSize.h, vw, vh),
      );
    };
    window.addEventListener("resize", onViewportResize);
    return () => window.removeEventListener("resize", onViewportResize);
  }, [size, minimized]);

  const clamp = useCallback(
    (x: number, y: number) => {
      const rect = winRef.current?.getBoundingClientRect();
      const w = rect?.width ?? size.w;
      const h = minimized ? 40 : (rect?.height ?? size.h);
      return {
        x: Math.min(Math.max(x, 4), Math.max(4, window.innerWidth - w - 4)),
        y: Math.min(Math.max(y, 4), Math.max(4, window.innerHeight - h - 4)),
      };
    },
    [minimized, size.h, size.w],
  );

  const startDrag = (mode: "move" | "resize") => (event: ReactPointerEvent<HTMLElement>) => {
    // A sheet does not move (owner order 2026-12-08): on the
    // phone the drag and resize machinery never starts, so a
    // touch on the title bar can never shove the sheet around
    // or persist a geometry the desktop would inherit.
    if (sheet) return;
    if (event.button !== 0) return;
    // The bar's own buttons (minimize / maximize / close) keep their clicks:
    // starting a drag here captures the pointer to the bar, and a captured
    // pointer retargets the click to the bar — the button never receives
    // it, so pressing X appeared to resize the window instead of closing
    // it. Dragging starts from the bar itself, never from its buttons.
    if ((event.target as HTMLElement).closest?.("button")) return;
    const rect = event.currentTarget.closest(".floating-window")?.getBoundingClientRect();
    if (!rect) return;
    drag.current =
      mode === "move"
        ? { mode, dx: event.clientX - rect.left, dy: event.clientY - rect.top }
        : { mode, dx: rect.right - event.clientX, dy: rect.bottom - event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onMove = (event: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    if (d.mode === "move") {
      setPosition(clamp(event.clientX - d.dx, event.clientY - d.dy));
    } else {
      // Resize can grow the window only into the space left before the
      // viewport edge (minus the margin) — never past it, so a resize
      // can no longer make a window swallow the whole screen.
      const rect = winRef.current?.getBoundingClientRect();
      const left = rect?.left ?? 0;
      const top = rect?.top ?? 0;
      setSize((current) => ({
        w: Math.min(
          Math.max(WINDOW_MIN_WIDTH, event.clientX + d.dx - left),
          Math.max(WINDOW_MIN_WIDTH, window.innerWidth - left - WINDOW_MARGIN),
        ),
        h: Math.min(
          Math.max(WINDOW_MIN_HEIGHT, event.clientY + d.dy - top),
          Math.max(WINDOW_MIN_HEIGHT, window.innerHeight - top - WINDOW_MARGIN),
        ),
      }));
    }
  };

  const endDrag = (event: ReactPointerEvent<HTMLElement>) => {
    if (!drag.current) return;
    drag.current = null;
    event.currentTarget.releasePointerCapture(event.pointerId);
  };

  // Restoring from minimized brings the full height back: pull the
  // window inside the bounds first — while minimized it may sit at the
  // very bottom, where the full window would spill off-screen.
  const toggleMinimized = () => {
    if (minimized) {
      setPosition((current) =>
        clampWindowPosition(
          current.x,
          current.y,
          size.w,
          size.h,
          window.innerWidth,
          window.innerHeight,
        ),
      );
    }
    setMinimized((m) => !m);
  };

  // On the phone sheet the window is never minimized — a
  // saved minimized state from the desktop must not open as a
  // bare title bar on his phone; the sheet stands whole, and
  // the desktop state is exactly as he left it when he
  // returns to the big screen.
  const effectiveMinimized = minimized && !sheet;

  // THREE BUTTONS, THREE JOBS: X closes, maximize/restore fills the screen,
  // minus minimizes to the title bar.
  const maximizedStyle = maximized
    ? {
        left: 8,
        top: 8,
        width: window.innerWidth - 16,
        height: window.innerHeight - 16,
      }
    : undefined;

  return (
    <section
      ref={winRef}
      className={`floating-window${effectiveMinimized ? " floating-window--minimized" : ""}${maximized && !sheet ? " floating-window--maximized" : ""}${fitContentHeight && !effectiveMinimized && !maximized ? " floating-window--fit" : ""}${closing ? " floating-window--closing" : ""}${sheet ? " floating-window--sheet" : ""}`}
      style={
        sheet
          ? undefined
          : maximized
            ? maximizedStyle
            : fitContentHeight && !minimized
              ? {
                  left: position.x,
                  top: position.y,
                  width: size.w,
                  maxHeight: "calc(100dvh - 16px)",
                }
              : {
                  left: position.x,
                  top: position.y,
                  width: size.w,
                  height: minimized ? undefined : size.h,
                }
      }
      aria-label={title}
    >
      <header
        className="floating-window__bar"
        onPointerDown={startDrag("move")}
        onPointerMove={onMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={sheet ? undefined : toggleMinimized}
      >
        <span className="floating-window__title" style={{ color: accent }}>
          {title}
        </span>
        <span className="floating-window__buttons">
          {/* THE SHEET'S ONE KEY (owner order 2026-12-08): on
              the phone there is nothing to minimize to and
              nothing to maximize from — the sheet already
              fills the screen. Only the close key stands, at
              full size: the phone's back. */}
          {!sheet && (
            <button
              type="button"
              className="floating-window__button"
              onClick={() => {
                setMaximized(false);
                toggleMinimized();
              }}
              aria-label={minimized ? `Restore ${title}` : `Minimize ${title}`}
            >
              <Minus aria-hidden="true" />
            </button>
          )}
          {!sheet && (
            <button
              type="button"
              className="floating-window__button"
              onClick={() => {
                setMinimized(false);
                setMaximized((m) => !m);
              }}
              aria-label={maximized ? `Restore ${title} size` : `Maximize ${title}`}
            >
              {maximized ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
            </button>
          )}
          <button
            type="button"
            className="floating-window__button"
            onClick={requestClose}
            aria-label={`Close ${title}`}
          >
            <X aria-hidden="true" />
          </button>
        </span>
      </header>
      {!effectiveMinimized && <div className="floating-window__body">{children}</div>}
      {!effectiveMinimized && !sheet && (
        <div
          className="floating-window__grip"
          onPointerDown={startDrag("resize")}
          onPointerMove={onMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          aria-hidden="true"
        />
      )}
    </section>
  );
}
