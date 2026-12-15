import { createFileRoute } from "@tanstack/react-router";

/**
 * POST /api/core-bridge/travel-guard — the home core's
 * travel-guard record through the bridge (owner order
 * 2026-12-15). Bridge token + verified operator token, both
 * checked in the handler. Answers 404 where the bridge is
 * not armed — on any surface that is not the core, this door
 * does not exist.
 */
export const Route = createFileRoute("/api/core-bridge/travel-guard")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleCoreBridgeTravelGuard } = await import("@/avatar/coreBridgeHome.server");
        return handleCoreBridgeTravelGuard(request);
      },
    },
  },
});
