/**
 * GRID WATCH RUNTIME — node-only, server-side (Grid Phase 2). The
 * 24/7 half of the grid: it runs with the core server process
 * (boot plugin: server/plugins/grid-watch-boot.ts), whether or not
 * any deck page is open. On the Parrot that means augie.service's
 * own lifetime; the radio/network producers are separate systemd
 * user services that drop state files into the grid dir, and this
 * runtime folds them in.
 *
 * Every tick: producer folds (BLE scoring, new devices, rogue
 * DHCP), the freshness watchdog (transitions raise out-of-band
 * alerts — a source going DEAD pages, "no events" never reads as
 * health), feed polls on their own cadences, correlation, the
 * alert drain, metric samples for the statistics layer, and the
 * dead-man's ping when one is configured.
 *
 * Nothing here sends anything except the configured alert channel
 * (GRID_NTFY_URL) and the dead-man ping (GRID_DEADMAN_URL); both
 * are read from server env and the panel states plainly when they
 * are not configured.
 */
import { GRID_SOURCES, classifyFreshness, diffFreshness, type FreshnessState } from "./freshness";
import { scoreBleSighting, type BleSighting } from "./ble";
import { wifiRules, type WifiWindow } from "./wifi";
import { foldNeighbours, parseNeigh, rogueDhcpServers, matchKev, parseKev, type InventoryEntry, type KevEntry } from "./network";
import { FEED_URLS, parseNewsTitles, parseNhc, parseNwsAlerts, parseSwpcAlerts, parseSwpcKp, parseUsgs } from "./feeds";
import { correlateEvents } from "./correlate";
import { alertAllowed, dueEscalations, makeAlert, type AlertRow } from "./alerts";
import { getGridStore, readProducerFile, entityHash, gridDir, hmacHex, type GridStore } from "./gridStore.server";
import { agentNameForEvent } from "./agents";
import {
  HONEY_BOX_SPECS,
  HONEY_REPO_ENV_PATH,
  HONEY_REPO_ENV_SECRET,
  deriveHoneyValue,
  fakeConfigContents,
  fakeDocumentContents,
  fakeEnvContents,
  judgeHoneyFiles,
  type HoneyFileBaseline,
} from "./honey";
import { makeCanary } from "./canary";
import { chainDayKey, makeChainHead, type ChainHeadRecord } from "./chainHead";
import { ACCEPTED_CHAIN_FORKS } from "./eventChain";
import { judgeAbsence, judgeDrift, type AbsenceSubject, type DriftMap } from "./drift";
import { judgeRedTeamRun } from "./redteam";

/** Every chained event the watch writes carries the NAME of the registered agent that acted. */
function emit(store: GridStore, draft: Parameters<GridStore["appendEvent"]>[0]): Promise<import("./eventChain").GridEvent> {
  return store.appendEvent({
    ...draft,
    payload: { agent: agentNameForEvent(draft.type, draft.sourceId), ...draft.payload },
  });
}
import { readServerEnv } from "../coreBridge.server";

const TICK_MS = 30_000;
const SUSPECT_EVENT_GAP_MS = 30 * 60_000;
const FEED_DUE_MS: Record<string, number> = {
  swpc: 5 * 60_000,
  nws: 10 * 60_000,
  usgs: 10 * 60_000,
  nhc: 30 * 60_000,
  news: 15 * 60_000,
  kev: 24 * 3600_000,
};

interface BleProducerState {
  atMs: number;
  devices: BleSighting[];
}
interface NetProducerState {
  atMs: number;
  neighText: string;
  dhcpServers: string[];
  gateway: string | null;
}
interface WifiProducerState {
  atMs: number;
  monitorPresent: boolean;
  window: {
    deauth: number; disassoc: number; beacons: number;
    bssidBySsid: Record<string, string[]>; ownSsids: string[]; ownBssids: string[];
  } | null;
}
interface HoneyProducerState {
  atMs: number;
  files: HoneyFileBaseline;
}
interface DriftProducerState {
  atMs: number;
  surfaces: DriftMap;
}

let started = false;
let lastVerdicts = new Map<string, FreshnessState>();
let lastSuspectEvent = new Map<string, number>();
let lastFeedPoll = new Map<string, number>();
let lastChainVerifyMs = 0;
let kevCache: KevEntry[] = [];

