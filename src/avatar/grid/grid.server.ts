/**
 * GRID — the operator-gated server functions behind the Command
 * Wall (Grid Phase 2). Every function re-verifies the operator
 * session before a single grid fact crosses the wire. The view is
 * assembled from the core's local grid store; on the public Worker
 * (no local store) the wall reads the bridge-relayed summary the
 * same way the core memory does — and where neither exists, the
 * wall says UNAVAILABLE, in the house's standing honesty law.
 *
 * State-changing actions stand behind the signed-approval gate
 * (approvals.ts): the construct proposes, the owner's token —
 * minted only inside his verified session, short-lived, single
 * use — executes.
 */
import { createServerFn } from "@tanstack/react-start";
import { verifySupabaseOperatorSession } from "../operatorAuth.server";
import { getGridStore, hmacHex, readProducerFile, sha256Hex, type GridStore } from "./gridStore.server";
import { GRID_SOURCES, classifyFreshness, freshnessWords, type FreshnessState } from "./freshness";
import { scoreBleSighting, BLE_COVERAGE_WORDS, type BleSighting } from "./ble";
import { WIFI_HARDWARE_WAIT_WORDS } from "./wifi";
import { SPACE_WEATHER_WORDS, type NwsAlert, type Quake, type Storm } from "./feeds";
import { buildBaselines, ewma, falsePositiveRate, hourOfWeek, judgeCount } from "./stats";
import { evidenceExport, type Incident } from "./correlate";
import {
  consumeApproval,
  consumeTwoApprovals,
  isSensitiveAction,
  issueApproval,
  withinSigningWindow,
  APPROVAL_HONEST_WORDS,
  TWO_APPROVAL_WORDS,
  type ApprovalToken,
} from "./approvals";
import { canaryView, type Canary } from "./canary";
import { hackNewsView, parseHackNewsFile, type HackNewsView } from "./hackNews";
import { severityWords, makeAlert, type AlertRow } from "./alerts";
import { DIODE_WORDS, ZONES } from "./diode";
import { ACCEPTED_CHAIN_FORKS } from "./eventChain";
import { SHAMIR_WORDS } from "./shamir";
import { DECOY_VAULT_CONTENTS, VAULT_WORDS, openVault, type VaultVerifiers } from "./vault";
import { AUTONOMOUS_AGENTS, agentLiveState, type AgentLiveState } from "./agents";
import type { HouseDevice, InventoryEntry, KevEntry } from "./network";

type TokenInput = { accessToken: string };

function isTokenInput(input: unknown): input is TokenInput {
  return (
    typeof input === "object" &&
    input !== null &&
    typeof (input as TokenInput).accessToken === "string" &&
    (input as TokenInput).accessToken.length > 0 &&
    (input as TokenInput).accessToken.length <= 16_384
  );
}

async function authorized(accessToken: string): Promise<boolean> {
  const v = await verifySupabaseOperatorSession({ data: { accessToken } });
  return v.authorized;
}

export interface GridSourceView {
  id: string;
  label: string;
  kind: string;
  state: FreshnessState;
  words: string;
  lastSeenMs: number | null;
}

