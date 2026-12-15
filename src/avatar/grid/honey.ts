/**
 * HONEY — the widened canary field (Grid Phase 3, item 1, in the
 * order decided 2026-12-14). Phase 2 planted two canaries behind
 * the canary door. Phase 3 widens the field across the owner's
 * repos and his box: a fake .env in the repo, a fake .env in the
 * app tree, a fake admin login, a canary document, a DNS token.
 * Every value is UNIQUE, so a touch names what was touched and
 * where it leaked from; every touch lands in the chained record
 * (canary.touch / honey.file_touch, severity 4 — Ọnyà's beat).
 *
 * Two families, two derivations:
 *  - REPO canaries are static by design: the value sits in the
 *    repo on purpose — a fake key whose whole job is to be seen
 *    if the repo leaks, worthless for anything else. The core
 *    seeds its registry with the same published value.
 *  - BOX canaries derive from the core's own grid secret (HMAC,
 *    injected to keep this module pure): unique to this box,
 *    never in any repo, never printed on any surface. The runtime
 *    writes the plant manifest into the grid dir (core-only);
 *    the planter service on the box writes the files and reports
 *    their hashes back.
 *
 * Honest limits, stated where they are used: a planted FILE's
 * touch is proven when its content changes or it vanishes — a
 * silent read copies nothing detectable on this filesystem. The
 * document's phone-home is the fetch of its unique URL (a house
 * road); the DNS token's resolution is NOT visible on the current
 * nameserver road, so its touch fires on presentation of the name
 * or a fetch of its paired URL — never claimed otherwise.
 */
import type { MacFn } from "./approvals";
import type { Canary } from "./canary";

/* ------------------------- the repo plant ------------------------- */

/** The fake key committed in core-side/grid/.env.backup — fake by
 * design, planted to be seen if the repo leaks. NOT a credential. */
export const HONEY_REPO_ENV_SECRET = "augie-honey-repoenv-7f3a9c1e5b284d06a1f4c8e29d0357ab";
export const HONEY_REPO_ENV_PATH = "core-side/grid/.env.backup";

/* ------------------------- box derivation ------------------------- */

/** Derive one box canary value from the core secret. Deterministic
 * per core: the same core always plants the same field. */
export function deriveHoneyValue(secret: string, canaryId: string, macFn: MacFn): string {
  return macFn(secret, `honey|${canaryId}`).replace(/[^a-f0-9]/g, "").slice(0, 32);
}

export interface HoneySpec {
  id: string;
  kind: Canary["kind"];
  label: string;
  placement: string;
  /** How the secret is formed from the derived hex. */
  form: (hex: string) => string;
}

export const HONEY_BOX_SPECS: HoneySpec[] = [
  {
    id: "canary-env-box",
    kind: "env-file",
    label: "Fake .env backup in the app tree",
    placement: "Parrot · ~/augie-app/.env.backup",
    form: (hex) => `augie-honey-boxenv-${hex}`,
  },
  {
    id: "canary-login",
    kind: "login",
    label: "Fake grid admin login (user: grid-admin-backup)",
    placement: "Parrot · ~/augie-grid/grid-admin-backup.conf + the passwords document",
    form: (hex) => `Hny-${hex.slice(0, 16)}!`,
  },
  {
    id: "canary-doc",
    kind: "document",
    label: "Canary document — passwords_backup.csv",
    placement: "Parrot · ~/passwords_backup.csv",
    form: (hex) => `doc-${hex.slice(0, 24)}`,
  },
  {
    id: "canary-dns",
    kind: "dns-token",
    label: "DNS token — backup server name in the planted documents",
    placement: "inside the planted documents (resolution not visible on the current nameserver road)",
    form: (hex) => `bk${hex.slice(0, 12)}.honey.augi.space`,
  },
];

/** The public fetch URL a canary document carries — a house road:
 * fetching it presents the token to the canary door. */
