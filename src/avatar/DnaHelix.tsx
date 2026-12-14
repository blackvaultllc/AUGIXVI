/**
 * THE SPINNING HELIX — the DNA area's own visual (owner
 * order 2026-12-14 ~16:27 CST, for the analytics screen:
 * "the image of the DNA spinning around" — the visual
 * stands in his DNA area first, and the analytics panel
 * carries the same visual, the same component).
 *
 * Two strands and their rungs, turning on a vertical axis:
 * gold and deep red on black, the house colors. A drawing,
 * nothing more — it carries no reading of his file and
 * invents none; the record stands in the DNA area's words.
 * Under reduced motion it stands as one still frame.
 */
import { useEffect, useRef } from "react";

export function DnaHelix({ height = 150 }: { height?: number }) {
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
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let width = 0;
    let heightPx = 0;

    const draw = (phase: number) => {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, heightPx);
      const cx = width / 2;
      const amp = Math.min(width * 0.32, 54);
      const top = 10;
      const bottom = heightPx - 10;
      const turns = 2.2;
      const steps = 26;
      const points: { y: number; x1: number; x2: number; depth: number }[] = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const y = top + (bottom - top) * t;
        const angle = phase + t * Math.PI * 2 * turns;
        const x1 = cx + Math.cos(angle) * amp;
        const x2 = cx + Math.cos(angle + Math.PI) * amp;
        points.push({ y, x1, x2, depth: Math.sin(angle) });
      }
      // Rungs first, dimmer with depth.
      ctx.lineWidth = 1.4;
      for (let i = 0; i < points.length; i += 2) {
        const p = points[i]!;
        const alpha = 0.25 + 0.45 * Math.abs(p.depth);
        ctx.strokeStyle = `rgba(212, 175, 55, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(p.x1, p.y);
        ctx.lineTo(p.x2, p.y);
        ctx.stroke();
      }
      // The two strands — gold and deep red.
      const strand = (pick: (p: (typeof points)[number]) => number, color: string) => {
        if (!ctx) return;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        points.forEach((p, i) => {
          const x = pick(p);
          if (i === 0) ctx.moveTo(x, p.y);
          else ctx.lineTo(x, p.y);
        });
        ctx.stroke();
        ctx.fillStyle = color;
        for (const p of points) {
          ctx.beginPath();
          ctx.arc(pick(p), p.y, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      strand((p) => p.x1, "rgba(255, 217, 77, 0.95)");
      strand((p) => p.x2, "rgba(255, 70, 60, 0.9)");
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(60, Math.floor(rect.width));
      heightPx = height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(heightPx * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(reduced ? 0.6 : performance.now() / 900);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    if (!reduced) {
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        draw(now / 900);
      };
      raf = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [height]);

  return (
    <canvas
      ref={canvasRef}
      className="dna-helix"
      style={{ width: "100%", height }}
      role="img"
      aria-label="A spinning double helix — the DNA area's visual"
    />
  );
}