export interface GridWallView {
  authorized: boolean;
  available: boolean;
  sources: GridSourceView[];
  ble: {
    coverageWords: string;
    devices: Array<BleSighting & { score: number; signals: string[]; suspect: boolean; signature: string | null }>;
    allowlistCount: number;
  };
  wifi: { monitorPresent: boolean; words: string; lastSeenMs: number | null };
  spaceWeather: { words: string; kp: number | null; scales: string[]; alertLines: string[] } | null;
  nwsAlerts: NwsAlert[];
  quakes: Quake[];
  storms: Storm[];
  kev: { total: number; matches: Array<{ device: HouseDevice; hits: KevEntry[] }>; devicesListed: number } | null;
  net: { inventory: InventoryEntry[]; dhcpServers: string[]; gateway: string | null; lastSeenMs: number | null };
  incidents: Incident[];
  alerts: Array<AlertRow & { severityLabel: string; channelSent: boolean }>;
  alertChannel: { configured: boolean; words: string };
  chain: {
    count: number;
    lastVerify: { atMs: number; ok: boolean; breakSeq: number | null; note?: string | null } | null;
  };
  chainHead: { date: string; seq: number; hash: string; publishedMs: number } | null;
  chainTag: { ok: boolean; reason: string; tag: string | null; atMs: number } | null;
  drift: {
    baselineSet: boolean;
    surfaces: Array<{ name: string; readable: boolean; state: "matches" | "drifted" | "unreadable" | "no-baseline" }>;
    absent: Array<{ label: string; lastSeenMs: number }>;
  };
  signing: { window: { startMin: number; endMin: number } | null; twoApprovalWords: string };
  vault: { armed: boolean; lastOpenedMs: number | null; words: string };
  zones: Array<{ id: string; name: string; runs: string; keysAndAccounts: string; breachBound: string }>;
  diodeWords: string;
  shamirWords: string;
  killSwitch: { engaged: boolean; atMs: number | null };
  canaries: Array<Omit<Canary, "secret">>;
  agentAudit: Array<{ seq: number; ts: string; type: string; severity: number; payloadText: string }>;
  stats: Array<{
    metric: string;
    latest: number | null;
    ewma: number | null;
    verdict: string;
    /** The baseline median for the latest sample's hour of week (Defense Master live math). */
    median: number | null;
    /** The metric's recent samples, oldest first — the real series the charts plot. */
    series: Array<{ at: string; value: number }>;
  }>;
  /** Akụkọ's filed hack-news round, judged (Defense Master pass). */
  hackNews: HackNewsView;
  falsePositiveRate: number | null;
  blockedAddresses: Array<{ address: string; enrichment: string }>;
  silencedKeys: string[];
  approvalWords: string;
  agents: Array<{ id: string; name: string; departmentLabel: string; mark: string; runs: string; cadenceWords: string; state: AgentLiveState; stateWords: string }>;
}

const UNAVAILABLE: GridWallView = {
  authorized: true,
  available: false,
  sources: [],
  ble: { coverageWords: BLE_COVERAGE_WORDS, devices: [], allowlistCount: 0 },
  wifi: { monitorPresent: false, words: WIFI_HARDWARE_WAIT_WORDS, lastSeenMs: null },
  spaceWeather: null,
  nwsAlerts: [],
  quakes: [],
  storms: [],
  kev: null,
  net: { inventory: [], dhcpServers: [], gateway: null, lastSeenMs: null },
  incidents: [],
  alerts: [],
  alertChannel: { configured: false, words: "" },
  chain: { count: 0, lastVerify: null },
  chainHead: null,
  chainTag: null,
  drift: { baselineSet: false, surfaces: [], absent: [] },
  signing: { window: null, twoApprovalWords: TWO_APPROVAL_WORDS },
  vault: { armed: false, lastOpenedMs: null, words: VAULT_WORDS },
  zones: ZONES,
  diodeWords: DIODE_WORDS,
  shamirWords: SHAMIR_WORDS,
  killSwitch: { engaged: false, atMs: null },
  canaries: [],
  agentAudit: [],
  stats: [],
  hackNews: { file: null, okCount: 0, totalCount: 0, headlineCount: 0 },
  falsePositiveRate: null,
  blockedAddresses: [],
  silencedKeys: [],
  approvalWords: APPROVAL_HONEST_WORDS,
  agents: [],
};

async function enrich(store: GridStore, address: string): Promise<string> {
  const cached = store.snapshot().enrichment[address];
  if (cached && Date.now() - cached.atMs < 24 * 3600_000) return cached.words;
  let words = "UNAVAILABLE — no public enrichment answer";
  try {
    const res = await fetch(
      `http://ip-api.com/json/${encodeURIComponent(address)}?fields=status,country,regionName,city,isp,as`,
      { signal: AbortSignal.timeout(6_000) },
    );
    if (res.ok) {
      const j = (await res.json()) as Record<string, unknown>;
      if (j["status"] === "success") {
        words = [j["city"], j["regionName"], j["country"], j["isp"], j["as"]]
          .filter((x): x is string => typeof x === "string" && x.length > 0)
          .join(" · ");
      }
    }
  } catch {
    /* stays UNAVAILABLE */
  }
  await store.mutate((s) => {
    s.enrichment[address] = { atMs: Date.now(), words };
  });
  return words;
}

