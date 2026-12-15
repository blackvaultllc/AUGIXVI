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