async function heartbeat(store: GridStore, id: string, ok: boolean, atMs: number): Promise<void> {
  await store.mutate((s) => {
    const prev = s.heartbeats[id];
    // A failed check never advances the clock (Claude's pollFeed law):
    // lastSeenMs moves only on success; lastOk carries the failure.
    s.heartbeats[id] = ok
      ? { lastSeenMs: atMs, lastOk: true }
      : { lastSeenMs: prev?.lastSeenMs ?? 0, lastOk: false };
  });
}

async function raiseAlert(store: GridStore, severity: number, key: string, body: string, nowMs: number): Promise<void> {
  await store.mutate((s) => {
    if ((s.silencedUntil[key] ?? 0) > nowMs) return;
    if (!alertAllowed(s.alerts, key, nowMs)) return;
    s.alertSeq += 1;
    s.alerts.push(makeAlert(s.alertSeq, severity, key, body, nowMs));
    if (s.alerts.length > 500) s.alerts = s.alerts.slice(-500);
  });
}

async function foldProducers(store: GridStore, nowMs: number): Promise<void> {
  const ble = await readProducerFile<BleProducerState>("ble-state.json");
  if (ble && nowMs - ble.atMs < 10 * 60_000) {
    await heartbeat(store, "ble-1", true, ble.atMs);
    const allow = new Set(store.snapshot().bleAllowlist);
    for (const d of ble.devices) {
      await store.mutate((s) => {
        s.ble[d.addrHash] = d;
      });
      const scored = scoreBleSighting(d, allow);
      if (scored.suspect && nowMs - (lastSuspectEvent.get(d.addrHash) ?? 0) > SUSPECT_EVENT_GAP_MS) {
        lastSuspectEvent.set(d.addrHash, nowMs);
        await emit(store, {
          ts: new Date(nowMs).toISOString(),
          sourceId: "ble-1",
          type: "ble.suspect",
          severity: 2,
          score: scored.score,
          entity: d.addrHash,
          payload: { signals: scored.signals, signature: scored.signature, name: d.name },
        });
      }
    }
  }
  const net = await readProducerFile<NetProducerState>("net-state.json");
  if (net && nowMs - net.atMs < 10 * 60_000) {
    await heartbeat(store, "net-1", true, net.atMs);
    const entries = parseNeigh(net.neighText);
    const fresh = await store.mutate((s) => {
      const inv = new Map<string, InventoryEntry>(s.net.inventory.map((e) => [e.mac, e]));
      const f = foldNeighbours(inv, entries, net.atMs);
      s.net.inventory = [...inv.values()].slice(-400);
      s.net.lastSeenMs = net.atMs;
      s.net.dhcpServers = net.dhcpServers;
      s.net.gateway = net.gateway;
      return f;
    });
    for (const d of fresh) {
      await emit(store, {
        ts: new Date(net.atMs).toISOString(),
        sourceId: "net-1",
        type: "net.new_device",
        severity: 1,
        score: null,
        entity: entityHash(d.mac),
        payload: { ip: d.ip },
      });
    }
    const rogue = rogueDhcpServers(net.dhcpServers, net.gateway);
    if (rogue.length) {
      await emit(store, {
        ts: new Date(net.atMs).toISOString(),
        sourceId: "net-1",
        type: "net.rogue_dhcp",
        severity: 3,
        score: null,
        entity: null,
        payload: { servers: rogue },
      });
    }
  }
  const honey = await readProducerFile<HoneyProducerState>("honey-state.json");
  if (honey && nowMs - honey.atMs < 10 * 60_000) {
    await heartbeat(store, "honey-1", true, honey.atMs);
    const judged = await store.mutate((s) => {
      const out = judgeHoneyFiles(s.honeyFiles, honey.files);
      s.honeyFiles = out.baseline;
      return out.touches;
    });
    for (const t of judged) {
      await emit(store, {
        ts: new Date(nowMs).toISOString(),
        sourceId: "honey-1",
        type: "honey.file_touch",
        severity: 4,
        score: null,
        entity: null,
        payload: { plant: t.name, change: t.change },
      });
      await raiseAlert(
        store,
        4,
        `honey:${t.name}`,
        `HONEY TOUCHED: planted file ${t.name} was ${t.change} — hostile by definition`,
        nowMs,
      );
    }
  }
  const drift = await readProducerFile<DriftProducerState>("drift-state.json");
  if (drift && nowMs - drift.atMs < 2 * 3600_000) {
    await heartbeat(store, "drift-1", true, drift.atMs);
    const judged = await store.mutate((s) => {
      const out = judgeDrift(s.driftBaseline, s.driftLast, drift.surfaces);
      s.driftBaseline = out.baseline;
      s.driftLast = drift.surfaces;
      return out.changes;
    });
    const sev: Record<string, number> = { changed: 3, unreadable: 2, restored: 1, resolved: 0, "new-surface": 2 };
    for (const c of judged) {
      await emit(store, {
        ts: new Date(nowMs).toISOString(),
        sourceId: "drift-1",
        type: "drift.change",
        severity: sev[c.kind] ?? 2,
        score: null,
        entity: null,
        payload: { surface: c.name, change: c.kind },
      });
      if (c.kind === "changed" || c.kind === "unreadable") {
        await raiseAlert(
          store,
          sev[c.kind] ?? 2,
          `drift:${c.name}`,
          `CONFIG DRIFT: ${c.name} ${c.kind === "changed" ? "no longer matches the accepted baseline" : "became unreadable"} — if the owner did not make this change, it is an incident`,
          nowMs,
        );
      }
    }
  }
  const redteam = await readProducerFile<{ atMs: number; results: Array<{ drill: string; ok: boolean; detail: string }> }>(
    "redteam-state.json",
  );
  if (redteam && redteam.atMs > 0) {
    await heartbeat(store, "redteam-1", true, redteam.atMs);
    const fresh = await store.mutate((s) => {
      if (redteam.atMs <= s.redteamLastRunMs) return false;
      s.redteamLastRunMs = redteam.atMs;
      return true;
    });
    if (fresh) {
      const judged = judgeRedTeamRun(redteam);
      await emit(store, {
        ts: new Date(redteam.atMs).toISOString(),
        sourceId: "redteam-1",
        type: "redteam.run",
        severity: judged.ok ? 0 : 3,
        score: null,
        entity: null,
        payload: {
          passed: redteam.results.filter((r) => r.ok).length,
          total: redteam.results.length,
          failures: judged.failures.map((f) => `${f.drill}: ${f.detail}`),
        },
      });
      if (!judged.ok) {
        await raiseAlert(
          store,
          3,
          "redteam:run",
          `RED-TEAM LOOP: ${judged.failures.length} probe(s) failed — ${judged.failures.map((f) => f.drill).join(", ")}. The house's own tests are failing; treat as an incident until Nnwale runs clean.`,
          nowMs,
        );
      }
    }
  }
  // Akụkọ's hack-news round (Defense Master pass, 2026-12-15):
  // the fold is a heartbeat only — the wall reads the filed
  // round itself at view time (grid.server.ts), so the news
  // panel and the freshness board judge the same file. A
  // round whose ranAt does not parse never advances the clock.
  const hackNews = await readProducerFile<{ ranAt?: string }>("hack-news.json");
  if (hackNews && typeof hackNews.ranAt === "string") {
    const ranMs = Date.parse(hackNews.ranAt);
    if (Number.isFinite(ranMs) && ranMs > 0) {
      await heartbeat(store, "hack-news", true, ranMs);
    }
  }
  const wifi = await readProducerFile<WifiProducerState>("wifi-state.json");
  if (wifi && nowMs - wifi.atMs < 10 * 60_000) {
    await store.mutate((s) => {
      s.wifi.monitorPresent = wifi.monitorPresent;
      s.wifi.lastSeenMs = wifi.atMs;
      s.wifi.window = wifi.window;
    });
    if (wifi.monitorPresent && wifi.window) {
      await heartbeat(store, "wifi-mon", true, wifi.atMs);
      const win: WifiWindow = {
        deauth: wifi.window.deauth,
        disassoc: wifi.window.disassoc,
        beacons: wifi.window.beacons,
        bssidBySsid: new Map(Object.entries(wifi.window.bssidBySsid).map(([k, v]) => [k, new Set(v)])),
        ownSsids: wifi.window.ownSsids,
        ownBssids: new Set(wifi.window.ownBssids),
      };
      for (const f of wifiRules(win)) {
        await emit(store, {
          ts: new Date(wifi.atMs).toISOString(),
          sourceId: "wifi-mon",
          type: f.type,
          severity: f.severity,
          score: null,
          entity: null,
          payload: f.payload,
        });
      }
    }
  }
}

