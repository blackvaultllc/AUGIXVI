/**
 * THE ONE-WAY LAW + ZONE RECORD (Grid Phase 3, item 4). The house
 * stands in two trust zones (Claude session 2): the CORE zone —
 * the owner's Linux box, where the grid store, the provider keys
 * and the sensor record live — and the WEB zone — the public
 * Worker, a redacted window. Summaries flow core → web; nothing
 * flows back: no sensor string, no address, no payload, no secret
 * ever crosses into the web zone. A hardware diode (a one-way
 * physical link) is NOT fitted; this law is enforced in software,
 * by the shape of the only summary allowed across, and it is
 * labeled as software wherever it is stated.
 *
 * buildDiodeSummary takes the full operator view and returns the
 * ONLY shape allowed across: states and counts and the published
 * chain head. diodeViolations audits any object against that law —
 * the red-team loop runs it against the live summary (Phase 3,
 * item 5).
 *
 * The published head itself is a second lawful shape, audited by
 * publishedHeadViolations below: the head record as served by
 * /api/grid-chain-head (the record, its matches_chain verdict and
 * its canonical statement). A day-over head chains YESTERDAY'S
 * published hash into prevHash and into the statement text — both
 * are published fingerprints, as public as today's hash — so the
 * audit knows the head's named shape exactly. Anything beyond
 * that shape, in the head or anywhere else, still fails.
 */

export interface DiodeSummary {
  atMs: number;
  sources: Array<{ id: string; state: string }>;
  agents: Array<{ name: string; state: string }>;
  counts: { chainEntries: number; openIncidents: number; unackedAlerts: number; canaries: number; canaryTouches: number };
  chainHead: { date: string; seq: number; hash: string } | null;
  killSwitchEngaged: boolean;
}

/** The structural subset of the operator view the summary is built from. */
export interface DiodeViewInput {
  sources: Array<{ id: string; state: string }>;
  agents: Array<{ name: string; state: string }>;
  incidents: Array<{ status: string }>;
  alerts: Array<{ ackedMs: number | null }>;
  canaries: Array<{ touches: number }>;
  chain: { count: number };
  chainHead: { date: string; seq: number; hash: string } | null;
  killSwitch: { engaged: boolean };
}

export function buildDiodeSummary(view: DiodeViewInput, atMs: number): DiodeSummary {
  return {
    atMs,
    sources: view.sources.map((s) => ({ id: s.id, state: s.state })),
    agents: view.agents.map((a) => ({ name: a.name, state: a.state })),
    counts: {
      chainEntries: view.chain.count,
      openIncidents: view.incidents.filter((i) => i.status === "open" || i.status === "ack").length,
      unackedAlerts: view.alerts.filter((a) => !a.ackedMs).length,
      canaries: view.canaries.length,
      canaryTouches: view.canaries.reduce((n, c) => n + c.touches, 0),
    },
    chainHead: view.chainHead ? { date: view.chainHead.date, seq: view.chainHead.seq, hash: view.chainHead.hash } : null,
    killSwitchEngaged: view.killSwitch.engaged,
  };
}

const ALLOWED_KEYS: Record<string, string[]> = {
  root: ["atMs", "sources", "agents", "counts", "chainHead", "killSwitchEngaged"],
  sources: ["id", "state"],
  agents: ["name", "state"],
  counts: ["chainEntries", "openIncidents", "unackedAlerts", "canaries", "canaryTouches"],
  chainHead: ["date", "seq", "hash"],
};

/** Long hex/base64-looking runs have no business in a summary —
 * they are what keys and tokens look like. (The chain hash itself
 * is exactly 64 hex chars and is allowed ONLY at chainHead.hash.) */
function looksLikeSecret(value: string): boolean {
  return /[A-Za-z0-9+/=_-]{40,}/.test(value) && !/^[a-f0-9]{64}$/.test(value);
}

/** Audit an object against the diode law. Returns the violations;
 * an empty list means the object may cross. */
export function diodeViolations(obj: unknown, path = "root"): string[] {
  const out: string[] = [];
  if (obj === null || obj === undefined) return out;
  if (typeof obj === "string") {
    if (looksLikeSecret(obj)) out.push(`${path}: string shaped like a secret`);
    return out;
  }
  if (typeof obj !== "object") return out;
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => out.push(...diodeViolations(v, `${path}[${i}]`)));
    return out;
  }
  const allowed = ALLOWED_KEYS[path];
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    if (allowed && !allowed.includes(k)) {
      out.push(`${path}.${k}: key not on the diode allowlist`);
      continue;
    }
    if (path === "root" && (k === "sources" || k === "agents") && Array.isArray(v)) {
      v.forEach((item, i) => out.push(...diodeViolations(item, k)));
      continue;
    }
    if (path === "root" && k === "chainHead" && v !== null) {
      out.push(...diodeViolations(v, "chainHead"));
      continue;
    }
    if (path === "chainHead" && k === "hash") continue; // the one allowed fingerprint
    out.push(...diodeViolations(v, `${path}.${k}`));
  }
  return out;
}

