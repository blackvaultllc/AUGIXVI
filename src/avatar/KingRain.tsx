import { useEffect, useRef } from "react";
import { SANDBOX_CODE_WORDS, SANDBOX_CREED, SANDBOX_GLYPHS } from "./sandboxRain";

/**
 * THE FIELD BEHIND THE KING (owner ruling, voice call
 * 2026-12-11 ~10:54 CST): the lines inside his clip —
 * blue and red Matrix lines raining down, some lines red,
 * some blue — are the lines of this field, running
 * concurrently with his clips so the figure and the room
 * read as one space, not a video pasted on top. The field
 * is the King's own: it stands behind his presence only.
 * The stage's Matrix (black, gold, red — the standing law)
 * is untouched by it and stands as it always has inside
 * Osiris's arrangement.
 *
 * HIS CODE RIDES IN IT (his ruling ~11:09 CST): the
 * streams carry the construct's own word list and creed —
 * the same tokens the house Matrix carries (sandboxRain.ts)
 * — spelled letter by letter down the falling streams.
 *
 * The painter carries no readings and claims no data —
 * it is dress, the foundation made visible, like the
 * rain it stands beside.
 */

const FONT_PX = 11;
const FADE_ALPHA = 0.085;
const TOKEN_CHANCE = 0.34;
const RED_CHANCE = 0.38;

type Stream = {
  x: number;
  y: number;
  speed: number;
  red: boolean;
  word: string | null;
  wordPos: number;
};

function pickWord(): string | null {
  if (Math.random() >= TOKEN_CHANCE) return null;
  // Now and then, the full creed rides one stream.
  if (Math.random() < 0.14) return SANDBOX_CREED.replace(/ /g, "");
  return SANDBOX_CODE_WORDS[Math.floor(Math.random() * SANDBOX_CODE_WORDS.length)] ?? null;
}

export function KingRain() {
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
    const context = ctx;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let streams: Stream[] = [];
    let width = 0;
    let height = 0;
    let lastPaint = 0;

    const seed = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.fillStyle = "#020409";
      context.fillRect(0, 0, width, height);
      const columns = Math.max(8, Math.floor(width / (FONT_PX + 6)));
      streams = Array.from({ length: columns }, (_, i) => ({
        x: (i + 0.5) * (width / columns),
        y: Math.random() * (height / FONT_PX),
        speed: 0.35 + Math.random() * 0.65,
        red: Math.random() < RED_CHANCE,
        word: pickWord(),
        wordPos: 0,
      }));
    };

    const glyphFor = (stream: Stream): string => {
      if (stream.word) {
        const ch = stream.word[stream.wordPos % stream.word.length] ?? "";
        stream.wordPos += 1;
        if (stream.wordPos >= stream.word.length * 2) {
          stream.word = pickWord();
          stream.wordPos = 0;
        }
        return ch;
      }
      return SANDBOX_GLYPHS[Math.floor(Math.random() * SANDBOX_GLYPHS.length)] ?? "0";
    };

    const step = (now: number) => {
      // The phone trim's cadence, carried here as the
      // standing measure: at most every ~33ms.
      if (now - lastPaint < 33) return;
      lastPaint = now;
      context.fillStyle = `rgba(2, 4, 9, ${FADE_ALPHA})`;
      context.fillRect(0, 0, width, height);
      context.font = `bold ${FONT_PX}px "Courier New", monospace`;
      context.textAlign = "center";
      for (const stream of streams) {
        const ch = glyphFor(stream);
        const yPx = stream.y * FONT_PX;
        // The head burns near-white; the body carries the
        // stream's color — blue leading, red the accent,
        // the clip's own lines.
        context.fillStyle = stream.red ? "rgba(255, 210, 200, 0.95)" : "rgba(210, 240, 255, 0.95)";
        context.fillText(ch, stream.x, yPx);
        context.fillStyle = stream.red ? "rgba(255, 45, 45, 0.78)" : "rgba(56, 150, 248, 0.72)";
        context.fillText(ch, stream.x, yPx - FONT_PX);
        stream.y += stream.speed;
        if (yPx > height + FONT_PX * 4 && Math.random() < 0.4) {
          stream.y = Math.random() * -8;
          stream.red = Math.random() < RED_CHANCE;
          stream.word = pickWord();
          stream.wordPos = 0;
        }
      }
    };

    const paint = (now: number) => {
      raf = requestAnimationFrame(paint);
      step(now);
    };

    seed();
    if (reduced) {
      // One still field, painted by hand — the motion law
      // of the house stands for this field too.
      lastPaint = Number.NEGATIVE_INFINITY;
      const base = performance.now();
      for (let i = 0; i < 40; i++) step(base + i * 40);
    } else {
      raf = requestAnimationFrame(paint);
    }
    const observer = new ResizeObserver(() => seed());
    observer.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="king-rain" aria-hidden="true" />;
}