async function pollFeed(store: GridStore, id: string, nowMs: number): Promise<void> {
  const get = async (url: string): Promise<unknown> => {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(12_000),
      headers: { "User-Agent": "IEM-GridWatch/1.0 (owner security deck)" },
    });
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  };
  try {
    if (id === "swpc") {
      const [kpJson, alertsJson] = await Promise.all([get(FEED_URLS.swpcKp), get(FEED_URLS.swpcAlerts)]);
      const data = { kp: parseSwpcKp(kpJson), alerts: parseSwpcAlerts(alertsJson) };
      await store.mutate((s) => {
        s.feeds["swpc"] = { fetchedMs: nowMs, ok: true, data };
      });
    } else if (id === "nws") {
      const data = parseNwsAlerts(await get(FEED_URLS.nwsCounty));
      await store.mutate((s) => {
        s.feeds["nws"] = { fetchedMs: nowMs, ok: true, data };
      });
    } else if (id === "usgs") {
      const data = parseUsgs(await get(FEED_URLS.usgsDay));
      await store.mutate((s) => {
        s.feeds["usgs"] = { fetchedMs: nowMs, ok: true, data };
      });
    } else if (id === "nhc") {
      const data = parseNhc(await get(FEED_URLS.nhc));
      await store.mutate((s) => {
        s.feeds["nhc"] = { fetchedMs: nowMs, ok: true, data };
      });
    } else if (id === "news") {
      // World News rides the house's standing keyless road —
      // the same BBC-via-rss2json feed liveFeeds.fetchNews
      // reads for the deck. An empty answer is a failed poll
      // (liveFeeds' own law): the clock does not advance.
      const data = { titles: parseNewsTitles(await get(FEED_URLS.news)) };
      if (data.titles.length === 0) throw new Error("no items");
      await store.mutate((s) => {
        s.feeds["news"] = { fetchedMs: nowMs, ok: true, data };
      });
    } else if (id === "kev") {
      kevCache = parseKev(await get(FEED_URLS.kev));
      const matches = await store.mutate((s) => matchKev(s.houseDevices, kevCache));
      await store.mutate((s) => {
        s.feeds["kev"] = { fetchedMs: nowMs, ok: true, data: { total: kevCache.length, matches } };
      });
    }
    const sourceId = id;
    await store.mutate((s) => {
      s.heartbeats[sourceId] = { lastSeenMs: nowMs, lastOk: true };
    });
  } catch {
    await store.mutate((s) => {
      const prev = s.heartbeats[id];
      if (prev) s.heartbeats[id] = { lastSeenMs: prev.lastSeenMs, lastOk: false };
      const f = s.feeds[id];
      if (f) s.feeds[id] = { ...f, ok: false };
    });
  }
}