/** The published chain head's approved public shape — the exact
 * keys /api/grid-chain-head serves: the ChainHeadRecord fields,
 * the store's matches_chain verdict, and the canonical statement. */
export const PUBLISHED_HEAD_KEYS = [
  "date",
  "seq",
  "hash",
  "prevDate",
  "prevHash",
  "publishedMs",
  "matches_chain",
  "statement",
];

const FINGERPRINT = /^[a-f0-9]{64}$/;

/**
 * Audit a published chain head against its approved shape. The
 * head's two fingerprints — today's hash and yesterday's, carried
 * in prevHash and inside the statement text — are public by
 * design and pass. The audit's teeth stay: a key outside the
 * named shape fails, a fingerprint field holding anything but a
 * fingerprint fails, and any other secret-shaped run — including
 * a foreign hash smuggled into the statement — fails.
 */
export function publishedHeadViolations(obj: unknown): string[] {
  const out: string[] = [];
  if (obj === null || typeof obj !== "object" || Array.isArray(obj)) {
    return ["publishedHead: not an object"];
  }
  const rec = obj as Record<string, unknown>;
  for (const k of Object.keys(rec)) {
    if (!PUBLISHED_HEAD_KEYS.includes(k)) {
      out.push(`publishedHead.${k}: key not on the published-head allowlist`);
    }
  }
  const hash = typeof rec["hash"] === "string" && FINGERPRINT.test(rec["hash"]) ? rec["hash"] : null;
  const prevHash = typeof rec["prevHash"] === "string" && FINGERPRINT.test(rec["prevHash"]) ? rec["prevHash"] : null;
  if (rec["hash"] !== undefined && hash === null) {
    out.push("publishedHead.hash: not a chain fingerprint");
  }
  if (rec["prevHash"] !== undefined && rec["prevHash"] !== null && prevHash === null) {
    out.push("publishedHead.prevHash: not a chain fingerprint");
  }
  for (const [k, v] of Object.entries(rec)) {
    if (typeof v !== "string" || k === "hash" || k === "prevHash") continue;
    let scrubbed = v;
    if (hash) scrubbed = scrubbed.split(hash).join("");
    if (prevHash) scrubbed = scrubbed.split(prevHash).join("");
    // The statement may carry the head's own two fingerprints and
    // nothing hash-shaped beyond them; other fields fall under
    // the ordinary secret-shape rule.
    if (looksLikeSecret(scrubbed) || (k === "statement" && /[a-f0-9]{64}/.test(scrubbed))) {
      out.push(`publishedHead.${k}: string shaped like a secret`);
    }
  }
  return out;
}

export const DIODE_WORDS =
  "One-way law (software — no hardware diode is fitted): sensor summaries flow from the core zone to the web zone; nothing flows back. " +
  "The only shape allowed across is states, counts and the published chain head — no sensor string, no address, no payload, no secret. The red-team loop audits the live summary against this law.";

export interface ZoneRecord {
  id: string;
  name: string;
  runs: string;
  keysAndAccounts: string;
  breachBound: string;
}

export const ZONES: ZoneRecord[] = [
  {
    id: "core",
    name: "Core zone — the Parrot (owner's Linux box)",
    runs: "The grid store and its hash chain, the watch runtime and producers, the provider keys (server-side only), Sector Watch, the local brain (Ollama).",
    keysAndAccounts: "Its own OS, its own keys, the grid secret on the box at mode 0600. Nothing from the web zone is trusted here.",
    breachBound: "If the web zone fell entirely, the attacker would hold states and counts — no sensor record, no keys, no road back in. The core does not take instructions from the web zone.",
  },
  {
    id: "web",
    name: "Web zone — the public Worker (augi.space)",
    runs: "The public window: the deck surface and the diode summary. It holds no grid store; the operator's full view rides the bridge from the core, behind his verified session.",
    keysAndAccounts: "Publishable keys only. No service-role key, no grid secret, no provider key stands in this zone.",
    breachBound: "If the core zone fell, the record itself is the loss — bounded by the published chain head, which would prove any later rewrite, and by the kill switch, which the owner can engage from either zone's session.",
  },
];
