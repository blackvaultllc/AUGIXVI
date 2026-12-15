import { createFileRoute } from "@tanstack/react-router";

/**
 * POST /api/core-bridge/grid — the home core's grid record through
 * the bridge (Grid Phase 2). Bridge token + verified operator
 * token, both checked in the handler. Answers 404 where the bridge
 * is not armed.
 */
export const Route = createFileRoute("/api/core-bridge/grid")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleCoreBridgeGrid } = await import("@/avatar/coreBridgeHome.server");
        return handleCoreBridgeGrid(request);
      },
    },
  },
});