async function drainAlerts(store: GridStore, nowMs: number): Promise<void> {
  const ntfyUrl = readServerEnv("GRID_NTFY_URL");
  const rows = store.snapshot().alerts.filter((a) => a.sentMs === null);
  for (const row of rows) {
    if (!ntfyUrl) break; // channel unconfigured: rows wait, the panel says so
    try {
      const res = await fetch(ntfyUrl, {
        method: "POST",
        body: row.body,
        headers: { Title: `GRID sev${row.severity}`, Priority: String(Math.min(5, row.severity + 1)) },
        signal: AbortSignal.timeout(8_000),
      });
      if (res.ok) {
        await store.mutate((s) => {
          const r = s.alerts.find((a) => a.id === row.id);
          if (r) r.sentMs = Date.now();
        });
      }
    } catch {
      /* outbox retries next tick */
    }
  }
  for (const row of dueEscalations(store.snapshot().alerts, nowMs)) {
    await raiseAlert(store, Math.min(4, row.severity + 1), `esc:${row.id}`, `ESCALATED (unacknowledged): ${row.body}`, nowMs);
    await store.mutate((s) => {
      const r = s.alerts.find((a) => a.id === row.id);
      if (r) r.ackedMs = r.ackedMs ?? -1; // mark handled-by-escalation; ack stays owner's in the UI sense (ackedMs<0 = escalated)
    });
  }
}

