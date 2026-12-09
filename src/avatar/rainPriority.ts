/**
 * HER PRIORITY OVER THE RAIN (owner order 2026-12-09, his
 * field report from the phone and the PC: her motion "still
 * runs rough" — she must be "the fastest moving in this
 * system"). The law: while Ma'at herself is in real motion —
 * waking, performing one of her judged actions, the working
 * gesture — the rain YIELDS to her. Every rain surface steps
 * to the governor ladder's loosest tier for as long as her
 * motion stands (sandboxRain.ts carries the standing-tier
 * law), so the frame's budget is hers first; when she rests,
 * the governor's own patient recovery walks the rain back
 * up. The rain's design never changes — glyphs, palettes,
 * words, density, the locked measure all stand; it only
 * eases, through the ladder that already exists, and only
 * while she moves.
 *
 * A plain counting hold, in the repo's testable style: any
 * number of holders may stand at once; the priority stands
 * while at least one holds, and falls when the last one
 * releases. Listeners hear transitions only.
 */
export interface RainPriority {
  /** Take a hold; returns its release. A release counts once. */
  hold(): () => void;
  /** True while at least one hold stands. */
  held(): boolean;
  /** Hear the transitions (held <-> released). Returns the unlisten. */
  subscribe(fn: (held: boolean) => void): () => void;
}

export function createRainPriority(): RainPriority {
  let holders = 0;
  const listeners = new Set<(held: boolean) => void>();
  const emit = () => {
    const now = holders > 0;
    for (const fn of listeners) fn(now);
  };
  return {
    hold() {
      holders += 1;
      if (holders === 1) emit();
      let released = false;
      return () => {
        if (released) return;
        released = true;
        holders -= 1;
        if (holders === 0) emit();
      };
    },
    held() {
      return holders > 0;
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
  };
}

/** The one priority her seat and the rains share. */
const shared = createRainPriority();

export function holdRainPriority(): () => void {
  return shared.hold();
}

export function rainPriorityHeld(): boolean {
  return shared.held();
}

export function subscribeRainPriority(fn: (held: boolean) => void): () => void {
  return shared.subscribe(fn);
}