async function buildView(store: GridStore): Promise<GridWallView> {
  const s = store.snapshot();
  const nowMs = Date.now();
  const sources: GridSourceView[] = GRID_SOURCES.map((decl) => {
    const hb = s.heartbeats[decl.id];
    const v = classifyFreshness(
      { decl, lastSeenMs: hb && hb.lastSeenMs > 0 ? hb.lastSeenMs : null, lastOk: hb?.lastOk ?? true },
      nowMs,
    );
    return {
      id: decl.id,
      label: decl.label,
      kind: decl.kind,
      state: v.state,
      words: freshnessWords(v),
      lastSeenMs: hb && hb.lastSeenMs > 0 ? hb.lastSeenMs : null,
    };
  });
  // Gate log freshness rides its own store. The gate log is a
  // RECORD, not a sensor: its health is that the store stands
  // readable on the core — a quiet gate is a quiet gate, not a
  // dead one (the freshness law's own first principle: "no
  // events" must never read as "sensor dead"). Judging it by
  // the newest knock's age read DEAD on every quiet stretch
  // (the false-dead corrected 2026-12-15); the knock's age
  // rides in the words instead, where it informs without
  // condemning. Where the store does not answer, the registry
  // verdict stands as it fell.
  try {
    const { readGateLog } = await import("../gateLogStore.server");
    const log = await readGateLog();
    const gate = sources.find((x) => x.id === "gate-log");
    if (gate && log.available) {
      const newest = log.entries.reduce((a, e) => Math.max(a, Date.parse(e.ts) || 0), 0);
      gate.state = "fresh";
      if (newest > 0) {
        const ageS = Math.max(0, Math.round((nowMs - newest) / 1000));
        const ageWords =
          ageS < 90 ? `${ageS}s ago` : ageS < 5400 ? `${Math.round(ageS / 60)}m ago` : `${(ageS / 3600).toFixed(1)}h ago`;
        gate.words = `FRESH · the log is alive — last knock ${ageWords} · ${log.total} knocks on record`;
        gate.lastSeenMs = newest;
      } else {
        gate.words = "FRESH · no knocks recorded — the log itself is alive";
        gate.lastSeenMs = nowMs;
      }
    }
  } catch {
    /* gate freshness stays as the registry reads it */
  }
  const allow = new Set(s.bleAllowlist);
  const bleDevices = Object.values(s.ble)
    .map((d) => {
      const scored = scoreBleSighting(d, allow);
      return { ...d, score: scored.score, signals: scored.signals, suspect: scored.suspect, signature: scored.signature };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 40);
  const swpc = s.feeds["swpc"]?.data as { kp: number | null; alerts: Array<{ message: string; scale: string | null }> } | undefined;
  const events = await store.readEvents(600);
  const metrics = [...new Set(s.metricSamples.map((m) => m.metric))];
  const stats = metrics.map((metric) => {
    const samples = s.metricSamples.filter((m) => m.metric === metric);
    const latest = samples.length ? samples[samples.length - 1]! : null;
    const baselines = buildBaselines(samples.map((m) => ({ atMs: m.atMs, value: m.value })));
    const verdict = latest ? judgeCount(latest.value, latest.atMs, baselines) : { kind: "no-baseline" as const };
    const hourBaseline = latest ? baselines.get(hourOfWeek(latest.atMs)) : undefined;
    return {
      metric,
      latest: latest?.value ?? null,
      ewma: ewma(samples.map((m) => m.value)),
      median: hourBaseline?.median ?? null,
      series: samples.slice(-24).map((m) => ({ at: new Date(m.atMs).toISOString(), value: m.value })),
      verdict:
        verdict.kind === "anomalous"
          ? `ANOMALOUS — ${verdict.words}`
          : verdict.kind === "normal"
            ? "within baseline for this hour"
            : "NO BASELINE YET — still learning this metric",
    };
  });
  const judged = s.incidents.filter((i) => i.status === "false_positive" || i.status === "resolved");
  const blockedAddresses: Array<{ address: string; enrichment: string }> = [];
  for (const address of s.blockedAddresses.slice(0, 5)) {
    blockedAddresses.push({ address, enrichment: await enrich(store, address) });
  }
  const verdictMap = new Map(sources.map((x) => [x.id, x.state as string]));
  const agents = AUTONOMOUS_AGENTS.map((a) => {
    const live = agentLiveState(a, verdictMap);
    return {
      id: a.id, name: a.name, departmentLabel: a.departmentLabel, mark: a.mark,
      runs: a.runs, cadenceWords: a.cadenceWords, state: live.state, stateWords: live.words,
    };
  });
  const { readServerEnv } = await import("../coreBridge.server");
  const ntfy = readServerEnv("GRID_NTFY_URL");
  return {
    authorized: true,
    available: true,
    sources,
    ble: { coverageWords: BLE_COVERAGE_WORDS, devices: bleDevices, allowlistCount: s.bleAllowlist.length },
    wifi: {
      monitorPresent: s.wifi.monitorPresent,
      words: s.wifi.monitorPresent ? "Monitor source reporting." : WIFI_HARDWARE_WAIT_WORDS,
      lastSeenMs: s.wifi.lastSeenMs,
    },
    spaceWeather: swpc
      ? {
          words: SPACE_WEATHER_WORDS,
          kp: swpc.kp,
          scales: [...new Set(swpc.alerts.map((a) => a.scale).filter((x): x is string => Boolean(x)))],
          alertLines: swpc.alerts.map((a) => a.message.split("\n")[0] ?? "").filter(Boolean).slice(0, 4),
        }
      : null,
    nwsAlerts: (s.feeds["nws"]?.data as NwsAlert[] | undefined) ?? [],
    quakes: (s.feeds["usgs"]?.data as Quake[] | undefined) ?? [],
    storms: (s.feeds["nhc"]?.data as Storm[] | undefined) ?? [],
    kev: s.feeds["kev"]
      ? {
          total: (s.feeds["kev"].data as { total: number }).total,
          matches: (s.feeds["kev"].data as { matches: Array<{ device: HouseDevice; hits: KevEntry[] }> }).matches,
          devicesListed: s.houseDevices.length,
        }
      : null,
    net: { inventory: s.net.inventory.slice(-60), dhcpServers: s.net.dhcpServers, gateway: s.net.gateway, lastSeenMs: s.net.lastSeenMs },
    incidents: [...s.incidents].reverse().slice(0, 20),
    alerts: [...s.alerts]
      .reverse()
      .slice(0, 30)
      .map((a) => ({ ...a, severityLabel: severityWords(a.severity), channelSent: a.sentMs !== null })),
    alertChannel: {
      configured: Boolean(ntfy),
      words: ntfy
        ? "Out-of-band channel configured (ntfy road). Alerts drain server-side on the core, deck open or not."
        : "UNCONFIGURED — no out-of-band channel is set on the core (GRID_NTFY_URL). Alerts queue in the outbox and show here; nothing leaves the house until the owner sets the channel.",
    },
    chain: { count: events.length ? events[events.length - 1]!.seq : 0, lastVerify: s.lastChainVerify },
    chainHead: s.chainHead
      ? { date: s.chainHead.date, seq: s.chainHead.seq, hash: s.chainHead.hash, publishedMs: s.chainHead.publishedMs }
      : null,
    chainTag: await readProducerFile<{ ok: boolean; reason: string; tag: string | null; atMs: number }>(
      "chain-tag-state.json",
    ).catch(() => null),
    drift: {
      baselineSet: s.driftBaseline !== null,
      surfaces: Object.entries(s.driftLast).map(([name, cur]) => {
        const base = s.driftBaseline?.[name];
        // A baseline entry that never read the surface holds
        // no accepted state for it: the surface stands at
        // no-baseline (unjudged), never "drifted" — drift
        // claims a change FROM an accepted state, and there
        // is none. (Corrected 2026-12-15: the crontab surface
        // read DRIFTED off a baseline that had only ever
        // recorded it unreadable.)
        const state = !cur.readable
          ? ("unreadable" as const)
          : !base || !base.readable
            ? ("no-baseline" as const)
            : base.sha256 === cur.sha256
              ? ("matches" as const)
              : ("drifted" as const);
        return { name, readable: cur.readable, state };
      }),
      absent: s.net.inventory
        .filter((e) => nowMs - e.lastSeenMs > 24 * 3600_000)
        .map((e) => ({ label: e.name, lastSeenMs: e.lastSeenMs })),
    },
    signing: { window: s.signingWindow, twoApprovalWords: TWO_APPROVAL_WORDS },
    vault: { armed: s.vaultState.armed, lastOpenedMs: s.vaultState.lastOpenedMs, words: VAULT_WORDS },
    zones: ZONES,
    diodeWords: DIODE_WORDS,
    shamirWords: SHAMIR_WORDS,
    killSwitch: s.killSwitch,
    canaries: s.canaries.map(canaryView),
    agentAudit: events
      .filter((e) => e.sourceId === "agent")
      .slice(-25)
      .reverse()
      .map((e) => ({ seq: e.seq, ts: e.ts, type: e.type, severity: e.severity, payloadText: JSON.stringify(e.payload).slice(0, 300) })),
    stats,
    hackNews: hackNewsView(
      parseHackNewsFile(await readProducerFile<unknown>("hack-news.json").catch(() => null)),
    ),
    falsePositiveRate: falsePositiveRate(judged.map((i) => ({ falsePositive: i.status === "false_positive" }))),
    blockedAddresses,
    silencedKeys: Object.keys(s.silencedUntil).filter((k) => (s.silencedUntil[k] ?? 0) > nowMs),
    approvalWords: APPROVAL_HONEST_WORDS,
    agents,
  };
}


/** Relay fallback: on a surface with no local grid store (the Worker), the
 * operation rides the core bridge to the home core, double-locked there. */
async function relayOrNull<T>(accessToken: string, fn: string, payload: Record<string, unknown>): Promise<T | null> {
  try {
    const { relayGrid } = await import("../coreBridge.server");
    const out = await relayGrid(accessToken, fn, payload);
    return (out as T) ?? null;
  } catch {
    return null;
  }
}

export const getGridWall = createServerFn({ method: "POST" })
  .validator((input: unknown): TokenInput => {
    if (!isTokenInput(input)) throw new Error("Invalid grid request.");
    return input;
  })
  .handler(async ({ data }): Promise<GridWallView> => {
    if (!(await authorized(data.accessToken))) return { ...UNAVAILABLE, authorized: false };
    const store = await getGridStore();
    if (!store) {
      const relayed = await relayOrNull<GridWallView>(data.accessToken, "view", {});
      if (relayed && relayed.authorized && relayed.available) return relayed;
      return UNAVAILABLE;
    }
    return buildView(store);
  });

type AckInput = TokenInput & { id: number };
export const ackGridAlert = createServerFn({ method: "POST" })
  .validator((input: unknown): AckInput => {
    if (!isTokenInput(input) || typeof (input as AckInput).id !== "number") throw new Error("Invalid.");
    return input as AckInput;
  })
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    if (!(await authorized(data.accessToken))) return { ok: false };
    const store = await getGridStore();
    if (!store) return (await relayOrNull<{ ok: boolean }>(data.accessToken, "ackAlert", { id: data.id })) ?? { ok: false };
    await store.mutate((s) => {
      const row = s.alerts.find((a) => a.id === data.id);
      if (row) row.ackedMs = Date.now();
    });
    return { ok: true };
  });

