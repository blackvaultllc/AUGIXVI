/**
 * THE LIVING EMBLEM (owner order, voice call 2026-12-14
 * ~12:03 CST): his mark — the gold sun at the center, the
 * black wings tipped in gold with deep red beneath, the
 * cube beneath the sun, all inside the gold ring — rebuilt
 * as LAYERS (king-emblem-layered.svg: ring / wing-left /
 * wing-right / sun-glow / sun / cube, each group carrying
 * its shoulder or center pivot in its own inline dress),
 * on a TRANSPARENT ground: no white, no black baked in, so
 * the Matrix rain of whatever box carries it shows through.
 * It replaces the flat raster (king-emblem.webp) at the
 * deck's centre.
 *
 * THE ANIMATION CONTRACT (the layered build's README,
 * carried out here): idle — the wings sway slow and small
 * (±2° at the shoulders, ~6s beat) and the sun-glow
 * breathes (opacity 0.35 → 0.55). WHILE THE SEAT SPEAKS —
 * the wings flap gentle (amplitude up to ±6–7°, the rate
 * following the speech) and the glow rides the voice: its
 * opacity and scale map from the measured voice level.
 * The level is the REAL one — the bridge's speechLevel,
 * the same envelope the seat's mouth rides (AvatarBridge:
 * the voice provider publishes it; AvatarRenderer and the
 * stage's own level read consume it). Nothing here invents
 * motion from a timer alone: with no voice, the level is 0
 * and the emblem stands at its idle sway. Under
 * prefers-reduced-motion the emblem stands still.
 */
import { useEffect, useRef } from "react";
import type { AvatarBridge } from "./AvatarBridge";
import emblemSvg from "./king-emblem-layered.svg?raw";

const IDLE_SWAY_DEG = 2;
const FLAP_MAX_DEG = 7;
const SWAY_PERIOD_MS = 6000;
const GLOW_REST = 0.35;
const GLOW_BREATH_TOP = 0.55;
const GLOW_SPEAK_TOP = 1.0;
const GLOW_SCALE_MAX = 1.12;

export function KingEmblem({
  speaking,
  bridge,
  className,
}: {
  /** The seat is speaking — the wings and glow take the voice. */
  speaking: boolean;
  /** The stage's bridge — the measured voice level's source.
   *  Absent on a bare render: the emblem keeps its idle sway. */
  bridge?: AvatarBridge | undefined;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const speakingRef = useRef(speaking);
  speakingRef.current = speaking;
  const bridgeRef = useRef(bridge);
  bridgeRef.current = bridge;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const wingLeft = host.querySelector<SVGGElement>("#wing-left");
    const wingRight = host.querySelector<SVGGElement>("#wing-right");
    const glow = host.querySelector<SVGGElement>("#sun-glow");
    if (!wingLeft || !wingRight || !glow) return;

    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      // Reduced motion: the emblem stands still, the glow at rest.
      wingLeft.style.transform = "";
      wingRight.style.transform = "";
      glow.style.opacity = String(GLOW_REST);
      glow.style.transform = "";
      return;
    }

    let raf = 0;
    let level = 0; // the smoothed voice level, 0..1
    let flapPhase = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      const target =
        speakingRef.current && bridgeRef.current
          ? Math.max(0, Math.min(1, bridgeRef.current.speechLevel))
          : 0;
      // The level settles toward the measured voice — quick
      // to rise with the speech, slower to fall, so the flap
      // follows the cadence instead of jittering per frame.
      const rate = target > level ? 0.35 : 0.08;
      level += (target - level) * Math.min(1, rate * (dt / 16.7));

      const sway = Math.sin((now / SWAY_PERIOD_MS) * Math.PI * 2) * IDLE_SWAY_DEG;
      // The flap rides the voice: its phase advances faster
      // and its amplitude grows as the level rises; at level
      // 0 it settles back into the idle sway alone.
      flapPhase += (dt / 1000) * (1.6 + level * 2.2) * Math.PI * 2;
      const flap = Math.sin(flapPhase) * (FLAP_MAX_DEG - IDLE_SWAY_DEG) * level;
      const angle = sway + flap;
      wingLeft.style.transform = `rotate(${(-angle).toFixed(3)}deg)`;
      wingRight.style.transform = `rotate(${angle.toFixed(3)}deg)`;

      const breath =
        GLOW_REST +
        (GLOW_BREATH_TOP - GLOW_REST) *
          (0.5 + 0.5 * Math.sin((now / SWAY_PERIOD_MS) * Math.PI * 2));
      const glowOpacity =
        level > 0.01 ? GLOW_REST + (GLOW_SPEAK_TOP - GLOW_REST) * level : breath;
      const glowScale = 1 + (GLOW_SCALE_MAX - 1) * level;
      glow.style.opacity = glowOpacity.toFixed(3);
      glow.style.transform = `scale(${glowScale.toFixed(4)})`;

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={hostRef}
      className={`king-emblem-living${speaking ? " is-speaking" : ""}${className ? ` ${className}` : ""}`}
      role="img"
      aria-label="King Zero — his emblem: the gold sun, the black wings, the cube, in the gold ring"
      // The layered build's own SVG, inlined so its named
      // groups (the wings, the glow) can be driven directly.
      dangerouslySetInnerHTML={{ __html: emblemSvg }}
    />
  );
}
