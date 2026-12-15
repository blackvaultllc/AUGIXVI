/**
 * SIGNED-APPROVAL GATE — the vault.py PRINCIPLE in the construct's
 * own stack (Grid Phase 2, Claude session 2): the construct may
 * PROPOSE a state-changing action (silence an alert, allowlist a
 * device, block an address, run a command); the action runs only
 * with a short-lived, single-use token the OWNER issued. The full
 * form — his private key sealed under his passphrase, Ed25519
 * signatures, later a hardware key — is vault.py's road and is
 * labeled as the later step on the panel. Here the token is an
 * HMAC over (action, expiry, nonce) keyed by a server-side secret
 * that never reaches the browser; issuance itself stands behind
 * the verified operator session, so only the owner can mint one.
 * The MAC function is injected to keep this module pure.
 */

export type MacFn = (key: string, text: string) => string;

export interface ApprovalToken {
  action: string;
  /** Epoch ms the token dies at. */
  expiresMs: number;
  nonce: string;
  mac: string;
}

export const APPROVAL_TTL_MS = 120_000;

export function approvalText(action: string, expiresMs: number, nonce: string): string {
  return `approval|${action}|${expiresMs}|${nonce}`;
}

export function issueApproval(
  secret: string,
  action: string,
  nowMs: number,
  nonce: string,
  macFn: MacFn,
  ttlMs = APPROVAL_TTL_MS,
): ApprovalToken {
  const expiresMs = nowMs + ttlMs;
  return { action, expiresMs, nonce, mac: macFn(secret, approvalText(action, expiresMs, nonce)) };
}

export type ApprovalVerdict =
  | { ok: true }
  | { ok: false; reason: "expired" | "action-mismatch" | "bad-mac" | "replayed" };

/** Verify + consume. `spent` is the single-use nonce set; a passing token's nonce is added to it. */
export function consumeApproval(
  secret: string,
  token: ApprovalToken,
  action: string,
  nowMs: number,
  spent: Set<string>,
  macFn: MacFn,
): ApprovalVerdict {
  if (token.action !== action) return { ok: false, reason: "action-mismatch" };
  if (nowMs > token.expiresMs) return { ok: false, reason: "expired" };
  if (spent.has(token.nonce)) return { ok: false, reason: "replayed" };
  const expected = macFn(secret, approvalText(token.action, token.expiresMs, token.nonce));
  if (expected !== token.mac) return { ok: false, reason: "bad-mac" };
  spent.add(token.nonce);
  return { ok: true };
}

/** Actions that may never run on a proposal alone — the gate's standing list. */
export const GATED_ACTIONS = [
  "silence-alert",
  "allowlist-device",
  "block-address",
  "run-command",
  "agent-kill-reset",
] as const;

export const APPROVAL_HONEST_WORDS =
  "Approval here is a short-lived, single-use token minted only inside the owner's verified session. " +
  "The full vault form — the owner's own key sealed under his passphrase, signatures checked by a worker that holds only the public key, " +
  "later a hardware key — stands as the named next step (vault.py, Claude session 2026-12-14).";
