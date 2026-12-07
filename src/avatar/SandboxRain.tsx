/**
 * THE SANDBOX MATRIX — the canvas half (owner order
 * 2026-12-07 13:17 CST): the rain from the Matrix Rain
 * Sandbox, painted the sandbox's own way — one flat canvas,
 * gold and red streams on black, heads near-white with a
 * glow, trails fading toward black, his code spelling down
 * the streams. It stands as the LOGIN background, as the
 * STAGE background, inside the Captain's Office, and inside
 * the Command Deck's Osiris box and Matrix window — the same
 * rain everywhere he looks (the model — glyphs, words,
 * palettes, column math — lives in sandboxRain.ts, ported
 * from the sandbox value for value).
 *
 * The construct's performance law rides it, as it rides
 * every wall: the canvas paints at most at devicePixelRatio
 * 2, pauses when off-screen or when the page is hidden, and
 * stands as one still frame under reduced motion. His rain
 * settings (rainSettings.ts — density, speed, pause, set per
 * side in his operator panel) ride this rain the way they
 * rode the wall: the sandbox's standing density and speed
 * are the base, his multipliers bend them.
 *
 * Pure dress: aria-hidden, pointer-events none. It carries
 * no reading and invents nothing.
 */
import { useEffect, useRef, useState } from "react";
import {
  SANDBOX_DENSITY,
  SANDBOX_FONT_SIZE,
  SANDBOX_GOLD,
  SANDBOX_RED,
  SANDBOX_SPEED_LEVEL,
  SANDBOX_SPEED_STEPS,
  makeSandboxColumn,
  sandboxColumnGlyphs,
  sandboxWakeRoll,
  stepSandboxColumn,
  type SandboxColumn,
} from "./sandboxRain";
import {
  loadRainSettings,
  subscribeRainSettings,
  type RainSettings,
  type RainSurface,
} from "./rainSettings";
import "./phone-fix-pass.css";

/** The standing rain settings for one surface, heard live — the wall's own hook, kept. */
function useRainSettings(surface: RainSurface): RainSettings {
  const [settings, setSettings] = useState<RainSettings>(() => loadRainSettings(surface));
  useEffect(() => {
    setSettings(loadRainSettings(surface));
    return subscribeRainSettings(surface, () => setSettings(loadRainSettings(surface)));
  }, [surface]);
  return settings;
}

export function SandboxRain({
  surface,
  variant = "fill",
  fontSize = SANDBOX_FONT_SIZE,
  weave = false,
}: {
  /** Which side's rain settings bend this rain: the front door is "outside", everything signed-in is "inside". */
  surface: RainSurface;
  /** "page" stands fixed behind a whole page (the login); "stage" takes the stage's background layer; "fill" fills its box (the Office, the Deck). */
  variant?: "page" | "stage" | "fill";
  /** The glyph measure — the sandbox's 34 on full surfaces, smaller inside the Deck's boxes. */
  fontSize?: number;
  /**
   * The front door's cover marker: the LANDING rain only wears
   * data-weave — the cover belongs to the front alone, and the
   * secure screens inside the door stand in the plain rain
   * (the standing gate law, kept with the new rain).
   */
  weave?: boolean;
}) {
  const settings = useRainSettings(surface);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      ctx = null; // a canvas that cannot hand out a context simply never rains
    }
    if (!ctx) return;

    const density = Math.min(1, Math.max(0.05, SANDBOX_DENSITY * settings.density));
    const speedStep = (SANDBOX_SPEED_STEPS[SANDBOX_SPEED_LEVEL] ?? 1.1) * settings.speed;
    const headBlur = 16 * (fontSize / SANDBOX_FONT_SIZE);
    const bodyBlur = 6 * (fontSize / SANDBOX_FONT_SIZE);

    let columns: SandboxColumn[] = [];
    let width = 0;
    let height = 0;
    let raf = 0;
    let lastTime = 0;
    let visible = true;
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const paintColumn = (column: SandboxColumn) => {
      if (!ctx) return;
      const headRow = Math.floor(column.y);
      const px = column.x;
      const py = headRow * fontSize;
      if (py <= -fontSize || py >= height + fontSize) return;
      const palette = column.red ? SANDBOX_RED : SANDBOX_GOLD;
      const glyphs = sandboxColumnGlyphs(column, headRow);
      /* Bright head glyph with glow */
      ctx.shadowColor = `rgba(${palette.body}, 0.9)`;
      ctx.shadowBlur = headBlur;
      ctx.fillStyle = `rgb(${palette.head})`;
      ctx.fillText(glyphs.head, px, py);
      /* Body glyph just above the head, full color */
      ctx.shadowBlur = bodyBlur;
      ctx.fillStyle = `rgba(${palette.body}, 0.95)`;
      ctx.fillText(glyphs.body, px, py - fontSize);
      /* A second body glyph, dimmer, for depth */
      if (column.token || Math.random() < 0.7) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = `rgba(${palette.body}, 0.55)`;
        ctx.fillText(glyphs.body2, px, py - fontSize * 2);
      }
      ctx.shadowBlur = 0;
    };

    const paintStill = () => {
      if (!ctx) return;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, width, height);
      ctx.font = `700 ${fontSize}px 'Courier New', 'MS Gothic', monospace`;
      ctx.textBaseline = "top";
      for (const column of columns) if (column.active) paintColumn(column);
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(2, Math.floor(rect.width));
      height = Math.max(2, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pxWidth = Math.floor(width * dpr);
      const pxHeight = Math.floor(height * dpr);
      if (canvas.width !== pxWidth) canvas.width = pxWidth;
      if (canvas.height !== pxHeight) canvas.height = pxHeight;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (ctx) {
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, width, height);
      }
      const colCount = Math.ceil(width / fontSize) + 1;
      columns = [];
      for (let i = 0; i < colCount; i++) columns.push(makeSandboxColumn(i * fontSize, Math.random, density));
      if (reduced || settings.paused) paintStill();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(wrap);

    const visibility =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(
            (entries) => {
              visible = entries.some((entry) => entry.isIntersecting);
            },
            { threshold: 0.02 },
          )
        : null;
    visibility?.observe(wrap);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!ctx || !visible || document.hidden || settings.paused) {
        lastTime = now;
        return;
      }
      const dt = Math.min((now - lastTime) / 16.667, 4) || 1;
      lastTime = now;
      /* Fade previous frame toward black -> long glowing trails */
      ctx.fillStyle = "rgba(0, 0, 0, 0.085)";
      ctx.fillRect(0, 0, width, height);
      ctx.font = `700 ${fontSize}px 'Courier New', 'MS Gothic', monospace`;
      ctx.textBaseline = "top";
      for (const column of columns) {
        if (!column.active) {
          if (sandboxWakeRoll(Math.random, density)) column.active = true;
          else continue;
        }
        stepSandboxColumn(column, column.speed * speedStep * dt, height, fontSize, Math.random, density);
        paintColumn(column);
      }
    };
    if (!reduced && !settings.paused) {
      raf = requestAnimationFrame((t) => {
        lastTime = t;
        raf = requestAnimationFrame(frame);
      });
    }

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      visibility?.disconnect();
    };
  }, [surface, fontSize, settings.density, settings.speed, settings.paused]);

  return (
    <div
      ref={wrapRef}
      className={`sandbox-rain sandbox-rain--${variant}`}
      data-rain-surface={surface}
      data-weave={weave ? "true" : undefined}
      data-full-cover={variant === "page" ? "true" : undefined}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="sandbox-rain__canvas" aria-hidden="true" />
    </div>
  );
}
