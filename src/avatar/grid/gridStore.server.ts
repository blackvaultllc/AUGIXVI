/**
 * GRID STORE — node-only, server-side (Grid Phase 2). The core's
 * local record for the whole grid watch, under the two-trust-zones
 * law: sensor data lives HERE, on the owner's Linux box
 * (~/.local/share/augie/grid/), never in the cloud. The online
 * surface reads a redacted view through the operator-gated server
 * functions; the store itself never leaves this machine.
 *
 * Two files:
 *   events.jsonl — the hash-chained, append-only event record.
 *   state.json   — heartbeats, sightings, inventory, incidents,
 *                  alerts, canaries, the kill switch, approvals.
 *
 * Where there is no node filesystem (the Cloudflare Worker), the
 * store is unavailable and every surface says so — the same
 * degradation law as the gate log store. Writes are serialized on
 * one promise chain: no read-modify-write races, no lost lines.
 */
import { createHash, createHmac, randomBytes } from "node:crypto";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import {
  chainEvent,
  parseChainLine,
  verifyChainWithRulings,
  type GridEvent,
} from "./eventChain";
import type { BleSighting } from "./ble";
import type { AlertRow } from "./alerts";
import type { Incident } from "./correlate";
import type { Canary } from "./canary";
import type { HouseDevice, InventoryEntry } from "./network";

export const sha256Hex = (text: string): string =>
  createHash("sha256").update(text, "utf8").digest("hex");
export const hmacHex = (key: string, text: string): string =>
  createHmac("sha256", key).update(text, "utf8").digest("hex");
/** Behavior key for a MAC/address: hashed, truncated — never the raw address on the record. */
export const entityHash = (raw: string): string => sha256Hex(raw.toLowerCase()).slice(0, 16);

export interface FeedCache {
  fetchedMs: number;
  ok: boolean;
  data: unknown;
}

export interface GridState {
  heartbeats: Record<string, { lastSeenMs: number; lastOk: boolean }>;
  ble: Record<string, BleSighting>;
  bleAllowlist: string[];
  wifi: { monitorPresent: boolean; lastSeenMs: number | null; window: {
    deauth: number; disassoc: number; beacons: number;
    bssidBySsid: Record<string, string[]>; ownSsids: string[]; ownBssids: string[];
  } | null };
  net: { inventory: InventoryEntry[]; lastSeenMs: number | null; dhcpServers: string[]; gateway: string | null };
  feeds: Record<string, FeedCache>;
  houseDevices: HouseDevice[];
  incidents: Incident[];
  alerts: AlertRow[];
  alertSeq: number;
  killSwitch: { engaged: boolean; atMs: number | null };
  canaries: Canary[];
  spentNonces: string[];
  metricSamples: Array<{ metric: string; atMs: number; value: number }>;
  lastChainVerify: {
    atMs: number;
    ok: boolean;
    breakSeq: number | null;
    /** The accepted-history annotation when a verification crossed
     * a fork the owner ruled on (eventChain ACCEPTED_CHAIN_FORKS);
     * null on a plain whole chain or a break. */
    note?: string | null;
  } | null;
  silencedUntil: Record<string, number>;
  blockedAddresses: string[];
  enrichment: Record<string, { atMs: number; words: string }>;
  /** Phase 3: planted honey files' baseline (Ọnyà), keyed by plant name. */
  honeyFiles: Record<string, { sha256: string; mtimeMs: number; size: number; present: boolean }>;
  /** Phase 3: the last published chain head (Ofo's daily publication) —
   * the full record, yesterday's head chained into it. */
  chainHead: {
    date: string;
    seq: number;
    hash: string;
    prevDate: string | null;
    prevHash: string | null;
    publishedMs: number;
  } | null;
  /** Phase 3: config-drift baseline (Iwu), keyed by config surface name. */
  driftBaseline: Record<string, { sha256: string; readable: boolean }> | null;
  driftLast: Record<string, { sha256: string; readable: boolean }>;
  /** Phase 3: signing window for sensitive actions (owner-set; null = unset). */
  signingWindow: { startMin: number; endMin: number } | null;
  /** Phase 3: absence episodes already fired, keyed by subject, to fire once per episode. */
  absenceFired: Record<string, number>;
  /** Phase 3: the duress/vault record's public state — hashes live in a core-only file. */
  vaultState: { armed: boolean; lastOpenedMs: number | null; lastWasDuress: boolean | null };
  /** Phase 3: the last red-team run folded (Nnwale), to record each run once. */
  redteamLastRunMs: number;
}

