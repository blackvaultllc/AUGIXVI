/**
 * CORE BRIDGE — the road home (owner order 2026-12-06: "Build the bridge
 * home").
 *
 * The public Worker (augi.space) has no filesystem, so its core memory
 * store can never exist there — the status honestly read NOT CONFIGURED
 * and the brain's Ollama leg pointed at a localhost that, server-side on
 * Cloudflare, is nobody's machine. The bridge gives the Worker ONE
 * controlled path to the real core: a Cloudflare Tunnel hostname that
 * reaches only the Augie app on the core machine, and these endpoints
 * inside that app:
 *
 *   POST /api/core-bridge/records  — read the home core's records
 *   POST /api/core-bridge/append   — append records to the home store
 *   POST /api/core-bridge/ollama/api/chat (+ /api/tags) — the home Ollama
 *
 * Two locks on every bridge door, checked on the HOME side:
 *   1. the shared bridge token (CORE_BRIDGE_TOKEN, header
 *      x-core-bridge-token) — proves the caller is our own Worker;
 *   2. for memory, the operator's own access token, re-verified by the
 *      same operator-session check the local endpoints use — the bridge
 *      moves records only for the verified operator.
 *
 * The Ollama door carries lock 1 only: the brain pipe is a server-side
 * caller holding no operator token, and Ollama itself stays bound to
 * the core machine's localhost — the tunnel exposes the APP, never
 * Ollama directly.
 *
 * Nothing here arms itself: with CORE_BRIDGE_TOKEN unset on a machine,
 * its bridge doors answer 404; with CORE_BRIDGE_URL/TOKEN unset on the
 * Worker, no relay is attempted and the old honest NOT CONFIGURED
 * stands. The home copy never uses the relay — its local store wins.
 */
import { getRequest } from "@tanstack/react-start/server";
import { isCoreRecord, type CoreRecord } from "./coreMemory";

type RequestWithCloudflareEnv = Request & {
  runtime?: { cloudflare?: { env?: Record<string, unknown> } };
};

export const CORE_BRIDGE_TOKEN_HEADER = "x-core-bridge-token";

/** Server env read: Cloudflare runtime env first, then process env. */
export function readServerEnv(name: string): string | undefined {
  try {
    const request = getRequest() as RequestWithCloudflareEnv;
    const runtimeEnv = request.runtime?.cloudflare?.env ?? {};
    const value = runtimeEnv[name] ?? process.env[name];
    return typeof value === "string" && value.trim() ? value.trim() : undefined;
  } catch {
    const value = process.env[name];
    return typeof value === "string" && value.trim() ? value.trim() : undefined;
  }
}

export interface CoreBridgeConfig {
  url: string;
  token: string;
}

/** The relay target for THIS server, or null when no bridge is configured. */
export function getCoreBridgeConfig(): CoreBridgeConfig | null {
  const url = readServerEnv("CORE_BRIDGE_URL")?.replace(/\/+$/, "");
  const token = readServerEnv("CORE_BRIDGE_TOKEN");
  if (!url || !token) return null;
  return { url, token };
}

/** Home side: the bridge doors exist only when a token is configured here. */
export function coreBridgeArmed(): boolean {
  return readServerEnv("CORE_BRIDGE_TOKEN") !== undefined;
}

/** Constant-time token check. False when the bridge is not armed. */
export function bridgeTokenMatches(presented: string | null | undefined): boolean {
  const expected = readServerEnv("CORE_BRIDGE_TOKEN");
  if (!expected || !presented) return false;
  if (presented.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= presented.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

/* ------------------------- relay client (Worker side) ------------------------ */

export interface RelayRecordsView {
  available: boolean;
  records: CoreRecord[];
}

/**
 * Shape the home core's records answer. Anything malformed is refused
 * wholesale (null) — a bridge that half-answers is worse than one that
 * says nothing, because the status line is earned from this answer.
 */
export function parseRelayRecordsView(payload: unknown): RelayRecordsView | null {
  if (!payload || typeof payload !== "object") return null;
  const p = payload as { available?: unknown; authorized?: unknown; records?: unknown };
  if (p.authorized !== true || p.available !== true || !Array.isArray(p.records)) return null;
  return { available: true, records: p.records.filter(isCoreRecord) };
}

const RELAY_TIMEOUT_MS = 15_000;

async function relayPost(
  path: string,
  body: unknown,
  fetchFn: typeof fetch,
): Promise<unknown | null> {
  const config = getCoreBridgeConfig();
  if (!config) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), RELAY_TIMEOUT_MS);
  try {
    const res = await fetchFn(`${config.url}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        [CORE_BRIDGE_TOKEN_HEADER]: config.token,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as unknown;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Read the home core's records through the bridge. Null: no bridge / no answer. */
export async function relayReadCoreRecords(
  accessToken: string,
  fetchFn: typeof fetch = fetch,
): Promise<RelayRecordsView | null> {
  const payload = await relayPost("/api/core-bridge/records", { accessToken }, fetchFn);
  return parseRelayRecordsView(payload);
}

/** Append records to the home core's store through the bridge. */
export async function relayAppendCoreRecords(
  accessToken: string,
  records: CoreRecord[],
  fetchFn: typeof fetch = fetch,
): Promise<boolean> {
  if (records.length === 0) return false;
  const payload = await relayPost("/api/core-bridge/append", { accessToken, records }, fetchFn);
  if (!payload || typeof payload !== "object") return false;
  const p = payload as { authorized?: unknown; available?: unknown; written?: unknown };
  return p.authorized === true && p.available === true && p.written === true;
}

/**
 * GRID RELAY (Grid Phase 2): the grid record lives on the home
 * core; the operator's deck on the Worker reaches it through this
 * same double-locked road (bridge token + verified operator
 * token, both checked on the HOME side by
 * /api/core-bridge/grid). fn names the grid operation; payload is
 * its argument object. Null: no bridge, no answer, refused.
 */
export async function relayGrid(
  accessToken: string,
  fn: string,
  payload: Record<string, unknown>,
  fetchFn: typeof fetch = fetch,
): Promise<unknown | null> {
  return relayPost("/api/core-bridge/grid", { accessToken, fn, payload }, fetchFn);
}

/**
 * The home core's travel-guard record through the bridge — the
 * Security Defense Map's record (owner order 2026-12-15). The
 * same double-locked road (bridge token + verified operator
 * token, both checked on the HOME side by
 * /api/core-bridge/travel-guard). fn names the operation
 * ("view" | "save"); payload is its argument object. Null: no
 * bridge, no answer, refused.
 */
export async function relayTravelGuard(
  accessToken: string,
  fn: string,
  payload: Record<string, unknown>,
  fetchFn: typeof fetch = fetch,
): Promise<unknown | null> {
  return relayPost("/api/core-bridge/travel-guard", { accessToken, fn, payload }, fetchFn);
}
