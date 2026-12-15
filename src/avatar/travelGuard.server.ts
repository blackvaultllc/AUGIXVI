/**
 * TRAVEL GUARD — the operator-gated server functions behind the
 * Security Defense Map (owner order 2026-12-15). Every function
 * re-verifies the operator session before a single fact crosses
 * the wire. The record lives in the core's local travel-guard
 * store; on the public Worker (no local store) the page reads
 * and writes through the bridge relay — the same double-locked
 * road the grid record rides — and where neither exists, the
 * page says UNAVAILABLE, in the house's standing honesty law.
 *
 * The record is the owner's to edit: the place he sets for his
 * daughter, the area's emergency numbers, the family and friends
 * in the area. Every write passes through the sanitizer in
 * travelGuard.ts, so nothing malformed ever reaches the core.
 */
import { createServerFn } from "@tanstack/react-start";
import { verifySupabaseOperatorSession } from "./operatorAuth.server";
import { getTravelGuardStore } from "./travelGuardStore.server";
import { sanitizeTravelGuardFile, type TravelGuardFile } from "./travelGuard";

type TokenInput = { accessToken: string };

function isTokenInput(input: unknown): input is TokenInput {
  return (
    typeof input === "object" &&
    input !== null &&
    typeof (input as TokenInput).accessToken === "string" &&
    (input as TokenInput).accessToken.length > 0 &&
    (input as TokenInput).accessToken.length <= 16_384
  );
}

async function authorized(accessToken: string): Promise<boolean> {
  const v = await verifySupabaseOperatorSession({ data: { accessToken } });
  return v.authorized;
}

export interface TravelGuardView {
  authorized: boolean;
  available: boolean;
  file: TravelGuardFile | null;
}

const UNAVAILABLE: TravelGuardView = { authorized: true, available: false, file: null };

/** Relay fallback: on a surface with no local store (the Worker), the
 * operation rides the core bridge to the home core, double-locked there. */
async function relayOrNull<T>(
  accessToken: string,
  fn: string,
  payload: Record<string, unknown>,
): Promise<T | null> {
  try {
    const { relayTravelGuard } = await import("./coreBridge.server");
    const out = await relayTravelGuard(accessToken, fn, payload);
    return (out as T) ?? null;
  } catch {
    return null;
  }
}

export const getTravelGuard = createServerFn({ method: "POST" })
  .validator((input: unknown): TokenInput => {
    if (!isTokenInput(input)) throw new Error("Invalid travel guard request.");
    return input;
  })
  .handler(async ({ data }): Promise<TravelGuardView> => {
    if (!(await authorized(data.accessToken))) return { ...UNAVAILABLE, authorized: false };
    const store = await getTravelGuardStore();
    if (!store) {
      const relayed = await relayOrNull<TravelGuardView>(data.accessToken, "view", {});
      if (relayed && relayed.authorized && relayed.available) return relayed;
      return UNAVAILABLE;
    }
    const file = await store.read();
    return { authorized: true, available: true, file };
  });

type SaveInput = TokenInput & { file: unknown };

export const saveTravelGuard = createServerFn({ method: "POST" })
  .validator((input: unknown): SaveInput => {
    if (!isTokenInput(input) || typeof input !== "object" || input === null || !("file" in input)) {
      throw new Error("Invalid travel guard save.");
    }
    return input as SaveInput;
  })
  .handler(async ({ data }): Promise<TravelGuardView> => {
    if (!(await authorized(data.accessToken))) return { ...UNAVAILABLE, authorized: false };
    const clean = sanitizeTravelGuardFile(data.file);
    const store = await getTravelGuardStore();
    if (!store) {
      const relayed = await relayOrNull<TravelGuardView>(data.accessToken, "save", { file: clean });
      if (relayed && relayed.authorized && relayed.available) return relayed;
      return UNAVAILABLE;
    }
    const saved = await store.update(() => ({ ...clean, updatedAtMs: Date.now() }));
    return { authorized: true, available: true, file: saved };
  });