type IncidentInput = TokenInput & { id: string; notes?: string; falsePositive?: boolean };
export const updateGridIncident = createServerFn({ method: "POST" })
  .validator((input: unknown): IncidentInput => {
    if (!isTokenInput(input) || typeof (input as IncidentInput).id !== "string") throw new Error("Invalid.");
    return input as IncidentInput;
  })
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    if (!(await authorized(data.accessToken))) return { ok: false };
    const store = await getGridStore();
    if (!store) {
      return (
        (await relayOrNull<{ ok: boolean }>(data.accessToken, "updateIncident", {
          id: data.id,
          notes: data.notes,
          falsePositive: data.falsePositive,
        })) ?? { ok: false }
      );
    }
    await store.mutate((s) => {
      const inc = s.incidents.find((i) => i.id === data.id);
      if (!inc) return;
      if (typeof data.notes === "string") inc.notes = data.notes.slice(0, 2000);
      if (data.falsePositive !== undefined) {
        inc.status = data.falsePositive ? "false_positive" : "resolved";
      } else if (typeof data.notes !== "string") {
        inc.status = "ack";
      }
    });
    return { ok: true };
  });

export const exportGridEvidence = createServerFn({ method: "POST" })
  .validator((input: unknown): IncidentInput => {
    if (!isTokenInput(input) || typeof (input as IncidentInput).id !== "string") throw new Error("Invalid.");
    return input as IncidentInput;
  })
  .handler(async ({ data }): Promise<{ ok: boolean; text: string }> => {
    if (!(await authorized(data.accessToken))) return { ok: false, text: "" };
    const store = await getGridStore();
    if (!store) {
      return (
        (await relayOrNull<{ ok: boolean; text: string }>(data.accessToken, "exportEvidence", { id: data.id })) ?? {
          ok: false,
          text: "",
        }
      );
    }
    const inc = store.snapshot().incidents.find((i) => i.id === data.id);
    if (!inc) return { ok: false, text: "" };
    const events = await store.readEvents(5000);
    return { ok: true, text: evidenceExport(inc, events) };
  });

