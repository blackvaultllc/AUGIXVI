import { useEffect, useMemo, useRef } from "react";
import {
  SERPENT_SEGMENTS,
  SERPENT_VIEW_HEIGHT,
  SERPENT_VIEW_WIDTH,
  serpentPoseAt,
  type SerpentPose,
} from "./agamossSerpent";

/**
 * AGAMOSS — THE LIVING SERPENT, DRAWN (owner order
 * 2026-12-14). The pose comes from agamossSerpent.ts —
 * pure geometry, one 28-second loop: the serpent patrols
 * his circuit with a traveling wave running head to tail,
 * the forebody risen the python's way. THE PYTHON FORM
 * (owner order 2026-12-14 13:30 CST): Agamoss is eke —
 * the sacred python, protector of Ala, as his people's
 * record gives it: a long python body, the python's own
 * bearing, NO cobra hood, no cartoon. His colors are his
 * people's only — black, gold, and deep red; NO WHITE
 * stands on him anywhere (the 2026-12-11 black-and-white
 * design is superseded by this order). The cybernetic
 * finish stands: circuit traces etched along the plates,
 * gold blotches down the back, and sensor eyes — gold —
 * that glow as they sweep.
 *
 * The drawing is one fixed-size SVG stage: the serpent
 * moves inside it by transform only, so the deck frame
 * around it never shifts, drifts, or overlaps while he
 * slithers. The animation writes attributes directly to
 * the SVG nodes (no React re-render per frame), pauses
 * while off-screen, and stands still on a single pose
 * for reduced-motion settings.
 */

const DARK_PLATE = "#111116";
const BRONZE_PLATE = "#4a3510";
const PLATE_EDGE = "#05050a";
const TRACE_ON_DARK = "#d4af37";
const TRACE_ON_BRONZE = "#8a1f24";
const GOLD_BLOTCH = "#d4af37";
const RED_BLOTCH = "#8a1f24";

type SegmentArt = {
  rx: number;
  ry: number;
  fill: string;
  diamond: string | null;
  trace: string | null;
};

/** The standing art of one plate — computed once; the motion moves it whole. */
function segmentArt(index: number, radius: number): SegmentArt {
  const dark = index % 2 === 1;
  return {
    rx: Math.max(radius * 0.85, 6.5),
    ry: radius,
    fill: dark ? DARK_PLATE : BRONZE_PLATE,
    diamond: index % 3 === 0 ? (dark ? GOLD_BLOTCH : RED_BLOTCH) : null,
    trace: index % 5 === 2 ? (dark ? TRACE_ON_DARK : TRACE_ON_BRONZE) : null,
  };
}

