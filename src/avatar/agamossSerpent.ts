/**
 * AGAMOSS — THE LIVING SERPENT (owner order 2026-12-14).
 *
 * The King's word: Agamoss must be MOVING — slithering —
 * and more cybernetic. THE PYTHON FORM (owner order
 * 2026-12-14 13:30 CST, superseding the 2026-12-11
 * black-and-white design): Agamoss is the sacred python —
 * eke, the protector of Ala as his people's record gives
 * it — in his people's colors only: black, gold, and deep
 * red. NO WHITE stands on him anywhere. The forebody
 * carries the python's own bearing — raised low and long,
 * no cobra hood, no cobra's high posture. This module holds the
 * serpent's motion as plain, unit-testable geometry: no
 * rendering, no DOM, only the pose of the serpent at a
 * moment in time. AgamossSerpent.tsx draws what stands
 * here.
 *
 * THE SLITHER: the serpent patrols an elliptical circuit
 * in his own area — head of security, eyes everywhere,
 * always on the move. His head travels the circuit; his
 * body trails behind it along the same path at fixed
 * spacing, and a traveling wave runs through the body
 * from head to tail — true serpentine undulation, the
 * wave passing through material points that stay in
 * order. The forebody rises off the ground the python's
 * way — low, long, and level, the head carried ahead of
 * the body, no hood. Every rhythm in
 * the pose (patrol, wave, eye glow, tongue flick) is a
 * whole number of cycles inside one 28-second loop, so
 * the motion repeats exactly and never jumps.
 */

export const SERPENT_VIEW_WIDTH = 320;
export const SERPENT_VIEW_HEIGHT = 240;

/** One full patrol of the circuit — every rhythm divides it. */
export const SERPENT_LOOP_SECONDS = 28;

/** Material points along the body, head (index 0) to tail. */
export const SERPENT_SEGMENTS = 56;

/** The patrol circuit the serpent travels, in view units. */
export const SERPENT_CIRCUIT = {
  cx: 160,
  cy: 148,
  rx: 100,
  ry: 32,
} as const;

/** How far the body trails behind the head, in degrees of the circuit. */
const TRAIL_SPAN_DEG = 300;

/** Traveling-wave shape: amplitude (view units) and phase step per segment. */
const WAVE_AMPLITUDE = 5.5;
const WAVE_PHASE_STEP = 0.62;
/** Whole wave cycles per loop — an integer, so the loop closes exactly. */
const WAVE_CYCLES_PER_LOOP = 6;

/** The python's forebody lift: segments nearer the head than this rise off the ground — lower and longer than a cobra's rise, the python's bearing. */
const NECK_SEGMENTS = 12;
const NECK_LIFT = 18;

/** Eye-glow pulses per loop — an integer, so the loop closes exactly. */
const GLOW_CYCLES_PER_LOOP = 4;

/** The tongue flicks once per eighth of the loop, out and back fast. */
const FLICK_PERIOD = SERPENT_LOOP_SECONDS / 8;
const FLICK_OUT_FRACTION = 0.18;

export type SerpentPoint = {
  x: number;
  y: number;
  /** Direction the segment faces, degrees, screen coordinates. */
  angleDeg: number;
  /** Plating radius at this point, in view units. */
  radius: number;
};

export type SerpentPose = {
  /** Head first (index 0) to tail last. */
  points: SerpentPoint[];
  head: { x: number; y: number; angleDeg: number };
  /** Sensor-eye glow strength, 0..1. */
  eyeGlow: number;
  /** Tongue flick envelope, 0 (in) .. 1 (fully out). */
  tongue: number;
};

const DEG = Math.PI / 180;

function smoothstep(u: number): number {
  const t = Math.min(1, Math.max(0, u));
  return t * t * (3 - 2 * t);
}

/**
 * The forebody lift at a segment: the head end stands the
 * full lift, easing to nothing where the forebody meets
 * the ground body. Zero from NECK_SEGMENTS back.
 */
export function serpentLiftAt(segmentIndex: number): number {
  if (segmentIndex >= NECK_SEGMENTS) return 0;
  const u = (NECK_SEGMENTS - segmentIndex) / NECK_SEGMENTS;
  return NECK_LIFT * smoothstep(u) * smoothstep(u);
}