type IssueInput = TokenInput & { action: string };
export const issueGridApproval = createServerFn({ method: "POST" })
  .validator((input: unknown): IssueInput => {
    if (!isTokenInput(input) || typeof (input as IssueInput).action !== "string") throw new Error("Invalid.");
    return input as IssueInput;
  })
  .handler(async ({ data }): Promise<{ ok: boolean; token: ApprovalToken | null }> => {
    if (!(await authorized(data.accessToken))) return { ok: false, token: null };
    const store = await getGridStore();
    if (!store) {
      return (
        (await relayOrNull<{ ok: boolean; token: ApprovalToken | null }>(data.accessToken, "issueApproval", {
          action: data.action,
        })) ?? { ok: false, token: null }
      );
    }
    const secret = await store.approvalSecret();
    const token = issueApproval(secret, data.action, Date.now(), store.newNonce(), hmacHex);
    return { ok: true, token };
  });

type ActionInput = TokenInput & { action: string; target: string; token: ApprovalToken; token2?: ApprovalToken };
export const runGridAction = createServerFn({ method: "POST" })
  .validator((input: unknown): ActionInput => {
    const a = input as ActionInput;
    if (!isTokenInput(input) || typeof a.action !== "string" || typeof a.target !== "string" || !a.token) {
      throw new Error("Invalid.");
    }
    return a;
  })
  .handler(async ({ data }): Promise<{ ok: boolean; reason: string }> => {
    if (!(await authorized(data.accessToken))) return { ok: false, reason: "not authorized" };
    const store = await getGridStore();
    if (!store) {
      return (
        (await relayOrNull<{ ok: boolean; reason: string }>(data.accessToken, "runAction", {
          action: data.action,
          target: data.target,
          token: data.token,
          token2: data.token2,
        })) ?? { ok: false, reason: "grid store unavailable on this surface and the bridge did not answer" }
      );
    }
    const secret = await store.approvalSecret();
    const sensitive = isSensitiveAction(data.action);
    if (sensitive) {
      if (!withinSigningWindow(store.snapshot().signingWindow, Date.now())) {
        return { ok: false, reason: "outside the owner's signing window — sensitive actions wait for the window" };
      }
      if (!data.token2) {
        return { ok: false, reason: "sensitive action — a second approval (countersign) is required" };
      }
    }
    const verdict = await store.mutate((s) =>
      sensitive
        ? consumeTwoApprovals(secret, data.token, data.token2!, data.action, Date.now(), new Set(s.spentNonces), hmacHex)
        : consumeApproval(secret, data.token, data.action, Date.now(), new Set(s.spentNonces), hmacHex),
    );
    if (!verdict.ok) return { ok: false, reason: verdict.reason };
    // Persist the spent nonces (the consume step mutated its working set copy — re-add).
    await store.mutate((s) => {
      for (const t of [data.token, ...(data.token2 ? [data.token2] : [])]) {
        if (!s.spentNonces.includes(t.nonce)) s.spentNonces.push(t.nonce);
      }
      if (s.spentNonces.length > 500) s.spentNonces = s.spentNonces.slice(-500);
    });
    const nowMs = Date.now();
    let detail = "";
    if (data.action === "silence-alert") {
      await store.mutate((s) => {
        s.silencedUntil[data.target] = nowMs + 3600_000;
      });
      detail = `alert key ${data.target} silenced for one hour`;
    } else if (data.action === "allowlist-device") {
      await store.mutate((s) => {
        if (!s.bleAllowlist.includes(data.target)) s.bleAllowlist.push(data.target);
      });
      detail = `device ${data.target} added to the household allowlist`;
    } else if (data.action === "block-address") {
      await store.mutate((s) => {
        if (!s.blockedAddresses.includes(data.target)) s.blockedAddresses.push(data.target);
      });
      await store.appendEvent({
        ts: new Date(nowMs).toISOString(),
        sourceId: "grid-core",
        type: "ids.block",
        severity: 1,
        score: null,
        entity: sha256Hex(data.target).slice(0, 16),
        payload: { agent: "Isi Nche", address: data.target, by: "owner approval" },
      });
      detail = `address ${data.target} recorded as blocked by owner decision (enforcement at the house firewall is the owner's road)`;
    } else if (data.action === "run-command") {
      if (data.target === "verify-chain") {
        const v = await store.verify();
        const note = v.acceptedForks.length
          ? (ACCEPTED_CHAIN_FORKS.find((f) => f.id === v.acceptedForks[0])?.note ?? null)
          : null;
        await store.mutate((s) => {
          s.lastChainVerify = { atMs: nowMs, ok: v.ok, breakSeq: v.breakSeq, note };
        });
        detail = v.ok
          ? `chain verified whole over ${v.count} entries${note ? ` — ${note}` : ""}`
          : `CHAIN BREAK at seq ${v.breakSeq}`;
      } else if (data.target === "refresh-feeds") {
        const { requestGridFeedRefresh } = await import("./gridRuntime.server");
        requestGridFeedRefresh();
        detail = "feed refresh requested — the watch polls on its next tick";
      } else {
        return { ok: false, reason: "command not on the approved list" };
      }
    } else if (data.action === "agent-kill-reset") {
      await store.mutate((s) => {
        s.killSwitch = { engaged: false, atMs: nowMs };
      });
      detail = "kill switch reset — external brains restored";
    } else if (data.action === "accept-config-baseline") {
      const accepted = await store.mutate((s) => {
        if (Object.keys(s.driftLast).length === 0) return false;
        s.driftBaseline = { ...s.driftLast };
        return true;
      });
      if (!accepted) return { ok: false, reason: "no drift report stands on this core to accept" };
      detail = "config baseline accepted — the current configuration is the new accepted state (Iwu)";
    } else if (data.action === "set-signing-window") {
      const m = /^(\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})$/.exec(data.target.trim());
      if (!m) return { ok: false, reason: "window must be HH:MM-HH:MM (house time)" };
      const startMin = Number(m[1]) * 60 + Number(m[2]);
      const endMin = Number(m[3]) * 60 + Number(m[4]);
      if (startMin > 1439 || endMin > 1439 || startMin === endMin) {
        return { ok: false, reason: "window hours are out of range" };
      }
      await store.mutate((s) => {
        s.signingWindow = { startMin, endMin };
      });
      detail = `signing window set to ${data.target.trim()} (house time) — sensitive actions run only inside it, still with two approvals`;
    } else if (data.action === "clear-signing-window") {
      await store.mutate((s) => {
        s.signingWindow = null;
      });
      detail = "signing window cleared — sensitive actions stand on the two approvals alone, at all hours";
    } else {
      return { ok: false, reason: "unknown action" };
    }
    await store.appendEvent({
      ts: new Date(nowMs).toISOString(),
      sourceId: "agent",
      type: "agent.action",
      severity: 1,
      score: null,
      entity: null,
      payload: { agent: "K30", action: data.action, target: data.target, detail },
    });
    return { ok: true, reason: detail };
  });

