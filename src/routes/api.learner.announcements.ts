import { createFileRoute } from "@tanstack/react-router";

/**
 * /api/learner/announcements — Khadija's announcements doorway
 * (Captain's order 2026-12-03). Learner-scoped and on her
 * allowlist BY DESIGN, under the request doorway's law read in
 * the other direction: the only words that come back through
 * it are her father's own announcements to her (everyone, or
 * her department, the Academy), unread first, and her mark
 * when she has read one. It opens no content, no tool, and no
 * surface beyond them. All logic lives in
 * avatar/learner/announcements.server.ts (imported lazily so
 * nothing server-side leaks into the client bundle).
 */
export const Route = createFileRoute("/api/learner/announcements")({
  server: {
    handlers: {
      GET: async () => {
        const { handleLearnerAnnouncementsGet } = await import(
          "@/avatar/learner/announcements.server"
        );
        return handleLearnerAnnouncementsGet();
      },
      POST: async ({ request }) => {
        const { handleLearnerAnnouncementsPost } = await import(
          "@/avatar/learner/announcements.server"
        );
        return handleLearnerAnnouncementsPost(request);
      },
    },
  },
});
