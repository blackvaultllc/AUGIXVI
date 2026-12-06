import { createFileRoute } from "@tanstack/react-router";

/**
 * POST /api/core-bridge/ollama/api/chat — the home core's Ollama,
 * proxied through the bridge (owner order 2026-12-06). The brain pipe's
 * Ollama leg points at this path via OLLAMA_URL and presents the bridge
 * token; the handler checks it, then talks to Ollama on this machine's
 * localhost. Ollama itself is never exposed to the tunnel.
 */
export const Route = createFileRoute("/api/core-bridge/ollama/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleCoreBridgeOllama } = await import("@/avatar/coreBridgeHome.server");
        return handleCoreBridgeOllama(request, "/api/chat");
      },
    },
  },
});
