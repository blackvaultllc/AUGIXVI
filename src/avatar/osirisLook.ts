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
  | "up-right";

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
};

export function osirisLookTransform(direction: OsirisLookDirection): string {
  return LOOK_TRANSFORMS[direction];
}

/** How often each look comes up — center is home and outweighs the rest. */
const LOOK_WEIGHTS: readonly (readonly [OsirisLookDirection, number])[] = [
  ["center", 34],
  ["left", 16],
  ["right", 16],
  ["up-left", 12],
  ["up-right", 12],
  ["up", 10],
];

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