export function AgamossSerpent() {
  const segmentRefs = useRef<Array<SVGGElement | null>>([]);
  const spineRef = useRef<SVGPathElement | null>(null);
  const headRef = useRef<SVGGElement | null>(null);
  const haloRefs = useRef<Array<SVGCircleElement | null>>([]);
  const tongueRef = useRef<SVGGElement | null>(null);
  const stageRef = useRef<SVGSVGElement | null>(null);

  const art = useMemo(
    () => serpentPoseAt(0).points.map((p, i) => segmentArt(i, p.radius)),
    [],
  );
  // Paint order: tail first, head last, so each plate
  // overlaps the one behind it.
  const paintOrder = useMemo(
    () => Array.from({ length: SERPENT_SEGMENTS }, (_, k) => SERPENT_SEGMENTS - 1 - k),
    [],
  );

  useEffect(() => {
    const draw = (pose: SerpentPose) => {
      if (spineRef.current) {
        const d = pose.points
          .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
          .join(" ");
        spineRef.current.setAttribute("d", d);
      }
      for (let i = 0; i < pose.points.length; i++) {
        const node = segmentRefs.current[i];
        const p = pose.points[i];
        if (!node || !p) continue;
        node.setAttribute(
          "transform",
          `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.angleDeg.toFixed(1)})`,
        );
      }
      if (headRef.current) {
        headRef.current.setAttribute(
          "transform",
          `translate(${pose.head.x.toFixed(1)} ${pose.head.y.toFixed(1)}) rotate(${pose.head.angleDeg.toFixed(1)}) scale(1.22)`,
        );
      }
      const haloOpacity = (0.08 + 0.3 * pose.eyeGlow).toFixed(3);
      const haloR = (5 + 2 * pose.eyeGlow).toFixed(2);
      for (const halo of haloRefs.current) {
        if (!halo) continue;
        halo.setAttribute("opacity", haloOpacity);
        halo.setAttribute("r", haloR);
      }
      if (tongueRef.current) {
        tongueRef.current.setAttribute(
          "transform",
          `translate(16.5 0) scale(${pose.tongue.toFixed(3)} 1)`,
        );
        tongueRef.current.setAttribute("opacity", pose.tongue > 0.02 ? "1" : "0");
      }
    };

    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      draw(serpentPoseAt(2.5));
      return;
    }

    let raf = 0;
    let visible = true;
    const started = performance.now();
    const tick = (now: number) => {
      if (visible) draw(serpentPoseAt((now - started) / 1000));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver === "function" && stageRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
        },
        { threshold: 0.05 },
      );
      observer.observe(stageRef.current);
    }
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
    };
  }, []);

  return (
    <svg
      ref={stageRef}
      className="agamoss-serpent"
      viewBox={`0 0 ${SERPENT_VIEW_WIDTH} ${SERPENT_VIEW_HEIGHT}`}
      role="img"
      aria-label="Agamoss — the sacred python, black, gold, and deep red, slithering his post"
      preserveAspectRatio="xMidYMid meet"
    >
      {/* The ground he patrols — a soft shadow bed, fixed in the frame. */}
      <ellipse cx="160" cy="192" rx="126" ry="24" fill="#000000" opacity="0.38" />
      <ellipse cx="160" cy="188" rx="96" ry="17" fill="#000000" opacity="0.3" />

      {/* The body's core — one continuous dark line under
          the plates, so the body never breaks between
          segments: the plates ride on it, the core shows
          in the seams as shadow. */}
      <path
        ref={spineRef}
        d=""
        fill="none"
        stroke="#0b0b0f"
        strokeWidth="20"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {paintOrder.map((i) => {
        const a = art[i];
        if (!a) return null;
        const r = a.ry;
        return (
          <g
            key={i}
            ref={(node) => {
              segmentRefs.current[i] = node;
            }}
          >
            <ellipse
              rx={a.rx.toFixed(1)}
              ry={r.toFixed(1)}
              fill={a.fill}
              stroke={PLATE_EDGE}
              strokeOpacity="0.55"
              strokeWidth="0.7"
            />
            {a.diamond && (
              <polygon
                points={`0,${(-r * 0.5).toFixed(1)} ${(r * 0.34).toFixed(1)},0 0,${(r * 0.5).toFixed(1)} ${(-r * 0.34).toFixed(1)},0`}
                fill={a.diamond}
                opacity="0.8"
              />
            )}
            {a.trace && (
              <g
                stroke={a.trace}
                strokeWidth="0.9"
                fill="none"
                strokeLinecap="round"
                opacity="0.85"
              >
                <path
                  d={`M ${(-r * 0.55).toFixed(1)} 0 H ${(-r * 0.08).toFixed(1)} V ${(r * 0.4).toFixed(1)} H ${(r * 0.36).toFixed(1)}`}
                />
                <circle cx={(-r * 0.55).toFixed(1)} cy="0" r="0.85" fill={a.trace} stroke="none" />
                <circle
                  cx={(r * 0.36).toFixed(1)}
                  cy={(r * 0.4).toFixed(1)}
                  r="0.85"
                  fill={a.trace}
                  stroke="none"
                />
              </g>
            )}
          </g>
        );
      })}

      {/* The head — the PYTHON's head (owner order
          2026-12-14 13:30 CST): long and blunt-snouted,
          distinct from the neck, no hood and nothing
          flared — gold blotches on black, the heat pits
          along the lip, sensor eyes gold and lit, tongue
          tasting the air. */}
      <g ref={headRef}>
        <path
          d="M -13 -5.4 Q -4 -7.6 6 -6.4 Q 15 -5 17.5 0 Q 15 5 6 6.4 Q -4 7.6 -13 5.4 Q -16.5 0 -13 -5.4 Z"
          fill="#12100c"
          stroke={PLATE_EDGE}
          strokeWidth="0.8"
        />
        <polygon points="-8,-4.4 -4.6,-5.2 -3.4,-2.6 -6.4,-1.8" fill={GOLD_BLOTCH} opacity="0.85" />
        <polygon points="1,-5.6 4.6,-5.2 5.4,-2.4 2.2,-2" fill={GOLD_BLOTCH} opacity="0.85" />
        <polygon points="-7,2 -4,1.6 -3,4.2 -6,4.8" fill={RED_BLOTCH} opacity="0.8" />
        <path
          d="M -6 -3.4 Q 0 -5 6 -3.4 M -6 3.4 Q 0 5 6 3.4"
          stroke="#d4af37"
          strokeWidth="0.7"
          fill="none"
          opacity="0.5"
        />
        {[-7.5, -2.5, 2.5, 7.5].map((px, k) => (
          <circle key={k} cx={px} cy={k % 2 === 0 ? 5.1 : -5.1} r="0.55" fill="#05050a" opacity="0.8" />
        ))}
        <g ref={tongueRef} opacity="0">
          <g
            stroke="#b0202c"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
          >
            <path d="M 0 0 H 6.5 M 6.5 0 L 10.5 -2.4 M 6.5 0 L 10.5 2.4" />
          </g>
        </g>
        {[4.1, -4.1].map((ey, k) => (
          <g key={k}>
            <circle
              ref={(node) => {
                haloRefs.current[k] = node;
              }}
              cx="5.5"
              cy={ey}
              r="5.4"
              fill="#ffd94d"
              opacity="0.2"
            />
            <circle cx="5.5" cy={ey} r="2.5" fill="#ffd94d" />
            <ellipse cx="5.5" cy={ey} rx="0.65" ry="1.8" fill="#0a0a0c" />
          </g>
        ))}
      </g>
    </svg>
  );
}