/** Plating radius control points: [body fraction head→tail, radius]. */
const RADIUS_CONTROLS: ReadonlyArray<readonly [number, number]> = [
  [0, 7.0],
  [0.18, 9.0],
  [0.38, 11.5],
  [0.62, 10.0],
  [0.82, 6.0],
  [1, 1.8],
];

/** Plating radius along the body — slim neck, deep mid-body, fine tail. */
export function serpentRadiusAt(bodyFraction: number): number {
  const s = Math.min(1, Math.max(0, bodyFraction));
  for (let k = 0; k < RADIUS_CONTROLS.length - 1; k++) {
    const from = RADIUS_CONTROLS[k];
    const to = RADIUS_CONTROLS[k + 1];
    if (!from || !to) continue;
    const [s0, r0] = from;
    const [s1, r1] = to;
    if (s >= s0 && s <= s1) {
      const u = (s - s0) / (s1 - s0);
      const eased = (1 - Math.cos(u * Math.PI)) / 2;
      return r0 + (r1 - r0) * eased;
    }
  }
  const last = RADIUS_CONTROLS[RADIUS_CONTROLS.length - 1];
  return last ? last[1] : 0;
}

/** Tongue flick envelope at a moment: out and back inside each flick period. */
export function serpentTongueAt(timeSeconds: number): number {
  const u = ((timeSeconds % FLICK_PERIOD) + FLICK_PERIOD) % FLICK_PERIOD;
  const f = u / FLICK_PERIOD;
  if (f >= FLICK_OUT_FRACTION) return 0;
  return Math.sin((f / FLICK_OUT_FRACTION) * Math.PI);
}

/** Sensor-eye glow at a moment, 0..1. */
export function serpentEyeGlowAt(timeSeconds: number): number {
  const phase = (timeSeconds / SERPENT_LOOP_SECONDS) * GLOW_CYCLES_PER_LOOP * Math.PI * 2;
  return 0.5 + 0.5 * Math.sin(phase);
}

/**
 * The serpent's pose at a moment in time. Pure and
 * closed-form: the same time always yields the same pose,
 * and the pose at t + SERPENT_LOOP_SECONDS equals the
 * pose at t, exactly.
 */
export function serpentPoseAt(timeSeconds: number): SerpentPose {
  const t = timeSeconds;
  const { cx, cy, rx, ry } = SERPENT_CIRCUIT;
  const headTheta = (t / SERPENT_LOOP_SECONDS) * Math.PI * 2;
  const stepDeg = TRAIL_SPAN_DEG / (SERPENT_SEGMENTS - 1);
  const waveOmega = (Math.PI * 2 * WAVE_CYCLES_PER_LOOP) / SERPENT_LOOP_SECONDS;

  const raw: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < SERPENT_SEGMENTS; i++) {
    const theta = headTheta - i * stepDeg * DEG;
    const baseX = cx + rx * Math.cos(theta);
    const baseY = cy + ry * Math.sin(theta);
    // Outward unit normal of the ellipse at theta.
    const nx = Math.cos(theta) / rx;
    const ny = Math.sin(theta) / ry;
    const nLen = Math.hypot(nx, ny) || 1;
    // The traveling wave: phase runs down the body and
    // backward through time, so crests travel head→tail.
    // Amplitude eases down near the head so the forebody
    // holds its bearing while the body drives.
    const amp = WAVE_AMPLITUDE * (i < 6 ? 0.4 + 0.6 * (i / 6) : 1);
    const offset = amp * Math.sin(i * WAVE_PHASE_STEP - waveOmega * t);
    raw.push({
      x: baseX + (nx / nLen) * offset,
      y: baseY + (ny / nLen) * offset - serpentLiftAt(i),
    });
  }

  const points: SerpentPoint[] = raw.map((p, i) => {
    const ahead = raw[Math.max(0, i - 2)] ?? p;
    const behind = raw[Math.min(SERPENT_SEGMENTS - 1, i + 2)] ?? p;
    const angleDeg = Math.atan2(ahead.y - behind.y, ahead.x - behind.x) / DEG;
    return {
      x: p.x,
      y: p.y,
      angleDeg,
      radius: serpentRadiusAt(i / (SERPENT_SEGMENTS - 1)),
    };
  });

  const first = points[0];
  return {
    points,
    head: first
      ? { x: first.x, y: first.y, angleDeg: first.angleDeg }
      : { x: cx, y: cy, angleDeg: 0 },
    eyeGlow: serpentEyeGlowAt(t),
    tongue: serpentTongueAt(t),
  };
}
