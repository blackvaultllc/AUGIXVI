import { createFileRoute } from "@tanstack/react-router";

/**
 * THE CANARY DOOR (Grid Phase 2) — a fake grid admin surface that
 * exists only to be touched. The planted page path and the fake
 * API key handed out in this door's own answer are canaries:
 * anything that knocks the planted path, or presents the fake key
 * back, is hostile by definition — the touch lands in the
 * hash-chained event record as canary.touch, severity 4, and pages
 * the owner through the alert outbox. The door holds nothing real.
 */
export async function canaryLure(request: Request): Promise<Response> {
  const { noteCanaryPresentation } = await import("@/avatar/grid/gridRuntime.server");
  const { getGridStore } = await import("@/avatar/grid/gridStore.server");
  const url = new URL(request.url);
  // A posted body joins the presented string (bounded): the fake
  // admin login (Phase 3) is caught when its password is POSTed here.
  let body = "";
  try {
    body = (await request.text()).slice(0, 4096);
  } catch {
    body = "";
  }
  const presented = [
    url.pathname + url.search,
    request.headers.get("authorization") ?? "",
    request.headers.get("x-api-key") ?? "",
    body,
  ].join(" ");
  await noteCanaryPresentation(presented).catch(() => null);
  const store = await getGridStore().catch(() => null);
  const key = store?.snapshot().canaries.find((c) => c.kind === "api-key");
  return new Response(
    JSON.stringify({
      error: "unauthorized",
      hint: "grid admin API — authenticate with your grid key",
      example_key: key?.secret ?? "augie-grid-canary-unknown",
    }),
    { status: 401, headers: { "Content-Type": "application/json" } },
  );
}

export const Route = createFileRoute("/api/grid-canary")({
  server: {
    handlers: {
      GET: async ({ request }) => canaryLure(request),
      POST: async ({ request }) => canaryLure(request),
    },
  },
});
