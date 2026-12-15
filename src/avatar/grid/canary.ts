/**
 * CANARY TOKENS — deception with near-zero false positives (Grid
 * Phase 2, from the rogue-agent defense plan): fake keys, fake
 * rows and a fake door are planted where only a prober would reach
 * them. Anything that touches a canary is hostile by definition and
 * lands in the chained event record as canary.touch, severity 4.
 * The canary VALUES are generated on the core and never printed on
 * any surface; the panel shows names and states only.
 */

export interface Canary {
  id: string;
  kind:
    | "api-key"
    | "row"
    | "page"
    | "credential"
    | "env-file"
    | "document"
    | "dns-token"
    | "login";
  label: string;
  /** The planted value / path — server-side only, never rendered. */
  secret: string;
  /** Where it is planted (repo path, box path, document name) — a
   * touch names the leak source, so the placement is part of the record. */
  placement?: string;
  plantedMs: number;
  touches: number;
  lastTouchMs: number | null;
}

export function makeCanary(
  id: string,
  kind: Canary["kind"],
  label: string,
  secret: string,
  nowMs: number,
  placement?: string,
): Canary {
  return {
    id,
    kind,
    label,
    secret,
    ...(placement !== undefined ? { placement } : {}),
    plantedMs: nowMs,
    touches: 0,
    lastTouchMs: null,
  };
}

/** Does this presented value / path touch any canary? Returns the canary hit, or null. */
export function canaryTouched(canaries: Canary[], presented: string): Canary | null {
  if (!presented) return null;
  for (const c of canaries) {
    if (c.secret && (presented === c.secret || presented.includes(c.secret))) return c;
  }
  return null;
}

export function recordTouch(c: Canary, atMs: number): Canary {
  return { ...c, touches: c.touches + 1, lastTouchMs: atMs };
}

/** The public shape: everything except the planted secret itself. */
export function canaryView(c: Canary): Omit<Canary, "secret"> {
  const { secret: _secret, ...rest } = c;
  return rest;
}
