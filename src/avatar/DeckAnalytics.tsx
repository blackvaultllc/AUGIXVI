/**
 * THE ANALYTICS SCREEN (owner order 2026-12-14 ~16:27 CST:
 * "Another good screen to put inside the container box is
 * the screen for an analytical graph — like looking at a
 * heartbeat, or maybe the image of the DNA spinning
 * around.").
 *
 * It opens in the stage container box like the deck's
 * other windows, and it carries two things:
 *
 * - THE TRACE — a heartbeat-style analytical line plotting
 *   a REAL measured signal of the construct itself: the
 *   seat's measured speech level (the bridge's own level,
 *   the same reading that drives the mouth light), sampled
 *   ten times a second into a rolling ninety seconds and
 *   drawn as it was measured. It is labeled on its face
 *   with what it is and where it comes from. At rest the
 *   line rests — the seat is silent, and the trace says so
 *   by standing flat; it never draws a pretend pulse. If
 *   the level cannot be read on a surface, the trace reads
 *   UNAVAILABLE and draws nothing.
 * - THE HELIX — the spinning DNA visual from his DNA area
 *   (DnaHelix.tsx, the same component), turning beside the
 *   trace.
 */
import { useEffect, useRef } from "react";
import { DnaHelix } from "./DnaHelix";

const SAMPLE_MS = 100;
const SAMPLE_COUNT = 900; // ninety seconds at ten samples a second

export function DeckAnalytics({ level }: { level: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const samplesRef = useRef<number[]>([]);
  const levelRef = useRef(level);
  levelRef.current = level;
  const available = typeof level === "number" && Number.isFinite(level);

  useEffect(() => {
    if (!available) return;
    const id = setInterval(() => {
      const samples = samplesRef.current;
      samples.push(Math.max(0, Math.min(1, levelRef.current)));
      if (samples.length > SAMPLE_COUNT) samples.splice(0, samples.length - SAMPLE_COUNT);
      const canvas = canvasRef.current;
      if (!canvas) return;
      let ctx: CanvasRenderingContext2D | null = null;
      try {
        ctx = canvas.getContext("2d");
      } catch {
        ctx = null;
      }
      if (!ctx) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(60, Math.floor(rect.width));
      const h = Math.max(40, Math.floor(rect.height));
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      // The resting line and the quarter grid — the chart's
      // own furniture, drawn from the measure, not the data.
      ctx.strokeStyle = "rgba(255, 217, 77, 0.18)";
      ctx.lineWidth = 1;
      for (const frac of [0.25, 0.5, 0.75]) {
        ctx.beginPath();
        ctx.moveTo(0, h * frac);
        ctx.lineTo(w, h * frac);
        ctx.stroke();
      }
      // The measured trace itself.
      ctx.strokeStyle = "rgba(255, 84, 64, 0.95)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      const n = samples.length;
      for (let i = 0; i < n; i++) {
        const x = (i / (SAMPLE_COUNT - 1)) * w;
        const y = h - 6 - samples[i]! * (h - 14);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }, SAMPLE_MS);
    return () => clearInterval(id);
  }, [available]);

  return (
    <div className="office-deck__analytics">
      <p className="office-deck__note">
        THE TRACE — THE SEAT&rsquo;S MEASURED SPEECH LEVEL, LIVE FROM THE BRIDGE, SAMPLED TEN
        TIMES A SECOND OVER A ROLLING NINETY SECONDS. AT REST IT RESTS: NO VOICE, NO PULSE
        DRAWN.
      </p>
      {available ? (
        <canvas
          ref={canvasRef}
          className="office-deck__analytics-trace"
          style={{ width: "100%", height: 120 }}
          role="img"
          aria-label="Analytical trace — the seat's measured speech level over the last ninety seconds"
        />
      ) : (
        <p className="office-deck__note">
          UNAVAILABLE — the speech level cannot be read on this surface, so no trace is drawn.
        </p>
      )}
      <p className="office-deck__note">THE HELIX — FROM HIS DNA AREA</p>
      <DnaHelix height={170} />
    </div>
  );
}
