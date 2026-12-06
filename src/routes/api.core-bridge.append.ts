import { createFileRoute } from "@tanstack/react-router";

/**
 * POST /api/core-bridge/append — append records to the home core's
 * memory through the bridge (owner order 2026-12-06). Bridge token +
 * verified operator token, both checked in the handler. Answers 404
 * where the bridge is not armed.
 */
export const Route = createFileRoute("/api/core-bridge/append")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleCoreBridgeAppend } = await import("@/avatar/coreBridgeHome.server");
        return handleCoreBridgeAppend(request);
      },
    },
  },
});
