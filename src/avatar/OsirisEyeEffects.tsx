/**
 * OSIRIS'S EYE EFFECTS — the paint (owner order 2026-12-01;
 * the data and the law live in osirisEyes.ts). Rendered inside
 * his face disc (AugiePresence), over the clips, under nothing
 * else: two displays, one per eye, each centered dead on his
 * grounded pupil. Pure dress — pointer-events none, aria-hidden,
 * no state of its own beyond the rain's own drops.
 *
 * - battle: a deep super-red glow standing in each eye.
 * - processing: gold binary raining down inside each eye —
 *   the house's own matrix rain at eye scale, real falling
 *   0s and 1s on a small canvas per eye. Reduced motion: one
 *   still frame, the way the Matrix Wall itself rests.
 */
import { useEffect, useRef, type CSSProperties } from "react";
import {
  OSIRIS_EYE_CENTERS,
  OSIRIS_EYE_DISPLAY,
  type OsirisEyeMode,
} from "./osirisEyes";

function eyeStyle(center: { x: number; y: number }): CSSProperties {
  return {
    left: `${center.x}%`,
    top: `${center.y}%`,
    width: `${OSIRIS_EYE_DISPLAY.w}%`,
    height: `${OSIRIS_EYE_DISPLAY.h}%`,
  };
}

function EyeRain({ center }: { center: { x: number; y: number } }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      ctx = null; // a canvas that cannot paint simply never rains
    }
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;
    const CELL = 16;
    const COLS = Math.max(2, Math.floor(W / CELL));
    const ROWS = Math.ceil(H / CELL);
    interface Drop {
      head: number;
      glyphs: string;
    }
    const glyphs = () =>
      Array.from({ length: 5 }, () => (Math.random() < 0.5 ? "0" : "1")).join("");
    let drops: Drop[] = Array.from({ length: COLS }, () => ({
      head: Math.floor(Math.random() * ROWS),
      glyphs: glyphs(),
    }));
    const paint = () => {
      ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
      ctx.fillRect(0, 0, W, H);
      ctx.font = `${CELL - 3}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      drops.forEach((drop, column) => {
        const x = (column + 0.5) * CELL;
        [...drop.glyphs].forEach((glyph, offset) => {
          const row = drop.head - offset;
          if (row < 0 || row >= ROWS) return;
          ctx.globalAlpha =
            offset === 0 ? 1 : 0.3 + 0.6 * (1 - offset / drop.glyphs.length);
          ctx.fillStyle = offset === 0 ? "#ffe98a" : "#c9a227";
          ctx.fillText(glyph, x, row * CELL);
        });
      });
      ctx.globalAlpha = 1;
    };
    paint();
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return; // one still frame of the rain — his eyes at rest
    let raf = 0;
    let last = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 90) return;
      last = now;
      drops = drops.map((drop) =>
        drop.head - drop.glyphs.length > ROWS
          ? { head: -1, glyphs: glyphs() }
          : { ...drop, head: drop.head + 1 },
      );
      paint();
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={ref}
      className="osiris-eye-fx__rain"
      width={120}
      height={80}
      style={eyeStyle(center)}
      aria-hidden="true"
    />
  );
}

export function OsirisEyeEffects({ mode }: { mode: OsirisEyeMode }) {
  if (mode === "normal") return null;
  return (
    <div className="osiris-eye-fx" data-eye-mode={mode} aria-hidden="true">
      {mode === "battle" ? (
        <>
          <span
            className="osiris-eye-fx__glow"
            style={eyeStyle(OSIRIS_EYE_CENTERS.left)}
          />
          <span
            className="osiris-eye-fx__glow"
            style={eyeStyle(OSIRIS_EYE_CENTERS.right)}
          />
        </>
      ) : (
        <>
          <EyeRain center={OSIRIS_EYE_CENTERS.left} />
          <EyeRain center={OSIRIS_EYE_CENTERS.right} />
        </>
      )}
    </div>
  );
}
