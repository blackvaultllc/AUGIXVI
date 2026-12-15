/**
 * CORE BRIDGE — the home side of the road (owner order 2026-12-06).
 *
 * These handlers run inside the Augie app ON THE CORE MACHINE, behind
 * the tunnel. They are the only bridge doors, and each one checks, in
 * order:
 *   1. the bridge is armed here (CORE_BRIDGE_TOKEN set) — else 404;
 *   2. the caller's bridge token matches — else 403;
 *   3. for memory doors, the operator access token verifies through
 *      the same operator-session check the local core endpoints use —
 *      else the answer is authorized:false and nothing moves.
 *
 * Memory doors then do exactly what the local endpoints do: the local
 * file store, nothing else. The Ollama door proxies to this machine's
 * own Ollama on localhost — Ollama itself is never exposed; the tunnel
 * reaches this app, and this app reaches Ollama.
 */
import { verifySupabaseOperatorSession } from "./operatorAuth.server";
import { appendCoreRecords, readCoreRecords } from "./coreMemoryStore.server";
import { isCoreRecord, type CoreRecord } from "./coreMemory";
import {
  CORE_BRIDGE_TOKEN_HEADER,
  bridgeTokenMatches,
  coreBridgeArmed,
  readServerEnv,
} from "./coreBridge.server";

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/** The first two locks. Returns an error Response, or null when they pass. */
function bridgeGate(request: Request): Response | null {
  if (!coreBridgeArmed()) return json({ error: "core bridge is not armed on this core" }, 404);
  if (!bridgeTokenMatches(request.headers.get(CORE_BRIDGE_TOKEN_HEADER))) {
    return json({ error: "bridge token refused" }, 403);
  }
  return null;
}

function readAccessToken(body: unknown): string | null {
  if (!body || typeof body !== "object") return null;
  const token = (body as { accessToken?: unknown }).accessToken;
  if (typeof token !== "string" || token.length === 0 || token.length > 16_384) return null;
  return token;
}

async function authorize(accessToken: string): Promise<boolean> {
  const verification = await verifySupabaseOperatorSession({ data: { accessToken } });
  return verification.authorized;
}

async function readBody(request: Request): Promise<unknown> {
  try {
    return (await request.json()) as unknown;
  } catch {
    return null;
  }
}

/** POST /api/core-bridge/records — the home store's records, for the operator. */
export async function handleCoreBridgeRecords(request: Request): Promise<Response> {
  const gate = bridgeGate(request);
  if (gate) return gate;
  const accessToken = readAccessToken(await readBody(request));
  if (!accessToken) return json({ error: "invalid bridge records request" }, 400);
  if (!(await authorize(accessToken))) {
    return json({ authorized: false, available: false, records: [] });
  }
  const { available, records } = await readCoreRecords();
  return json({ authorized: true, available, records: available ? records : [] });
}

/** POST /api/core-bridge/append — append verified records to the home store. */
export async function handleCoreBridgeAppend(request: Request): Promise<Response> {
  const gate = bridgeGate(request);
  if (gate) return gate;
  const body = await readBody(request);
  const accessToken = readAccessToken(body);
  if (!accessToken) return json({ error: "invalid bridge append request" }, 400);
  const raw = (body as { records?: unknown }).records;
  const records: CoreRecord[] = Array.isArray(raw) ? raw.filter(isCoreRecord).slice(0, 50) : [];
  if (records.length === 0) return json({ error: "no valid records to append" }, 400);
  if (!(await authorize(accessToken))) {
    return json({ authorized: false, available: false, written: false });
  }
  const written = await appendCoreRecords(records);
  return json({ authorized: true, available: written, written });
}

/**
 * The home Ollama, proxied: /api/core-bridge/ollama/<path> →
 * http://localhost:11434/<path> on this machine. Bridge token only —
 * the brain pipe holds no operator token (see coreBridge.server.ts).
 */