/** Drain the outside watcher's alert lines (grid-watchdog.sh) into the outbox. */
async function drainPendingAlerts(store: GridStore, nowMs: number): Promise<void> {
  try {
    const fs = await import("node:fs/promises");
    const { join } = await import("node:path");
    const { gridDir } = await import("./gridStore.server");
    const path = join(gridDir(), "alerts-pending.jsonl");
    const text = await fs.readFile(path, "utf8").catch(() => "");
    if (!text.trim()) return;
    await fs.writeFile(path, "", "utf8");
    for (const line of text.split("\n")) {
      if (!line.trim()) continue;
      try {
        const row = JSON.parse(line) as { severity?: number; key?: string; body?: string };
        if (typeof row.body === "string") {
          await raiseAlert(store, row.severity ?? 4, row.key ?? "watchdog", row.body, nowMs);
        }
      } catch {
        /* a torn line is skipped, the gate-log law */
      }
    }
  } catch {
    /* no pending file, nothing to drain */
  }
}

async function tick(store: GridStore): Promise<void> {
  const nowMs = Date.now();
  await drainPendingAlerts(store, nowMs);
  await store.mutate((s) => {
    s.heartbeats["grid-core"] = { lastSeenMs: nowMs, lastOk: true };
  });
  await foldProducers(store, nowMs);
  // Sector Watch's heartbeat (the fold the grid wiring never
  // landed until 2026-12-15): the watch runtime stands in this
  // same process, and its last dispatched cycle is the sign of
  // life — the fold is a heartbeat only, the same shape as
  // Akụkọ's below. When no cycle has been dispatched this run
  // (the watch stalled, or every camera paused by his hand),
  // no heartbeat is written and the board decays to DEAD on
  // the cadence law — the truth, never a carried pulse.
  try {
    const sector = await import("../sectorWatchRuntime.server");
    const cycleAt = sector.sectorWatchLastCycleAtMs();
    if (cycleAt > 0) await heartbeat(store, "sector-watch", true, cycleAt);
  } catch {
    /* Sector Watch is not on this surface — no heartbeat stands */
  }
  // Phase 3, item 3 — absence: silence from an established subject
  // is an incident (Iwu's second beat). Devices from the network
  // inventory; cameras from Sector Watch's own record (a watched
  // camera's sign of life is its newest event). Jobs that don't
  // run are carried by the freshness watchdog's DEAD verdicts.
  {
    const subjects: AbsenceSubject[] = [];
    for (const e of store.snapshot().net.inventory) {
      subjects.push({
        key: `device:${entityHash(e.mac)}`,
        label: e.name,
        lastSeenMs: e.lastSeenMs,
        knownSinceMs: e.firstSeenMs,
      });
    }
    try {
      const fs = await import("node:fs/promises");
      const { join } = await import("node:path");
      const raw = JSON.parse(
        await fs.readFile(join(gridDir(), "..", "sector-watch.json"), "utf8"),
      ) as { events?: Array<{ at?: number; cameraId?: string; cameraName?: string }> };
      const perCam = new Map<string, { first: number; last: number; name: string }>();
      for (const ev of raw.events ?? []) {
        if (typeof ev.at !== "number" || typeof ev.cameraId !== "string") continue;
        const cur = perCam.get(ev.cameraId) ?? { first: ev.at, last: ev.at, name: ev.cameraName ?? ev.cameraId };
        cur.first = Math.min(cur.first, ev.at);
        cur.last = Math.max(cur.last, ev.at);
        perCam.set(ev.cameraId, cur);
      }
      for (const [id, v] of perCam) {
        subjects.push({ key: `camera:${id}`, label: `camera ${v.name}`, lastSeenMs: v.last, knownSinceMs: v.first });
      }
    } catch {
      /* no sector record on this core — cameras are not judged */
    }
    const judged = await store.mutate((s) => {
      const out = judgeAbsence(subjects, s.absenceFired, nowMs, {
        silentMs: 24 * 3600_000,
        establishedMs: 24 * 3600_000,
      });
      s.absenceFired = out.fired;
      return out.absent;
    });
    for (const a of judged) {
      await emit(store, {
        ts: new Date(nowMs).toISOString(),
        sourceId: "drift-1",
        type: "absence.silent",
        severity: 2,
        score: null,
        entity: null,
        payload: { subject: a.key, label: a.label, lastSeenMs: a.lastSeenMs },
      });
      await raiseAlert(
        store,
        2,
        `absence:${a.key}`,
        `ABSENT: ${a.label} has been silent for over a day — silence from an established subject is treated as an incident`,
        nowMs,
      );
    }
  }
  for (const [id, due] of Object.entries(FEED_DUE_MS)) {
    if (nowMs - (lastFeedPoll.get(id) ?? 0) >= due) {
      lastFeedPoll.set(id, nowMs);
      await pollFeed(store, id, nowMs);
    }
  }
  // Freshness watchdog: transitions only.
  const snap = store.snapshot();
  const verdicts = GRID_SOURCES.map((decl) => {
    const hb = snap.heartbeats[decl.id];
    return classifyFreshness(
      { decl, lastSeenMs: hb && hb.lastSeenMs > 0 ? hb.lastSeenMs : null, lastOk: hb?.lastOk ?? true },
      nowMs,
    );
  });
  for (const t of diffFreshness(lastVerdicts, verdicts)) {
    const decl = GRID_SOURCES.find((d) => d.id === t.id);
    if (t.to === "dead" && t.from !== null) {
      await raiseAlert(store, decl?.critical ? 4 : 3, `dead:${t.id}`, `${decl?.label ?? t.id} is DEAD (no signal)`, nowMs);
    } else if (t.to === "stale" && t.from === "fresh") {
      await raiseAlert(store, 2, `stale:${t.id}`, `${decl?.label ?? t.id} is stale`, nowMs);
    } else if (t.to === "fresh" && t.from) {
      await raiseAlert(store, 1, `ok:${t.id}`, `${decl?.label ?? t.id} recovered`, nowMs);
    }
  }
  lastVerdicts = new Map(verdicts.map((v) => [v.id, v.state]));
  // Correlation: fold the recent window into ONE incident.
  const events = await store.readEvents(400);
  const inc = correlateEvents(events, nowMs);
  if (inc) {
    await store.mutate((s) => {
      const covered = s.incidents.some(
        (i) => i.status === "open" && i.eventSeqs.some((q) => inc.eventSeqs.includes(q)),
      );
      if (!covered) {
        s.incidents.push(inc);
        if (s.incidents.length > 100) s.incidents = s.incidents.slice(-100);
      }
    });
    await raiseAlert(store, inc.severity, `inc:${inc.id}`, `INCIDENT: ${inc.title}`, nowMs);
  }
  // Metric samples for the statistics layer: chained events in the last hour, by class.
  const hourAgo = nowMs - 3600_000;
  const recent = events.filter((e) => Date.parse(e.ts) >= hourAgo);
  const byClass: Record<string, number> = {};
  for (const e of recent) byClass[e.type] = (byClass[e.type] ?? 0) + 1;
  await store.mutate((s) => {
    for (const [metric, value] of Object.entries(byClass)) {
      s.metricSamples.push({ metric, atMs: nowMs, value });
    }
    if (s.metricSamples.length > 4000) s.metricSamples = s.metricSamples.slice(-4000);
  });
  await drainAlerts(store, nowMs);
  const deadman = readServerEnv("GRID_DEADMAN_URL");
  if (deadman) await fetch(deadman, { signal: AbortSignal.timeout(6_000) }).catch(() => undefined);
  if (nowMs - lastChainVerifyMs > 6 * 3600_000) {
    lastChainVerifyMs = nowMs;
    const v = await store.verify();
    // A divergence the owner accepted as recorded history verifies
    // as the annotated incident (its note rides the record), never
    // as a live break — the alert fires only on a true break.
    const note = v.acceptedForks.length
      ? (ACCEPTED_CHAIN_FORKS.find((f) => f.id === v.acceptedForks[0])?.note ?? null)
      : null;
    await store.mutate((s) => {
      s.lastChainVerify = { atMs: nowMs, ok: v.ok, breakSeq: v.breakSeq, note };
    });
    if (!v.ok) {
      await raiseAlert(store, 4, `chain:${v.breakSeq}`, `EVENT CHAIN BREAK at seq ${v.breakSeq} — the record was altered`, nowMs);
    }
  }
  // Phase 3, item 2 — Ofo's daily head publication: once a day,
  // the chain's head is written outside the store (chain-head.json
  // in the grid dir, served by the core's public head endpoint and
  // carried to the git-tag road by the publisher) and committed
  // into the chain itself as an event.
  const today = chainDayKey(nowMs);
  if (store.snapshot().chainHead?.date !== today) {
    const head = store.chainHeadNow();
    if (head && head.seq > 0) {
      const prev = store.snapshot().chainHead;
      const record: ChainHeadRecord = makeChainHead(
        today,
        head,
        prev ? { date: prev.date, hash: prev.hash } : null,
        nowMs,
      );
      await store.mutate((s) => {
        s.chainHead = record;
      });
      try {
        const fs = await import("node:fs/promises");
        const { join } = await import("node:path");
        await fs.writeFile(join(gridDir(), "chain-head.json"), JSON.stringify(record, null, 2), "utf8");
      } catch {
        /* the in-chain event below still carries the publication */
      }
      await emit(store, {
        ts: new Date(nowMs).toISOString(),
        sourceId: "grid-core",
        type: "chain.head_published",
        severity: 0,
        score: null,
        entity: null,
        payload: { date: record.date, seq: record.seq, hash: record.hash },
      });
    }
  }
}

