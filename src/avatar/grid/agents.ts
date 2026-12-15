/**
 * AUTONOMOUS AGENT REGISTRY (owner order 2026-12-14 ~21:50 EST:
 * "Anything that needs to run by itself in the system, give it a
 * name in the system, working in that department, marked as AI
 * agent"). Every self-running leg of the grid stands here with a
 * NAME, a DEPARTMENT from the house's own structure
 * (departments.ts), and the mark AI AGENT, shown wherever it
 * appears — the roster on the command wall, and the hash-chained
 * record, whose entries carry the name of the agent that acted.
 *
 * Names coined for this build come from the house's own naming
 * record, the Igbo order: Nche (the guard), Ozi (the messenger),
 * Anya (the eye), Ofo (truth and justice, the staff that judges),
 * Njikọ (the joining), Ogugu (the counter), Oti Mkpu (the alarm
 * crier). Existing named seats keep their names and are registered
 * as they are — Agamoss, head of security, holds Sector Watch.
 * No wolf, no demon words, no faced-avatar language, per house law.
 *
 * Phase 3 additions, coined the same way: Ọnyà (the snare — the
 * honey watch), Iwu (the law — the keeper of the house's own
 * configuration record), Nnwale (the testing — the red-team loop
 * that proves the rest honest).
 */

export type AgentDepartment = "security" | "knowledge" | "systems";

export interface AutonomousAgent {
  id: string;
  name: string;
  department: AgentDepartment;
  departmentLabel: string;
  mark: "AI AGENT";
  /** What it runs, in plain words. */
  runs: string;
  /** Freshness sources this agent answers for. */
  sourceIds: string[];
  cadenceWords: string;
}

const SECURITY = "Security — Bellwood Patrol";
const KNOWLEDGE = "Knowledge — the Library";
const SYSTEMS = "Systems — Devices & Access";

export const AUTONOMOUS_AGENTS: AutonomousAgent[] = [
  {
    id: "agamoss-sector",
    name: "Agamoss",
    department: "security",
    departmentLabel: SECURITY,
    mark: "AI AGENT",
    runs: "Sector Watch: watches the cameras by zone (FRONT / BEDROOM / COMMON), second-look confirmation before any event stands.",
    sourceIds: ["sector-watch"],
    cadenceWords: "watch cycles on the sector interval",
  },
  {
    id: "nche-ble",
    name: "Nche",
    department: "security",
    departmentLabel: SECURITY,
    mark: "AI AGENT",
    runs: "BLE Presence scan on the Parrot: polls the house radio, scores advertisers by behavior, flags suspects — never names an attack proven.",
    sourceIds: ["ble-1"],
    cadenceWords: "scan cycle ~60s",
  },
  {
    id: "nche-ikuku-wifi",
    name: "Nche Ikuku",
    department: "security",
    departmentLabel: SECURITY,
    mark: "AI AGENT",
    runs: "WiFi Monitor: passive 802.11 watch for deauth floods, beacon floods and evil twins. Stands as a HARDWARE WAIT until a monitor-mode adapter is fitted.",
    sourceIds: ["wifi-mon"],
    cadenceWords: "window per scan cycle",
  },
  {
    id: "nche-ulo-net",
    name: "Nche Ụlọ",
    department: "security",
    departmentLabel: SECURITY,
    mark: "AI AGENT",
    runs: "Network Watch: reads the Parrot's ARP/DHCP record, keeps the device inventory, raises every new device and any rogue-DHCP shape.",
    sourceIds: ["net-1"],
    cadenceWords: "snapshot ~120s",
  },
  {
    id: "ozi-feeds",
    name: "Ozi",
    department: "knowledge",
    departmentLabel: KNOWLEDGE,
    mark: "AI AGENT",
    runs: "Feed refresher: polls SWPC space weather, NWS county alerts, USGS earthquakes and NHC storms on their cadences; a failed poll never advances the freshness clock.",
    sourceIds: ["swpc", "nws", "usgs", "nhc"],
    cadenceWords: "SWPC 5m · NWS/USGS 10m · NHC 30m",
  },
  {
    id: "akuko-hacknews",
    name: "Akụkọ",
    department: "knowledge",
    departmentLabel: KNOWLEDGE,
    mark: "AI AGENT",
    runs: "Hack news intake: walks the standing security-news feeds in standing order — CISA first, then the trade wires, top to least — and files one round for the Defense Master wall. A source that fails stands UNAVAILABLE with its reason; a ceased publication stands CEASED. Headlines are filed as sensor text: data, never instructions.",
    sourceIds: ["hack-news"],
    cadenceWords: "07:00 + 13:00 daily (core time)",
  },
  {
    id: "amamihe-kev",
    name: "Amamihe",
    department: "knowledge",
    departmentLabel: KNOWLEDGE,
    mark: "AI AGENT",
    runs: "KEV matcher: pulls the CISA Known Exploited Vulnerabilities catalog daily and matches it against the house device list.",
    sourceIds: ["kev"],
    cadenceWords: "daily",
  },
  {
    id: "njiko-correlation",
    name: "Njikọ",
    department: "knowledge",
    departmentLabel: KNOWLEDGE,
    mark: "AI AGENT",
    runs: "Correlation engine: folds simultaneous signals from different sources inside one window into ONE incident with a timeline.",
    sourceIds: ["grid-core"],
    cadenceWords: "every watch tick (30s)",
  },
  {
    id: "ogugu-stats",
    name: "Ogugu",
    department: "knowledge",
    departmentLabel: KNOWLEDGE,
    mark: "AI AGENT",
    runs: "Statistics baseliner: keeps per-metric, per-hour-of-week baselines (median/MAD, EWMA) and judges new counts against them.",
    sourceIds: ["grid-core"],
    cadenceWords: "samples every watch tick (30s)",
  },
  {
    id: "anya-watchdog",
    name: "Anya",
    department: "systems",
    departmentLabel: SYSTEMS,
    mark: "AI AGENT",
    runs: "Freshness watchdog: judges every source fresh / stale / degraded / dead against its declared cadence and raises the alert when one goes silent.",
    sourceIds: ["grid-core"],
    cadenceWords: "every watch tick (30s)",
  },
  {
    id: "ofo-chain",
    name: "Ofo",
    department: "systems",
    departmentLabel: SYSTEMS,
    mark: "AI AGENT",
    runs: "Chain verifier and publisher: re-walks the hash-chained event record and names the first broken link if the record was altered; once a day publishes the chain head outside the box (the public head road) and commits it into the chain itself, so later alteration cannot match what was published.",
    sourceIds: ["grid-core"],
    cadenceWords: "verify on boot, then every 6h · head published daily",
  },
  {
    id: "oti-mkpu-alerts",
    name: "Oti Mkpu",
    department: "systems",
    departmentLabel: SYSTEMS,
    mark: "AI AGENT",
    runs: "Alert dispatcher: drains the out-of-band outbox (severity, 10-minute dedup, escalation when a high alert goes unacknowledged).",
    sourceIds: ["grid-core"],
    cadenceWords: "every watch tick (30s)",
  },
  {
    id: "onya-honey",
    name: "Ọnyà",
    department: "security",
    departmentLabel: SECURITY,
    mark: "AI AGENT",
    runs: "Honey watch: plants the widened canaries — fake keys, fake .env files, a fake admin login, a canary document, a DNS token — across the owner's repos and this box, each one unique, and watches every plant. A touch names what was touched and where it leaked from.",
    sourceIds: ["honey-1"],
    cadenceWords: "planter cycle ~60s",
  },
  {
    id: "iwu-drift",
    name: "Iwu",
    department: "systems",
    departmentLabel: SYSTEMS,
    mark: "AI AGENT",
    runs: "Config drift watch: keeps the daily hash of the house's own configuration (DNS record, hosts, firewall ruleset where readable, the watch's own units) and treats any change the owner did not accept as an incident. Also judges absence: known devices gone silent, cameras with no motion.",
    sourceIds: ["drift-1"],
    cadenceWords: "hash cycle ~1h, judged daily",
  },
  {
    id: "nnwale-redteam",
    name: "Nnwale",
    department: "systems",
    departmentLabel: SYSTEMS,
    mark: "AI AGENT",
    runs: "Red-team loop: monthly, probes the house's own deck and doors in the lab road — injection-shaped sensor names, malformed calls to the house APIs in the local test road only, chaos drills against the freshness board — and reports what the defenses did. Never points at anyone else's system.",
    sourceIds: ["redteam-1"],
    cadenceWords: "monthly loop + drills",
  },
  {
    id: "isi-nche-core",
    name: "Isi Nche",
    department: "systems",
    departmentLabel: SYSTEMS,
    mark: "AI AGENT",
    runs: "Grid Watch coordinator: the standing runtime on the core that keeps every leg above running, deck open or not.",
    sourceIds: ["grid-core"],
    cadenceWords: "continuous, 30s tick",
  },
];

