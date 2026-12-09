/**
 * THE IEM INTAKE — applications in, recognition back
 * (owner orders 2026-12-09, the clarification).
 *
 * The job sign up lives ON THE IEM WEBSITE. A person
 * applies there; the application arrives HERE, at command,
 * through this door; command registers it into a slot
 * (applied — pending the owner's approval; an arriving
 * application seats nobody); and the recognition goes back
 * to IEM through the feed below, which is how the IEM
 * website knows who may sign in and who may not.
 *
 * THE BOUNDARY STANDS: applicants never reach this
 * construct. This door is a machine door — payload in,
 * export out — not a surface: no page, no form, no mention
 * of the construct rides back. The only answer an
 * application gets here is whether it was registered.
 *
 * The door is keyed: both functions demand the intake key
 * (server env GHOST_INTAKE_KEY, set by the owner on the
 * core; never in this repo). Where no key is set, the door
 * is CLOSED — it refuses every call, so an unconfigured
 * surface takes no applications at all.
 */
import { createServerFn } from "@tanstack/react-start";
import { timingSafeEqual } from "node:crypto";
import { getGhostRegistryStore } from "./ghostRegistryStore.server";
import {
  buildGhostApplication,
  buildGhostRegistryExport,
  parseGhostApplicationPayload,
  type GhostRegistryExport,
} from "./ghostRegistry";

const INTAKE_KEY_ENV = "GHOST_INTAKE_KEY";
const MIN_KEY_LENGTH = 16;
const MAX_KEY_LENGTH = 512;

function intakeKeyAccepted(candidate: unknown): boolean {
  const expected = process.env[INTAKE_KEY_ENV]?.trim();
  if (!expected || expected.length < MIN_KEY_LENGTH) return false;
  if (typeof candidate !== "string" || candidate.length < MIN_KEY_LENGTH || candidate.length > MAX_KEY_LENGTH) {
    return false;
  }
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/** Whether the intake door is configured at all — the office desk reads this. */
export function ghostIntakeConfigured(): boolean {
  const expected = process.env[INTAKE_KEY_ENV]?.trim();
  return !!expected && expected.length >= MIN_KEY_LENGTH;
}

export interface GhostIntakeResult {
  accepted: boolean;
  ok: boolean;
  note: string;
  /** The slot the application filled, when it registered. */
  number: number | null;
}

type IntakeApplicationInput = { intakeKey: string; application: unknown };

/**
 * The door's law as plain server functions. The wire route
 * (/api/ghost-intake) calls these directly: the build
 * carries no RPC registration for this module's server
 * functions (nothing in the construct calls them), so the
 * registered-endpoint road cannot reach them. The server
 * functions below stay as thin wrappers over the same law
 * for any future construct-side caller.
 */
export async function submitGhostApplication(
  intakeKey: string,
  application: unknown,
): Promise<GhostIntakeResult> {
  if (!intakeKeyAccepted(intakeKey)) {
    return { accepted: false, ok: false, note: "The intake door is closed to that key.", number: null };
  }
  const store = await getGhostRegistryStore();
  if (!store) {
    return { accepted: true, ok: false, note: "The registry lives on the core machine — no store here.", number: null };
  }
  const parsed = parseGhostApplicationPayload(application, Date.now());
  if (!parsed.ok) return { accepted: true, ok: false, note: parsed.reason, number: null };
  const file = await store.read();
  const built = buildGhostApplication(file, parsed.input);
  if (!built.ok) return { accepted: true, ok: false, note: built.reason, number: null };
  file.registrations.push(built.registration);
  await store.write(file);
  return {
    accepted: true,
    ok: true,
    note: "Application registered — pending approval.",
    number: built.registration.number,
  };
}

/**
 * An application arriving from the IEM website. It fills a
 * slot as APPLIED and answers only that it registered —
 * the designation it filled, never anything about this
 * construct.
 */
export const submitGhostApplicationFromIem = createServerFn({ method: "POST" })
  .validator((input: unknown): IntakeApplicationInput => {
    const v = input as IntakeApplicationInput;
    if (
      typeof input !== "object" ||
      input === null ||
      typeof v.intakeKey !== "string" ||
      typeof v.application !== "object" ||
      v.application === null
    ) {
      throw new Error("Invalid intake request.");
    }
    return v;
  })
  .handler(async ({ data }): Promise<GhostIntakeResult> => submitGhostApplication(data.intakeKey, data.application));

export type GhostFeedResult =
  | { accepted: true; feed: GhostRegistryExport }
  | { accepted: false; feed: null };

/** The return feed's law, plain — see submitGhostApplication. */
export async function getGhostRegistryFeed(intakeKey: string): Promise<GhostFeedResult> {
  if (!intakeKeyAccepted(intakeKey)) return { accepted: false, feed: null };
  const store = await getGhostRegistryStore();
  if (!store) return { accepted: false, feed: null };
  const file = await store.read();
  return { accepted: true, feed: buildGhostRegistryExport(file, Date.now()) };
}

/**
 * The return feed: the registration as IEM consumes it for
 * sign in recognition. Same key, same door. Only an ACTIVE
 * agent carries maySignIn — the export's own judgment.
 */
export const getGhostRegistryFeedForIem = createServerFn({ method: "POST" })
  .validator((input: unknown): { intakeKey: string } => {
    const v = input as { intakeKey: string };
    if (typeof input !== "object" || input === null || typeof v.intakeKey !== "string") {
      throw new Error("Invalid intake request.");
    }
    return v;
  })
  .handler(async ({ data }): Promise<GhostFeedResult> => getGhostRegistryFeed(data.intakeKey));
