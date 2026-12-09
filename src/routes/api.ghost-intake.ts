import { createFileRoute } from "@tanstack/react-router";

/**
 * POST /api/ghost-intake — the IEM intake door's wire
 * (owner orders 2026-12-09; wired 2026-12-09 when the
 * deploy verification found the door's server functions
 * carried no RPC registration in the build — nothing in
 * the construct calls them, so no endpoint existed for
 * IEM to knock on).
 *
 * This route is a thin wire, not a second door: it hands
 * the payload to the intake functions in
 * ghostIntake.server.ts, which hold the key check and the
 * registry law. The key is demanded exactly as there —
 * where no key is set on the core, the door is closed to
 * every call. Answers are the functions' own: an
 * application learns only that it registered and which
 * Ghost number it filled; the feed answers only the
 * recognition export. Nothing about this construct rides
 * back — no page, no form, no names beyond the export's.
 *
 * Body: { action: "apply", intakeKey, application }
 *       { action: "feed", intakeKey }
 */
export const Route = createFileRoute("/api/ghost-intake")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ ok: false, error: "invalid JSON" }, { status: 400 });
        }
        const v = body as { action?: unknown; intakeKey?: unknown; application?: unknown };
        if (typeof v?.intakeKey !== "string" || (v.action !== "apply" && v.action !== "feed")) {
          return Response.json({ ok: false, error: "invalid intake request" }, { status: 400 });
        }
        const { submitGhostApplicationFromIem, getGhostRegistryFeedForIem } = await import(
          "@/avatar/ghostIntake.server"
        );
        if (v.action === "apply") {
          const result = await submitGhostApplicationFromIem({
            data: { intakeKey: v.intakeKey, application: v.application },
          });
          return Response.json(result);
        }
        const result = await getGhostRegistryFeedForIem({ data: { intakeKey: v.intakeKey } });
        return Response.json(result);
      },
    },
  },
});