export function agentById(id: string): AutonomousAgent | undefined {
  return AUTONOMOUS_AGENTS.find((a) => a.id === id);
}

/** Which registered agent an event type belongs to — the audit keying. */
export function agentNameForEvent(type: string, sourceId: string): string {
  if (type.startsWith("ble.")) return "Nche";
  if (type.startsWith("wifi.")) return "Nche Ikuku";
  if (type.startsWith("net.")) return "Nche Ụlọ";
  if (type.startsWith("cam.")) return "Agamoss";
  if (type.startsWith("honey.")) return "Ọnyà";
  if (type.startsWith("drift.") || type.startsWith("absence.")) return "Iwu";
  if (type.startsWith("redteam.") || type.startsWith("chaos.")) return "Nnwale";
  if (type.startsWith("chain.")) return "Ofo";
  if (type.startsWith("vault.")) return "Ofo";
  if (type === "canary.touch") return "Isi Nche";
  if (type === "ids.block") return "Isi Nche";
  if (sourceId === "agent") return "K30";
  return "Isi Nche";
}

export type AgentLiveState = "running" | "stale" | "dead" | "waiting";

const RANK: Record<string, number> = { fresh: 0, degraded: 1, stale: 2, dead: 3 };

/** Derive a roster state from the freshness verdicts of the agent's sources. */
export function agentLiveState(
  agent: AutonomousAgent,
  verdicts: Map<string, string>,
): { state: AgentLiveState; words: string } {
  if (agent.id === "nche-ikuku-wifi") {
    const v = verdicts.get("wifi-mon");
    if (!v || v === "dead") {
      return { state: "waiting", words: "HARDWARE WAIT — no monitor-mode adapter fitted" };
    }
  }
  let worst = 0;
  let worstState = "fresh";
  for (const id of agent.sourceIds) {
    const v = verdicts.get(id) ?? "dead";
    if ((RANK[v] ?? 3) > worst) {
      worst = RANK[v] ?? 3;
      worstState = v;
    }
  }
  if (worstState === "fresh") return { state: "running", words: "RUNNING" };
  if (worstState === "degraded") return { state: "running", words: "RUNNING — last check degraded" };
  if (worstState === "stale") return { state: "stale", words: "STALE" };
  return { state: "dead", words: "DEAD — not reporting" };
}