export function emptyGridState(): GridState {
  return {
    heartbeats: {},
    ble: {},
    bleAllowlist: [],
    wifi: { monitorPresent: false, lastSeenMs: null, window: null },
    net: { inventory: [], lastSeenMs: null, dhcpServers: [], gateway: null },
    feeds: {},
    houseDevices: [],
    incidents: [],
    alerts: [],
    alertSeq: 0,
    killSwitch: { engaged: false, atMs: null },
    canaries: [],
    spentNonces: [],
    metricSamples: [],
    lastChainVerify: null,
    silencedUntil: {},
    blockedAddresses: [],
    enrichment: {},
    honeyFiles: {},
    chainHead: null,
    driftBaseline: null,
    driftLast: {},
    signingWindow: null,
    absenceFired: {},
    vaultState: { armed: false, lastOpenedMs: null, lastWasDuress: null },
    redteamLastRunMs: 0,
  };
}

export function gridDir(env: NodeJS.ProcessEnv = process.env): string {
  return env["AUGIE_GRID_DIR"] ?? join(homedir(), ".local", "share", "augie", "grid");
}

type Fs = typeof import("node:fs/promises");

export class GridStore {
  private tail: Promise<void> = Promise.resolve();
  private state: GridState | null = null;
  private head: { seq: number; hash: string } | null = null;
  private secret: string | null = null;

  private constructor(
    private readonly fs: Fs,
    private readonly dir: string,
  ) {}

  static async open(dir: string): Promise<GridStore | null> {
    try {
      const fs = await import("node:fs/promises");
      await fs.mkdir(dir, { recursive: true });
      const store = new GridStore(fs, dir);
      await store.load();
      return store;
    } catch {
      return null;
    }
  }

  private eventsPath(): string {
    return join(this.dir, "events.jsonl");
  }
  private statePath(): string {
    return join(this.dir, "state.json");
  }
  private secretPath(): string {
    return join(this.dir, "grid-secret.key");
  }

  private async load(): Promise<void> {
    try {
      const raw = JSON.parse(await this.fs.readFile(this.statePath(), "utf8")) as GridState;
      this.state = { ...emptyGridState(), ...raw };
    } catch {
      this.state = emptyGridState();
    }
    try {
      const text = await this.fs.readFile(this.eventsPath(), "utf8");
      let last: GridEvent | null = null;
      for (const line of text.split("\n")) {
        if (!line.trim()) continue;
        const e = parseChainLine(line);
        if (e) last = e;
      }
      this.head = last ? { seq: last.seq, hash: last.hash } : null;
    } catch {
      this.head = null;
    }
  }

