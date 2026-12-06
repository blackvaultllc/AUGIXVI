import { createFileRoute } from "@tanstack/react-router";

/**
 * POST /api/core-bridge/records — the home core's memory, read through
 * the bridge (owner order 2026-12-06). Bridge token + verified operator
 * token, both checked in the handler. Answers 404 where the bridge is
 * not armed — on any surface that is not the core, this door does not
 * exist.
 */
export const Route = createFileRoute("/api/core-bridge/records")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleCoreBridgeRecords } = await import("@/avatar/coreBridgeHome.server");
        return handleCoreBridgeRecords(request);
      },
    },
  },
});