/** Owner-approved command: clear the feed due-times so the next tick re-polls every feed. */
export function requestGridFeedRefresh(): void {
  lastFeedPoll.clear();
}

/** Boot the grid watch. No-op where the store does not exist (the Worker). */
export async function bootGridWatch(): Promise<void> {
  if (started) return;
  const store = await getGridStore();
  if (!store) return;
  started = true;
  // Seed canaries on first boot: one fake page, one fake key.
  await store.mutate((s) => {
    if (s.canaries.length === 0) {
      const suffix = Math.random().toString(36).slice(2, 10);
      s.canaries.push(
        { id: "canary-page", kind: "page", label: "Fake grid admin page", secret: `/api/grid-canary/${suffix}`, plantedMs: Date.now(), touches: 0, lastTouchMs: null },
        { id: "canary-key", kind: "api-key", label: "Fake grid API key", secret: `augie-grid-canary-${suffix}`, plantedMs: Date.now(), touches: 0, lastTouchMs: null },
      );
    }
  });
  // Phase 3, item 1 — Ọnyà's widened field: the repo plant (static
  // by design) and the box plants (derived from the core secret).
  // The plant manifest goes to the grid dir, core-only; the planter
  // service writes the files and reports their hashes back.
  try {
    const secret = await store.approvalSecret();
    const values = new Map(
      HONEY_BOX_SPECS.map((spec) => [spec.id, spec.form(deriveHoneyValue(secret, spec.id, hmacHex))]),
    );
    const now = Date.now();
    await store.mutate((s) => {
      const have = new Set(s.canaries.map((c) => c.id));
      if (!have.has("canary-repo-env")) {
        s.canaries.push(
          makeCanary("canary-repo-env", "env-file", "Fake .env backup in the AUGIXVI repo", HONEY_REPO_ENV_SECRET, now, `AUGIXVI repo · ${HONEY_REPO_ENV_PATH}`),
        );
      }
      for (const spec of HONEY_BOX_SPECS) {
        if (!have.has(spec.id)) {
          s.canaries.push(makeCanary(spec.id, spec.kind, spec.label, values.get(spec.id)!, now, spec.placement));
        }
      }
    });
    const { homedir } = await import("node:os");
    const { join } = await import("node:path");
    const fs = await import("node:fs/promises");
    const home = homedir();
    const manifest = {
      files: [
        {
          name: "app-env-backup",
          path: join(home, "augie-app", ".env.backup"),
          contents: fakeEnvContents(values.get("canary-env-box")!, values.get("canary-dns")!),
        },
        {
          name: "passwords-backup",
          path: join(home, "passwords_backup.csv"),
          contents: fakeDocumentContents(values.get("canary-doc")!, values.get("canary-dns")!, values.get("canary-login")!),
        },
        {
          name: "grid-admin-conf",
          path: join(home, "augie-grid", "grid-admin-backup.conf"),
          contents: fakeConfigContents(values.get("canary-login")!, values.get("canary-dns")!),
        },
      ],
    };
    await fs.writeFile(join(gridDir(), "honey-manifest.json"), JSON.stringify(manifest), {
      encoding: "utf8",
      mode: 0o600,
    });
  } catch {
    /* the widened field retries next boot; the Phase 2 pair stands */
  }
  // Phase 3, item 4 — the duress vault's armed state is read from
  // the core-only verifiers file (written only by the owner's hand
  // through vault-set). Presence only — the hashes never leave it.
  try {
    const fs = await import("node:fs/promises");
    const { join } = await import("node:path");
    const armed = await fs
      .access(join(gridDir(), "vault-verifiers.json"))
      .then(() => true)
      .catch(() => false);
    await store.mutate((s) => {
      s.vaultState = { ...s.vaultState, armed };
    });
  } catch {
    /* the vault reads unarmed until the file stands */
  }
  await emit(store, {
    ts: new Date().toISOString(),
    sourceId: "grid-core",
    type: "agent.watch_boot",
    severity: 0,
    score: null,
    entity: null,
    payload: { note: "grid watch runtime started" },
  }).catch(() => undefined);
  const run = () => {
    tick(store).catch(() => undefined);
  };
  run();
  setInterval(run, TICK_MS);
}

