/**
 * OSIRIS'S OWN LOOKS (owner order 2026-12-01): the center
 * pharaoh's clips turn him to the right once in a while and
 * that was all — the Captain ordered more life in him: turns
 * to the LEFT, diagonal up-left and up-right looks, and
 * straight-up looks, on natural varied timing, not a fixed
 * loop, with the eye-blinking he loves kept as it is.
 *
 * His head direction lives in his clips (AugiePresence) —
 * there is no bone rig to steer — so the autonomy rides a
 * restrained tilt of the whole face disc (the face stays
 * WHOLE, always: nothing crops, masks, or splits it), the way
 * a head tips inside a steady medallion ring. The directions
 * are named from the CAPTAIN's side of the screen: "left" is
 * the screen's left. While he speaks he holds center — a god
 * addressing the Captain looks at him. This module is the
 * plain data: the directions, their tilts, the weighted
 * choice, and the timing; useOsirisLook.ts runs the clock.
 * Reduced motion is honored by the hook (no looks at all —
 * he stands as he did before this layer existed).
 */

export type OsirisLookDirection =
  | "center"
  | "left"
  | "right"
  | "up"
  | "up-left"
  | "up-right"
  | "down"
  | "down-left"
  | "down-right";

/** The tilt each look wears, as a CSS transform on his face disc. */
const LOOK_TRANSFORMS: Record<OsirisLookDirection, string> = {
  center: "perspective(880px) rotateY(0deg) rotateX(0deg)",
  left: "perspective(880px) rotateY(-8deg) translateX(-7px)",
  right: "perspective(880px) rotateY(8deg) translateX(7px)",
  up: "perspective(880px) rotateX(-7deg) translateY(-4px)",
  "up-left":
    "perspective(880px) rotateY(-6deg) rotateX(-5deg) translateX(-5px) translateY(-3px)",
  "up-right":
    "perspective(880px) rotateY(6deg) rotateX(-5deg) translateX(5px) translateY(-3px)",
  // THE DOWNWARD LOOKS (Part I, owner order 2026-12-07):
  // his gaze travels in ALL directions now — down at his
  // work, down-left, down-right — with the same restrained
  // measure as the upward family.
  down: "perspective(880px) rotateX(6deg) translateY(3px)",
  "down-left":
    "perspective(880px) rotateY(-6deg) rotateX(4deg) translateX(-5px) translateY(2px)",
  "down-right":
    "perspective(880px) rotateY(6deg) rotateX(4deg) translateX(5px) translateY(2px)",
};

export function osirisLookTransform(direction: OsirisLookDirection): string {
  return LOOK_TRANSFORMS[direction];
}

/** How often each look comes up — center is home and outweighs the rest. */
const LOOK_WEIGHTS: readonly (readonly [OsirisLookDirection, number])[] = [
  ["center", 30],
  ["left", 13],
  ["right", 13],
  ["up-left", 10],
  ["up-right", 10],
  ["up", 8],
  ["down", 6],
  ["down-left", 5],
  ["down-right", 5],
];

/**
 * THE HEAD TILT (Part I): a slight, dignified tilt of the
 * head — a degree or two either way, never more — drawn on
 * its own slower clock than the gaze, so the two never fall
 * into a pattern together. Returns rotateZ degrees.
 */
export function nextOsirisTilt(random: () => number = Math.random): number {
  return Math.round((random() * 4 - 2) * 10) / 10;
}

/** How long a tilt is held: ~7–13s, unrelated to the gaze clock. */
export function osirisTiltHoldMs(random: () => number = Math.random): number {
  return 7000 + Math.floor(random() * 6000);
}

/** One breath's full cycle: ~3.4–5.2s, re-drawn every cycle. */
export function osirisBreathCycleMs(random: () => number = Math.random): number {
  return 3400 + Math.floor(random() * 1800);
}

/**
 * The next look — a weighted draw among every direction EXCEPT
 * the one he already wears, so his gaze keeps traveling and
 * never stutters in place.
 */
export function nextOsirisLook(
  current: OsirisLookDirection,
  random: () => number = Math.random,
): OsirisLookDirection {
  const pool = LOOK_WEIGHTS.filter(([direction]) => direction !== current);
  const total = pool.reduce((sum, [, weight]) => sum + weight, 0);
  let draw = random() * total;
  for (const [direction, weight] of pool) {
    draw -= weight;
    if (draw < 0) return direction;
  }
  return pool[pool.length - 1]![0];
}

/** How long a look is held before the next — varied, never a loop: ~2.6–6.4s. */
export function osirisLookHoldMs(random: () => number = Math.random): number {
  return 2600 + Math.floor(random() * 3800);
}

/** How long a turn takes — an unhurried head: ~0.9–1.4s. */
export function osirisLookTransitionMs(
  random: () => number = Math.random,
): number {
  return 900 + Math.floor(random() * 500);
}
