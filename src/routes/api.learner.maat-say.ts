import { createFileRoute } from "@tanstack/react-router";

/**
 * POST /api/learner/maat-say — Ma'at's young voice on Khadija's
 * side (owner order, voice call 2026-12-08). Learner-scoped twin
 * of the Flower's say doorway, for the figure at the head of her
 * home only: text in, WAV out in the young girl's voice (Piper
 * en_US-amy-medium raised ×1.25 — synthesized, never a recording
 * of a child). It is on her allowlist; the operator's /api/say
 * stays outside her wall. Where the voice is not installed on
 * the answering host the route answers 503 with the reason and
 * her page falls back to the device's own speech. All logic
 * lives in avatar/learner/learnerMaatSay.server.ts (imported
 * lazily so nothing server-side leaks into the client bundle).
 */
export const Route = createFileRoute("/api/learner/maat-say")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleLearnerMaatSayRequest } = await import(
          "@/avatar/learner/learnerMaatSay.server"
        );
        return handleLearnerMaatSayRequest(request);
      },
    },
  },
});