type KillInput = TokenInput & { engaged: boolean };
export const setGridKillSwitch = createServerFn({ method: "POST" })
  .validator((input: unknown): KillInput => {
    if (!isTokenInput(input) || typeof (input as KillInput).engaged !== "boolean") throw new Error("Invalid.");
    return input as KillInput;
  })
  .handler(async ({ data }): Promise<{ ok: boolean; reason: string }> => {
    if (!(await authorized(data.accessToken))) return { ok: false, reason: "not authorized" };
    const store = await getGridStore();
    if (!store) {
      return (
        (await relayOrNull<{ ok: boolean; reason: string }>(data.accessToken, "setKillSwitch", {
          engaged: data.engaged,
        })) ?? { ok: false, reason: "grid store unavailable on this surface and the bridge did not answer" }
      );
    }
    if (!data.engaged) {
      return { ok: false, reason: "resetting the kill switch is a gated action — use the approval road" };
    }
    await store.mutate((s) => {
      s.killSwitch = { engaged: true, atMs: Date.now() };
    });
    await store.appendEvent({
      ts: new Date().toISOString(),
      sourceId: "agent",
      type: "agent.kill_switch",
      severity: 3,
      score: null,
      entity: null,
      payload: { agent: "K30", engaged: true, by: "owner" },
    });
    return { ok: true, reason: "kill switch engaged — external brain/provider access revoked" };
  });

