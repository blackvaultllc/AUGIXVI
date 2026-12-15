import { createFileRoute } from "@tanstack/react-router";

/**
 * THE PUBLIC CHAIN HEAD (Grid Phase 3, item 2) — the one grid
 * surface that is public on purpose. It serves only the daily
 * published head record (a date, a sequence number, a hash) and a
 * live check that the record still matches the chain on the core.
 * No event, no sensor reading, no name crosses here — the head is
 * a fingerprint, and a fingerprint is what makes the record
 * provable to a client, an insurer, or the police.
 *
 * On the core (the node build, reached through the house's public
 * Funnel address) the record is read from the core's own store.
 * On any surface without the store, the route says so and points
 * at the core's address — it never invents a head.
 */
export async function chainHeadAnswer(): Promise<Response> {
  const { getGridStore } = await import("@/avatar/grid/gridStore.server");
  const { chainHeadStatement } = await import("@/avatar/grid/chainHead");
  const store = await getGridStore().catch(() => null);
  if (!store) {
    return new Response(
      JSON.stringify({
        error: "the chain head is published by the core, not by this surface",
        core_endpoint: "https://parrot.tailc08cb4.ts.net/api/grid-chain-head",
      }),
      { status: 503, headers: { "Content-Type": "application/json" } },
    );
  }
  const record = store.snapshot().chainHead;
  if (!record) {
    return new Response(
      JSON.stringify({ error: "no head published yet — the first publication rides the watch's next tick" }),
      { status: 404, headers: { "Content-Type": "application/json" } },
    );
  }
  const event = await store.eventAtSeq(record.seq).catch(() => null);
  const matches = event !== null && event.hash === record.hash;
  return new Response(
    JSON.stringify({ ...record, matches_chain: matches, statement: chainHeadStatement(record) }, null, 2),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
}

export const Route = createFileRoute("/api/grid-chain-head")({
  server: {
    handlers: {
      GET: async () => chainHeadAnswer(),
    },
  },
});