export function honeyDocUrl(docSecret: string): string {
  return `https://augi.space/api/grid-canary/${docSecret}`;
}

/* ------------------------- fake file bodies ------------------------- */

/** A plausible .env backup. Every value is fake; one is a canary. */
export function fakeEnvContents(boxKey: string, dnsName: string): string {
  return [
    "# backup of production env — rotated 2026-11-30, kept for rollback",
    "SUPABASE_URL=https://ggojqxzyuvzmjrnoovcp.supabase.co",
    "GRID_BACKUP_KEY=" + boxKey,
    "SMTP_HOST=mail.iemtechnology.xyz",
    "SMTP_USER=backups@iemtechnology.xyz",
    "SMTP_PASS=not-a-real-password-0000",
    `BACKUP_SERVER=${dnsName}`,
    "",
  ].join("\n");
}

/** The canary document: a passwords spreadsheet in CSV dress. The
 * fetch URL and the DNS name inside it are the phone-home. */
export function fakeDocumentContents(docSecret: string, dnsName: string, loginPass: string): string {
  return [
    "service,username,password,notes",
    `grid admin,grid-admin-backup,${loginPass},backup console login`,
    `backup server,root,,${dnsName}`,
    `recovery doc,owner,,${honeyDocUrl(docSecret)}`,
    "email,admin@iemtechnology.xyz,not-a-real-password-1111,old mailbox",
    "",
  ].join("\n");
}

/** A fake admin config carrying the honey login. */
export function fakeConfigContents(loginPass: string, dnsName: string): string {
  return [
    "# grid admin backup console — emergency access only",
    "admin_user=grid-admin-backup",
    `admin_pass=${loginPass}`,
    `backup_server=${dnsName}`,
    "console=https://augi.space/api/grid-canary",
    "",
  ].join("\n");
}

/* ------------------------- planted-file judging ------------------------- */

export interface HoneyFileReport {
  sha256: string;
  mtimeMs: number;
  size: number;
  present: boolean;
}

export type HoneyFileBaseline = Record<string, HoneyFileReport>;

export interface HoneyTouch {
  name: string;
  change: "modified" | "missing";
}

/**
 * Judge the planter's report against the planted baseline. The
 * first report SETS the baseline (no touches). After that, a
 * changed hash or a vanished file is a touch; the baseline then
 * moves to the new state so one tamper fires once, not forever.
 */
export function judgeHoneyFiles(
  baseline: HoneyFileBaseline,
  reported: HoneyFileBaseline,
): { touches: HoneyTouch[]; baseline: HoneyFileBaseline } {
  const names = Object.keys(reported);
  if (Object.keys(baseline).length === 0 && names.length > 0) {
    return { touches: [], baseline: { ...reported } };
  }
  const touches: HoneyTouch[] = [];
  const next: HoneyFileBaseline = { ...baseline };
  for (const name of names) {
    const was = baseline[name];
    const now = reported[name]!;
    if (!was) {
      next[name] = now;
      continue;
    }
    if (!now.present && was.present) {
      touches.push({ name, change: "missing" });
      next[name] = now;
    } else if (now.present && was.present && now.sha256 !== was.sha256) {
      touches.push({ name, change: "modified" });
      next[name] = now;
    } else if (now.present && !was.present) {
      next[name] = now; // restored — noted in the baseline, not a touch
    }
  }
  return { touches, baseline: next };
}

export const HONEY_HONEST_WORDS =
  "Honey field: unique fake keys, a fake .env, a fake admin login, a canary document and a DNS token, " +
  "planted across the repo and this box by Ọnyà. A touch is hostile by definition and names the plant it came from. " +
  "A planted file's touch is proven when its content changes or it vanishes; a silent read leaves no mark on this filesystem, and the panel does not pretend otherwise. " +
  "The document phones home when its unique address is fetched. The DNS token's resolution is not visible on the current nameserver road — its touch fires on presentation, never claimed as seen in DNS.";