  private run<T>(fn: () => Promise<T>): Promise<T> {
    const result = this.tail.then(fn, fn);
    this.tail = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  private async persistState(): Promise<void> {
    const tmp = `${this.statePath()}.tmp`;
    await this.fs.writeFile(tmp, JSON.stringify(this.state), "utf8");
    await this.fs.rename(tmp, this.statePath());
  }

  /** Cross-instance write lock (Phase 3, found by Nnwale's first
   * live run): the built bundle carries two copies of this module
   * (the Nitro plugin chunk and the SSR chunk), so two store
   * instances write the same dir from one process — and an
   * unlocked pair forked the chain at seq 11 on 2026-12-14. A
   * mkdir lock with a fresh reload inside it keeps one chain and
   * one state. A lock older than 10s is broken: a crashed writer
   * must never brick the record. */
  private async withLock<T>(fn: () => Promise<T>): Promise<T> {
    const lockDir = join(this.dir, ".grid-lock");
    const deadline = Date.now() + 5000;
    for (;;) {
      try {
        await this.fs.mkdir(lockDir);
        break;
      } catch {
        try {
          const st = await this.fs.stat(lockDir);
          if (Date.now() - st.mtimeMs > 10_000) {
            await this.fs.rmdir(lockDir).catch(() => undefined);
            continue;
          }
        } catch {
          /* the lock vanished between checks; retry */
        }
        if (Date.now() > deadline) break; // proceed rather than stall the watch
        await new Promise((r) => setTimeout(r, 25));
      }
    }
    try {
      return await fn();
    } finally {
      await this.fs.rmdir(lockDir).catch(() => undefined);
    }
  }

  private async reloadHead(): Promise<void> {
    try {
      const text = await this.fs.readFile(this.eventsPath(), "utf8");
      let last: GridEvent | null = null;
      for (const line of text.split("\n")) {
        if (!line.trim()) continue;
        const e = parseChainLine(line);
        if (e) last = e;
      }
      this.head = last ? { seq: last.seq, hash: last.hash } : null;
    } catch {
      /* keep the in-memory head */
    }
  }

  private async reloadState(): Promise<void> {
    try {
      const raw = JSON.parse(await this.fs.readFile(this.statePath(), "utf8")) as GridState;
      this.state = { ...emptyGridState(), ...raw };
    } catch {
      /* keep the in-memory state */
    }
  }

  /** Append one event to the chain. Returns the chained event. */
  appendEvent(draft: Omit<GridEvent, "seq" | "prevHash" | "hash">): Promise<GridEvent> {
    return this.run(() =>
      this.withLock(async () => {
        await this.reloadHead();
        const event = chainEvent(this.head, draft, sha256Hex);
        await this.fs.appendFile(this.eventsPath(), `${JSON.stringify(event)}\n`, "utf8");
        this.head = { seq: event.seq, hash: event.hash };
        return event;
      }),
    );
  }

  /** Read the chain (newest last). Malformed lines are skipped, as the gate log law allows. */
  async readEvents(limit = 2000): Promise<GridEvent[]> {
    try {
      const text = await this.fs.readFile(this.eventsPath(), "utf8");
      const out: GridEvent[] = [];
      for (const line of text.split("\n")) {
        if (!line.trim()) continue;
        const e = parseChainLine(line);
        if (e) out.push(e);
      }
      return out.slice(-limit);
    } catch {
      return [];
    }
  }

  /** The current chain head (last appended event), or null on an empty chain. */
  chainHeadNow(): { seq: number; hash: string } | null {
    return this.head;
  }

  /** The single event at a sequence number, or null. */
  async eventAtSeq(seq: number): Promise<GridEvent | null> {
    const events = await this.readEvents(100_000);
    return events.find((e) => e.seq === seq) ?? null;
  }

  /** Verify the chain under the owner's recorded rulings: whole
   * means no break anywhere — a divergence the owner accepted as
   * recorded history (the seq-11 fork of 2026-12-14) verifies as
   * the annotated incident in acceptedForks, never as a live
   * break, and anything else still breaks. */
  async verify(): Promise<{
    ok: boolean;
    breakSeq: number | null;
    count: number;
    acceptedForks: string[];
  }> {
    const events = await this.readEvents(100_000);
    const verdict = verifyChainWithRulings(events, sha256Hex);
    return {
      ok: verdict.break === null,
      breakSeq: verdict.break?.seq ?? null,
      count: events.length,
      acceptedForks: verdict.accepted.map((f) => f.id),
    };
  }

  /** Mutate state under the write lock, reloaded fresh inside it
   * (the two bundle instances must never overwrite each other),
   * then persist. */
  mutate<T>(fn: (state: GridState) => T): Promise<T> {
    return this.run(() =>
      this.withLock(async () => {
        await this.reloadState();
        const out = fn(this.state!);
        await this.persistState();
        return out;
      }),
    );
  }

  snapshot(): GridState {
    return this.state!;
  }

  /** The approvals secret: generated once on the core, mode 0600, never leaves it. */
  async approvalSecret(): Promise<string> {
    if (this.secret) return this.secret;
    try {
      this.secret = (await this.fs.readFile(this.secretPath(), "utf8")).trim();
    } catch {
      this.secret = randomBytes(32).toString("hex");
      await this.fs.writeFile(this.secretPath(), this.secret, { encoding: "utf8", mode: 0o600 });
    }
    return this.secret;
  }

  newNonce(): string {
    return randomBytes(12).toString("hex");
  }
}

let storePromise: Promise<GridStore | null> | null = null;

/** The one grid store for this process. Null where unavailable (Worker). */
export function getGridStore(): Promise<GridStore | null> {
  if (!storePromise) {
    storePromise = GridStore.open(gridDir()).catch(() => null);
  }
  return storePromise;
}

/** Producer state files land in the same dir (ble-state.json, net-state.json, wifi-state.json). */
export async function readProducerFile<T>(name: string): Promise<T | null> {
  try {
    const fs = await import("node:fs/promises");
    const raw = await fs.readFile(join(gridDir(), name), "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function gridDirPath(): string {
  return dirname(join(gridDir(), "x"));
}
