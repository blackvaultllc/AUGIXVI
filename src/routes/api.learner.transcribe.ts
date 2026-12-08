import { createFileRoute } from "@tanstack/react-router";

/**
 * POST /api/learner/transcribe — Khadija's ear (owner order,
 * voice call 2026-12-08: she gets the same voice feature her
 * father gets — click record, say what she wants to say, press
 * send). The learner-scoped twin of /api/transcribe: her recorded
 * clip rides to the same local speech service on the core through
 * the same forwarder, and only her words come back. It is on her
 * allowlist; the operator's /api/transcribe stays outside her
 * wall. On a surface with no home speech service the forwarder
 * answers 503 with code "stt-absent", and her page hands her to
 * the device's own ears — the same honest road her father's
 * stage takes. All logic lives in avatar/transcribe.server.ts
 * (imported lazily so nothing server-side leaks into the client
 * bundle).
 */
export const Route = createFileRoute("/api/learner/transcribe")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { forwardTranscription } = await import("@/avatar/transcribe.server");
        return forwardTranscription(request);
      },
    },
  },
});
