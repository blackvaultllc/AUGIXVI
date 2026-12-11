/**
 * STOOD DOWN (owner order 2026-12-10 ~22:26 CST — "The
 * Matrix is supposed to be inside of him... the Matrix
 * that's going down is supposed to be going down inside his
 * box too, to make him feel like he's in the Matrix."): this
 * component is NO LONGER RENDERED anywhere. Its separate
 * inside rain — its own binary at 14px cells on an opaque
 * ground, the whole canvas dimmed to 0.55 — read lighter
 * and other than the stage's one rain outside the box, the
 * matrix-match fault in a second coat. The seat's box now
 * carries no canvas and no ground of its own: the stage's
 * ONE rain falls behind the seat and shows through the box
 * around him, identical inside and out, continuous across
 * the edge. The component stands in the codebase unrendered,
 * like every superseded layer before it; the record of what
 * it was stands below.
 *
 * THE MATRIX LINING INSIDE OSIRIS'S CONTAINER (owner order
 * 2026-12-07 06:12 CST): Matrix code lining stands behind
 * Osiris INSIDE his container box — black, gold, and red,
 * his binary (pure 0/1 digits, fast, his data woven through
 * it in binary and hex-encoded form — see matrixWall.ts).
 * No border, no frame, no gold lining around the container:
 * the rain itself is the lining. One small canvas, seated
 * behind his medallion, aria-hidden, pointer-events none —
 * dress only, and cheap enough for a phone (one plane, the
 * model's own drop math, paused off-screen and when hidden,
 * one still frame under reduced motion).
 */
import { useEffect, useRef } from "react";
import {
  MATRIX_WALL_STEP_MS,
  createInsideGlyphSource,
  newMatrixDrop,
  stepMatrixDrops,
  type MatrixGlyphSource,
} from "./matrixWall";

const CELL_PX = 14;
const TRAIL = 9;

export function OsirisMatrixLining() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      ctx = null;
    }
    if (!ctx) return;
    const glyphSource: MatrixGlyphSource = createInsideGlyphSource();
    let drops: ReturnType<typeof newMatrixDrop>[] = [];
    let raf = 0;
    let lastStep = 0;
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const paint = (width: number, height: number) => {
      if (!ctx) return;
      const rows = Math.ceil(height / CELL_PX);
      ctx.fillStyle = "#050403";
      ctx.fillRect(0, 0, width, height);
      ctx.font = `${CELL_PX - 3}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      drops.forEach((drop, column) => {
        const x = column * CELL_PX + CELL_PX / 2;
        for (let offset = 0; offset < drop.glyphs.length; offset++) {
          const row = drop.head - offset;
          if (row < 0 || row > rows) continue;
          const fade = 1 - offset / drop.glyphs.length;
          ctx.globalAlpha = offset === 0 ? 0.95 : 0.2 + 0.55 * fade;
          // Gold streams; every seventh column burns red —
          // the house colors inside his binary, never blue.
          ctx.fillStyle =
            column % 7 === 3 ? (offset === 0 ? "#ffd9d2" : "#c22e28") : offset === 0 ? "#ffe98a" : "#c9a227";
          ctx.fillText(drop.glyphs[offset]!, x, row * CELL_PX);
        }
      });
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(2, Math.floor(rect.width));
      const height = Math.max(2, Math.floor(rect.height));
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      const columns = Math.max(2, Math.floor(width / CELL_PX));
      const rows = Math.ceil(height / CELL_PX);
      while (drops.length < columns) drops.push(newMatrixDrop(rows, TRAIL, Math.random, glyphSource));
      drops = drops.slice(0, columns);
      paint(width, height);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (document.hidden) return;
      if (now - lastStep < MATRIX_WALL_STEP_MS) return;
      lastStep = now;
      const rows = Math.ceil(canvas.height / CELL_PX);
      drops = stepMatrixDrops(drops, rows, TRAIL, Math.random, glyphSource);
      paint(canvas.width, canvas.height);
    };
    if (!reduced) raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="osiris-matrix-lining" aria-hidden="true" />;
}
