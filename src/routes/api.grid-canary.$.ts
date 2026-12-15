import { createFileRoute } from "@tanstack/react-router";
import { canaryLure } from "./api.grid-canary";

/** The planted canary paths under the canary door (see api.grid-canary.ts). */
export const Route = createFileRoute("/api/grid-canary/$")({
  server: {
    handlers: {
      GET: async ({ request }) => canaryLure(request),
      POST: async ({ request }) => canaryLure(request),
    },
  },
});