export async function handleCoreBridgeOllama(
  request: Request,
  ollamaPath: string,
): Promise<Response> {
  const gate = bridgeGate(request);
  if (gate) return gate;
  const base = (
    readServerEnv("CORE_BRIDGE_OLLAMA_URL") ?? "http://localhost:11434"
  ).replace(/\/+$/, "");
  const init: RequestInit = {
    method: request.method,
    headers: { "Content-Type": "application/json" },
  };
  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = await request.text();
  }
  try {
    const res = await fetch(`${base}${ollamaPath}`, init);
    return new Response(await res.text(), {
      status: res.status,
      headers: { "Content-Type": res.headers.get("content-type") ?? "application/json" },
    });
  } catch {
    return json({ error: "home Ollama unreachable" }, 502);
  }
}

/**
 * POST /api/core-bridge/grid — the home core's grid record, for
 * the verified operator only (Grid Phase 2). Same three locks as
 * every bridge door. The operations are the grid server functions
 * themselves, called the way the house calls server functions from
 * server code; on this machine the local store answers, so no
 * relay recursion is possible.
 */
export async function handleCoreBridgeGrid(request: Request): Promise<Response> {
  const gate = bridgeGate(request);
  if (gate) return gate;
  const body = (await readBody(request)) as {
    accessToken?: unknown;
    fn?: unknown;
    payload?: Record<string, unknown>;
  } | null;
  const accessToken = body ? readAccessToken(body) : null;
  if (!accessToken || !body || typeof body.fn !== "string") {
    return json({ error: "invalid bridge grid request" }, 400);
  }
  if (!(await authorize(accessToken))) {
    return json({ authorized: false, available: false });
  }
  const grid = await import("./grid/grid.server");
  const payload = (body.payload ?? {}) as Record<string, unknown>;
  switch (body.fn) {
    case "view":
      return json(await grid.getGridWall({ data: { accessToken } }));
    case "ackAlert":
      return json(await grid.ackGridAlert({ data: { accessToken, id: payload["id"] as number } }));
    case "updateIncident":
      return json(
        await grid.updateGridIncident({
          data: {
            accessToken,
            id: payload["id"] as string,
            notes: payload["notes"] as string | undefined,
            falsePositive: payload["falsePositive"] as boolean | undefined,
          },
        }),
      );
    case "exportEvidence":
      return json(await grid.exportGridEvidence({ data: { accessToken, id: payload["id"] as string } }));
    case "issueApproval":
      return json(await grid.issueGridApproval({ data: { accessToken, action: payload["action"] as string } }));
    case "runAction":
      return json(
        await grid.runGridAction({
          data: {
            accessToken,
            action: payload["action"] as string,
            target: payload["target"] as string,
            token: payload["token"] as never,
            token2: payload["token2"] as never,
          },
        }),
      );
    case "openVault":
      return json(
        await grid.openGridVault({
          data: { accessToken, passphrase: payload["passphrase"] as string },
        }),
      );
    case "setKillSwitch":
      return json(
        await grid.setGridKillSwitch({ data: { accessToken, engaged: payload["engaged"] as boolean } }),
      );
    default:
      return json({ error: "unknown grid operation" }, 400);
  }
}

/**
 * POST /api/core-bridge/travel-guard — the home core's
 * travel-guard record, for the verified operator only (owner
 * order 2026-12-15). Same three locks as every bridge door. The
 * operations are the travel-guard server functions themselves,
 * called the way the house calls server functions from server
 * code; on this machine the local store answers, so no relay
 * recursion is possible.
 */
export async function handleCoreBridgeTravelGuard(request: Request): Promise<Response> {
  const gate = bridgeGate(request);
  if (gate) return gate;
  const body = (await readBody(request)) as {
    accessToken?: unknown;
    fn?: unknown;
    payload?: Record<string, unknown>;
  } | null;
  const accessToken = body ? readAccessToken(body) : null;
  if (!accessToken || !body || typeof body.fn !== "string") {
    return json({ error: "invalid bridge travel guard request" }, 400);
  }
  if (!(await authorize(accessToken))) {
    return json({ authorized: false, available: false, file: null });
  }
  const travelGuard = await import("./travelGuard.server");
  const payload = (body.payload ?? {}) as Record<string, unknown>;
  switch (body.fn) {
    case "view":
      return json(await travelGuard.getTravelGuard({ data: { accessToken } }));
    case "save":
      return json(
        await travelGuard.saveTravelGuard({ data: { accessToken, file: payload["file"] } }),
      );
    default:
      return json({ error: "unknown travel guard operation" }, 400);
  }
}