export interface VaultOpenResult {
  state: "unarmed" | "denied" | "opened";
  contents: Array<{ name: string; state: string }>;
}

type VaultInput = TokenInput & { passphrase: string };

/** Open the grid vault with a presented word (Phase 3, item 4).
 * The verifiers stand in a core-only file written by the owner's
 * own hand (vault-set). A duress opening returns the decoy
 * contents and raises the QUIET alert — the chained event and the
 * out-of-band outbox learn of it; this surface shows only the
 * decoy. The answer never names the road taken. */
export const openGridVault = createServerFn({ method: "POST" })
  .validator((input: unknown): VaultInput => {
    if (!isTokenInput(input) || typeof (input as VaultInput).passphrase !== "string") {
      throw new Error("Invalid vault request.");
    }
    return input as VaultInput;
  })
  .handler(async ({ data }): Promise<VaultOpenResult> => {
    if (!(await authorized(data.accessToken))) return { state: "denied", contents: [] };
    const store = await getGridStore();
    if (!store) {
      return (
        (await relayOrNull<VaultOpenResult>(data.accessToken, "openVault", {
          passphrase: data.passphrase,
        })) ?? { state: "unarmed", contents: [] }
      );
    }
    const { readFile } = await import("node:fs/promises");
    const { homedir } = await import("node:os");
    const { join } = await import("node:path");
    const { scryptSync } = await import("node:crypto");
    const dir = process.env["AUGIE_GRID_DIR"] ?? join(homedir(), ".local", "share", "augie", "grid");
    const raw = await readFile(join(dir, "vault-verifiers.json"), "utf8").catch(() => null);
    if (!raw) return { state: "unarmed", contents: [] };
    let verifiers: VaultVerifiers;
    try {
      verifiers = JSON.parse(raw) as VaultVerifiers;
    } catch {
      return { state: "unarmed", contents: [] };
    }
    const opening = openVault(verifiers, data.passphrase, (pw, salt) =>
      scryptSync(pw, salt, 32).toString("hex"),
    );
    if (opening === "denied") return { state: "denied", contents: [] };
    const nowMs = Date.now();
    await store.mutate((s) => {
      s.vaultState = { armed: true, lastOpenedMs: nowMs, lastWasDuress: opening === "duress" };
      if (opening === "duress") {
        s.alertSeq += 1;
        s.alerts.push(makeAlert(s.alertSeq, 4, `vault:open:${nowMs}`, "The grid vault was opened.", nowMs));
        if (s.alerts.length > 500) s.alerts = s.alerts.slice(-500);
      }
    });
    await store.appendEvent({
      ts: new Date(nowMs).toISOString(),
      sourceId: "grid-core",
      type: opening === "duress" ? "vault.duress_open" : "vault.open",
      severity: opening === "duress" ? 4 : 0,
      score: null,
      entity: null,
      payload: { agent: "Ofo" },
    });
    if (opening === "duress") return { state: "opened", contents: DECOY_VAULT_CONTENTS };
    return {
      state: "opened",
      contents: [
        { name: "Vault verifiers", state: "armed — the owner's word was accepted" },
        { name: "Recovery shares", state: "the system holds none — shares live only where the owner placed them" },
        { name: "Chain head", state: "published daily; see the chain panel" },
      ],
    };
  });
