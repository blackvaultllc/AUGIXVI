/**
 * DOOR RESTRICTION — RETIRED (owner order 2026-12-08,
 * superseding the cube law of 2026-11-28 ~00:50 CST).
 *
 * This was the request-time enforcement of the cube: called
 * by the server entry before the app handler, it answered a
 * restricted address's PAGE request with a black page — the
 * app never reached, nothing to press, nothing to read. The
 * gate watch (gateWatch.ts) retires the lockout entirely:
 * wrong god-names are counted, Osiris corrects, Montu warns
 * at three and gives the security-team notice at five, and
 * every attempt stands in the record — but no address is
 * ever locked out of the door. The server entry no longer
 * calls this module, and the handler below answers null for
 * every request, kept only so the retirement is explicit
 * and the page-request shape stays pinned by its tests.
 *
 * The restriction record itself (doorStrikes.ts, the
 * operator registry) still stands as history: records
 * written under the old law may carry a restriction time,
 * and the Captain's release still strikes a record from
 * the book. Nothing enforces it.
 */

/** A page request: a GET for a document, not a file, an asset, or a call. */
export function isDoorPageRequest(request: Request): boolean {
  if (request.method !== "GET") return false;
  let pathname: string;
  try {
    pathname = new URL(request.url).pathname;
  } catch {
    return false;
  }
  if (pathname.startsWith("/assets/")) return false;
  if (pathname.startsWith("/api/")) return false;
  if (pathname.startsWith("/_serverFn")) return false;
  const lastSegment = pathname.split("/").pop() ?? "";
  if (lastSegment.includes(".")) return false; // a file (favicon, manifest, …)
  return true;
}

/**
 * The entry's check — RETIRED. Under the gate watch there
 * is no restricted address: every request continues to the
 * app untouched, whatever its record holds.
 */
export async function handleDoorRestriction(
  request: Request,
  env?: unknown,
): Promise<Response | null> {
  void request;
  void env;
  return null;
}
