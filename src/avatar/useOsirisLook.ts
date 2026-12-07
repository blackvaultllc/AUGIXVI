/**
 * THE LOOK CLOCK (owner order 2026-12-01): runs Osiris's own
 * looks (osirisLook.ts) for the face that asks for them —
 * AugiePresence in his medallion only. A look is held for a
 * varied span, then the gaze travels to the next; while he
 * SPEAKS he returns to center and holds it (a god addressing
 * the Captain looks at him). Reduced motion: the clock never
 * starts — he stands exactly as he did before this layer
 * existed. Off (the panel face): nothing runs at all.
 */
import { useEffect, useRef, useState } from "react";
import {
  nextOsirisLook,
  nextOsirisTilt,
  osirisLookHoldMs,
  osirisLookTransform,
  osirisLookTransitionMs,
  osirisTiltHoldMs,
  type OsirisLookDirection,
} from "./osirisLook";

export function useOsirisLook(
  enabled: boolean,
  speaking: boolean,
  gesture: "nod" | "shake" | null = null,
): {
  transform: string;
  transitionMs: number;
  direction: OsirisLookDirection;
} {
  const [direction, setDirection] = useState<OsirisLookDirection>("center");
  const [transitionMs, setTransitionMs] = useState(1100);
  const speakingRef = useRef(speaking);
  speakingRef.current = speaking;

  // Speaking pulls him back to center promptly, whatever the clock held.
  useEffect(() => {
    if (speaking) {
      setDirection("center");
      setTransitionMs(700);
    }
  }, [speaking]);

  useEffect(() => {
    if (!enabled) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let alive = true;
    let timer = 0;
    const step = () => {
      if (!alive) return;
      setTransitionMs(osirisLookTransitionMs());
      setDirection((current) =>
        speakingRef.current ? "center" : nextOsirisLook(current),
      );
      timer = window.setTimeout(step, osirisLookHoldMs());
    };
    timer = window.setTimeout(step, osirisLookHoldMs());
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [enabled]);

  // THE ANSWER IN MOTION (owner order 2026-12-01): while a
  // gesture stands — a yes-led reply's nod, a no-led reply's
  // shake (osirisCamera.ts: replyGesture, derived by the stage
  // from the line he is actually speaking) — his head carries
  // it: two swings, decaying, about a second and a half, then
  // he is still. It runs on its own rAF (the look transition
  // would smear it), and reduced motion stands it down
  // entirely — the words still carry the answer.
  const [gestureTransform, setGestureTransform] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled || !gesture) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const start = performance.now();
    const DURATION = 1500;
    const tick = (now: number) => {
      const t = (now - start) / DURATION;
      if (t >= 1) {
        setGestureTransform(null);
        return;
      }
      const swing = Math.sin(t * Math.PI * 4) * (1 - t) * 7;
      setGestureTransform(
        gesture === "nod"
          ? `perspective(880px) rotateX(${(-swing).toFixed(2)}deg)`
          : `perspective(880px) rotateY(${swing.toFixed(2)}deg)`,
      );
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      setGestureTransform(null);
    };
  }, [enabled, gesture]);

  // THE HEAD TILT'S OWN CLOCK (Part I, owner order
  // 2026-12-07): a slight tilt drawn and held on a slower,
  // unrelated clock — the gaze and the tilt never sync into
  // a loop the eye can learn.
  const [tiltDeg, setTiltDeg] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let alive = true;
    let timer = 0;
    const step = () => {
      if (!alive) return;
      setTiltDeg(nextOsirisTilt());
      timer = window.setTimeout(step, osirisTiltHoldMs());
    };
    timer = window.setTimeout(step, osirisTiltHoldMs());
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [enabled]);

  return {
    transform:
      gestureTransform ?? `${osirisLookTransform(direction)} rotateZ(${tiltDeg}deg)`,
    transitionMs: gestureTransform ? 0 : transitionMs,
    direction,
  };
}
