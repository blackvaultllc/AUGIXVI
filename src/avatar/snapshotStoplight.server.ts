/**
 * STOPLIGHT — the security officer's read (owner order
 * 2026-12-07). Operator-only, verified with the same check
 * the gate log uses: the grading log names accounts and
 * picture pairings, and it is read by the Captain and his
 * Head of Security (Britt Britt) — nobody else. The light
 * informs the human: this view is where she sees a RED and
 * decides for herself whether the account gets flagged.
 * Nothing here flags, blocks, or locks anything on its own.
 */
import { createServerFn } from "@tanstack/react-start";
import { verifySupabaseOperatorSession } from "./operatorAuth.server";
import { getStoplightStore } from "./snapshotStoplightStore.server";
import type { StoplightLogEntry } from "./snapshotStoplight";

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

export type StoplightView = {
  authorized: boolean;
  storageAvailable: boolean;
  entries: StoplightLogEntry[];
};

export const getStoplightLog = createServerFn({ method: "POST" })
  .validator((input: unknown): TokenInput => {
    if (!isTokenInput(input)) throw new Error("Invalid stoplight request.");
    return input;
  })
  .handler(async ({ data }): Promise<StoplightView> => {
    const verification = await verifySupabaseOperatorSession({
      data: { accessToken: data.accessToken },
    });
    if (!verification.authorized) {
      return { authorized: false, storageAvailable: false, entries: [] };
    }
    const store = await getStoplightStore();
    if (!store) return { authorized: true, storageAvailable: false, entries: [] };
    const file = await store.read();
    return { authorized: true, storageAvailable: true, entries: file.log };
  });
