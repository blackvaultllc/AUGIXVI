/**
 * SWEEP WATCH STORE — node-only, server-side (owner order
 * 2026-12-09).
 *
 * The detector (sweepWatch.ts) is pure and in-memory; this is
 * its keeper in the server process. Every answered not-found
 * and every trap-path knock the server entry sees is observed
 * here, at request time. When an observation crosses a
 * signature's threshold, the alert is written AT ONCE to
 * Augie's event log — the Ledger the Logs window reads and
 * the unified search pulls — so the sweep surfaces to the
 * Captain and to Ma'at in the record the moment it is
 * detected, not when someone goes looking.
 *
 * Detect-to-record, honestly stated: classification happens
 * synchronously in the request path (microseconds); the
 * Ledger append is fire-and-forget off the response's road,
 * so an alert never slows the answer a probe gets. Where
 * there is no node filesystem (the Cloudflare Worker build),
 * this module fails to load and the server entry continues
 * exactly as before — the online surface's gate record lives
 * in the registry Durable Object, and sweep detection there
 * is a named gap, not a silent one (see the pass report).
 */
import { SweepDetector, sweepAlertSummary, type SweepAlert } from "./sweepWatch";
import { clientIpFromRequest } from "./gateLogStore.server";

const detector = new SweepDetector();

/**
 * Write the alert to the Ledger. Lazy import: the events log
 * is node-only, and a failure to write never changes the
 * answer a request gets — the alert also stands in the
 * process log.
 */
async function writeAlertToLedger(alert: SweepAlert): Promise<void> {
  const summary = sweepAlertSummary(alert);
  try {
    const { appendAugieEvent } = await import("./eventsLog.server");
    await appendAugieEvent({
      type: "note",
      summary,
      detail:
        `Detected at request time by the sweep watch (sweepWatch.ts). ` +
        `First seen ${new Date(alert.firstAtMs).toISOString()}, ` +
        `threshold crossed ${new Date(alert.lastAtMs).toISOString()}.`,
    });
  } catch {
    console.error(`[sweep-watch] ${summary}`);
  }
}

/**
 * Observe one answered request. Returns the alert when this
 * request crossed a threshold (the Ledger write is already
 * under way), else null. Never throws into the request path.
 */
export function observeSweepRequest(input: {
  ip: string;
  path: string;
  status: number;
  userAgent: string;
  atMs?: number;
}): SweepAlert | null {
  try {
    const alert = detector.observe({
      atMs: input.atMs ?? Date.now(),
      ip: input.ip,
      path: input.path,
      status: input.status,
      userAgent: input.userAgent,
    });
    if (alert) void writeAlertToLedger(alert);
    return alert;
  } catch {
    return null;
  }
}

/** Observe a request object directly (the server entry's shape). */
export function observeSweepHttpRequest(request: Request, status: number): SweepAlert | null {
  let pathname: string;
  try {
    pathname = new URL(request.url).pathname;
  } catch {
    return null;
  }
  return observeSweepRequest({
    ip: clientIpFromRequest(request),
    path: pathname.slice(0, 512),
    status,
    userAgent: (request.headers.get("user-agent") ?? "").slice(0, 512),
  });
}