/** Record a canary touch from the canary route. Returns the canary hit or null. */
export async function noteCanaryPresentation(presented: string): Promise<string | null> {
  const store = await getGridStore();
  if (!store) return null;
  const { canaryTouched, recordTouch } = await import("./canary");
  const hit = await store.mutate((s) => {
    const c = canaryTouched(s.canaries, presented);
    if (!c) return null;
    const idx = s.canaries.findIndex((x) => x.id === c.id);
    if (idx >= 0) s.canaries[idx] = recordTouch(s.canaries[idx]!, Date.now());
    return c;
  });
  if (hit) {
    await emit(store, {
      ts: new Date().toISOString(),
      sourceId: "grid-core",
      type: "canary.touch",
      severity: 4,
      score: null,
      entity: null,
      payload: { canary: hit.id, kind: hit.kind },
    });
    await raiseAlert(store, 4, `canary:${hit.id}`, `CANARY TOUCHED: ${hit.label} — hostile by definition`, Date.now());
    return hit.id;
  }
  return null;
}

/** Agent audit: the construct's own calls land in the same chain. Best-effort, never throws. */
export async function auditAgentEvent(type: string, payload: Record<string, unknown>): Promise<void> {
  try {
    const store = await getGridStore();
    if (!store) return;
    await emit(store, {
      ts: new Date().toISOString(),
      sourceId: "agent",
      type,
      severity: 0,
      score: null,
      entity: null,
      payload,
    });
  } catch {
    /* the audit never blocks the work */
  }
}

export async function gridKillSwitchEngaged(): Promise<boolean> {
  try {
    const store = await getGridStore();
    return store?.snapshot().killSwitch.engaged ?? false;
  } catch {
    return false;
  }
}

/** Sensor strings for the brain's DATA block (sensor-text law). */
export async function gridSensorFields(): Promise<Array<{ label: string; value: string }>> {
  const store = await getGridStore();
  if (!store) return [];
  const s = store.snapshot();
  const fields: Array<{ label: string; value: string }> = [];
  for (const d of Object.values(s.ble).slice(0, 12)) {
    if (d.name) fields.push({ label: "BLE device name", value: d.name });
  }
  if (s.wifi.window) {
    for (const ssid of Object.keys(s.wifi.window.bssidBySsid).slice(0, 8)) {
      fields.push({ label: "WiFi SSID seen", value: ssid });
    }
  }
  for (const a of s.blockedAddresses.slice(0, 6)) {
    fields.push({ label: "Blocked address (owner action)", value: a });
  }
  return fields;
}

export type { AlertRow };
