import { createFileRoute } from "@tanstack/react-router";

/**
 * GET /api/core-bridge/ollama/api/tags — the home core's Ollama model
 * list, proxied through the bridge (owner order 2026-12-06). Bridge
 * token checked in the handler; Ollama itself stays on localhost.
 */
export const Route = createFileRoute("/api/core-bridge/ollama/api/tags")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { handleCoreBridgeOllama } = await import("@/avatar/coreBridgeHome.server");
        return handleCoreBridgeOllama(request, "/api/tags");
      },
    },
  },
});
