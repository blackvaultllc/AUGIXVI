/**
 * SWEEP WATCH — DETECTION AT THE SPEED OF THE REGISTER
 * (owner order 2026-12-09: "make her faster than all the
 * recent attacks that we know publicly so far").
 *
 * The benchmarks this answers to are the register's own
 * (defenseRegister.ts): the Cairn agent at Perplexity swept
 * ~28,000 guessed routes at over 200 requests a second,
 * hunting credentials; DoorDash was probed by automated tools
 * for 34 days before anyone saw it. A defense that reviews
 * logs tomorrow loses to both. So detection here happens AT
 * REQUEST TIME, in the request path itself: every not-found
 * and every probe path is classified the moment it lands,
 * and the alert fires on the threshold-crossing request —
 * not in a nightly job, not when someone opens a window.
 *
 * The signatures, drawn from the register entries:
 *   · CREDENTIAL HUNT — paths that ask for the crown jewels
 *     (.env files, .aws/credentials, .git, the cloud metadata
 *     address, credential and config files). No legitimate
 *     visitor asks this house for those; a handful from one
 *     address is a hunt, and the alert fires at three.
 *   · ROUTE-GUESSING BURST — many DISTINCT not-found paths
 *     from one address inside a minute: the Cairn shape,
 *     scaled to this house (his real routes are few; twenty
 *     distinct misses in a minute is no human browsing).
 *   · CAMPAIGN — the same probe signature from many
 *     addresses inside ten minutes: the cross-account lesson
 *     of the Perplexity entry — one agent, many doors.
 *   · SUSTAINED PROBE — the DoorDash shape: low and slow,
 *     many distinct misses from one address across a day.
 *     The window is a day, not 34 of them.
 *
 * Alerts are edge-triggered with a cooldown: the crossing
 * fires once, then the signature must cool before it can
 * fire again — a sweep raises one alert, not five hundred.
 * The detector states facts (counts, windows, sample paths)
 * and names the counter from Montu's register; it labels no
 * visitor anything beyond the pattern their requests made.
 *
 * Cost: the windows are time-ordered queues with refcounted
 * path maps, so one observation is amortized O(1) work —
 * microseconds, measured in the tests. A detector that slows
 * the road it watches would fail its own purpose.
 *
 * Pure TS, no I/O — the store that feeds it and writes the
 * alert to the Ledger lives in sweepWatchStore.server.ts.
 * State is in-memory: a restart clears the windows (the
 * alerts already written to the Ledger stand).
 */

export interface SweepObservation {
  /** Observation time, epoch ms. */
  atMs: number;
  /** Source address as the server saw it. */
  ip: string;
  /** Request path (no query string). */
  path: string;
  /** HTTP status the request was answered with. */
  status: number;
  /** User-Agent header, or "" when none was carried. */
  userAgent: string;
}

export type SweepAlertKind =
  | "credential-hunt"
  | "route-guessing-burst"
  | "campaign"
  | "sustained-probe";

export interface SweepAlert {
  kind: SweepAlertKind;
  /** The address, or "many addresses" for a campaign. */
  ip: string;
  /** Distinct addresses involved (campaigns: the count). */
  distinctIps: number;
  /** Requests counted toward the signature. */
  count: number;
  /** Distinct paths counted toward the signature. */
  distinctPaths: number;
  /** The window the count stands in, ms. */
  windowMs: number;
  firstAtMs: number;
  lastAtMs: number;
  /** Up to five sample paths, as requested. */
  samplePaths: string[];
  /** The counter from Montu's register, in plain words. */
  counter: string;
}

/* ---------------- thresholds ---------------- */

/** Credential-hunt requests from one address inside the window. */
export const CREDENTIAL_HUNT_THRESHOLD = 3;
export const CREDENTIAL_HUNT_WINDOW_MS = 10 * 60 * 1000;
/** Distinct not-found paths from one address inside a minute. */
export const BURST_DISTINCT_PATHS = 20;
export const BURST_WINDOW_MS = 60 * 1000;
/** Distinct addresses sharing one probe signature inside the window. */
export const CAMPAIGN_DISTINCT_IPS = 5;
export const CAMPAIGN_WINDOW_MS = 10 * 60 * 1000;
/** Distinct not-found paths from one address inside a day, at any pace. */
export const SUSTAINED_DISTINCT_PATHS = 40;
export const SUSTAINED_WINDOW_MS = 24 * 60 * 60 * 1000;
/** After an alert, the same signature stays quiet this long. */
export const ALERT_COOLDOWN_MS = 30 * 60 * 1000;

/* ---------------- path classification ---------------- */

const METADATA_ADDRESS = "169.254.169.254";

/**
 * The credential-hunt class: paths asking for secret material
 * or the cloud metadata endpoint — the Cairn target list
 * (.env files, .aws/credentials, the metadata address) and
 * its kin. Matched on the path as requested, lowercased.
 */
export function isCredentialHuntPath(pathname: string): boolean {
  const path = pathname.toLowerCase();
  if (path.includes(METADATA_ADDRESS)) return true;
  if (path.includes("/.env")) return true;
  if (path.includes("/.aws")) return true;
  if (path.includes("/.git")) return true;
  if (path.includes("credentials")) return true;
  if (path.includes("/config.php")) return true;
  if (path.includes("/server-status")) return true;
  if (path.includes("wp-config")) return true;
  if (path.includes(".pem")) return true;
  if (path.includes("id_rsa")) return true;
  return false;
}

/**
 * A coarse signature for campaign matching: the path's shape
 * with digits folded, so /api/users/123 and /api/users/456
 * read as one pattern being worked from many doors.
 */
export function pathSignature(pathname: string): string {
  return pathname.toLowerCase().replace(/\d+/g, "#").slice(0, 128);
}

/* ---------------- window queues ---------------- */

/**
 * A time-ordered window of misses with refcounted distinct
 * paths. Push and evict are amortized O(1); the distinct
 * count is the map's size, never a rebuilt set.
 */
class MissWindow {
  private items: { atMs: number; path: string }[] = [];
  private head = 0;
  private readonly counts = new Map<string, number>();

  constructor(private readonly windowMs: number) {}

  push(atMs: number, path: string, maxItems: number): void {
    this.items.push({ atMs, path });
    this.counts.set(path, (this.counts.get(path) ?? 0) + 1);
    this.evict(atMs);
    while (this.length > maxItems) this.dropOldest();
  }

  private dropOldest(): void {
    const item = this.items[this.head];
    if (!item) return;
    this.head++;
    const remaining = (this.counts.get(item.path) ?? 1) - 1;
    if (remaining <= 0) this.counts.delete(item.path);
    else this.counts.set(item.path, remaining);
    if (this.head > 1024) {
      this.items = this.items.slice(this.head);
      this.head = 0;
    }
  }

  private evict(nowMs: number): void {
    while (this.head < this.items.length) {
      const item = this.items[this.head]!;
      if (nowMs - item.atMs <= this.windowMs) break;
      this.dropOldest();
    }
  }

  get length(): number {
    return this.items.length - this.head;
  }

  get distinct(): number {
    return this.counts.size;
  }

  get firstAtMs(): number {
    return this.items[this.head]?.atMs ?? 0;
  }

  samples(limit = 5): string[] {
    const out: string[] = [];
    for (let i = this.head; i < this.items.length && out.length < limit; i++) {
      const path = this.items[i]!.path;
      if (!out.includes(path)) out.push(path);
    }
    return out;
  }
}

interface IpWindows {
  misses: MissWindow;
  burst: MissWindow;
  hunt: { atMs: number; path: string }[];
}

const MAX_IPS_TRACKED = 1024;
const MAX_PATHS_PER_IP = 512;

/* ---------------- the detector ---------------- */

export class SweepDetector {
  private readonly byIp = new Map<string, IpWindows>();
  /** signature -> ip -> last seen ms (campaign matching). */
  private readonly bySignature = new Map<string, Map<string, number>>();
  /** cooldown stamps: `${kind}:${key}` -> last alert ms. */
  private readonly cooldowns = new Map<string, number>();

  private cooledDown(kind: SweepAlertKind, key: string, nowMs: number): boolean {
    const last = this.cooldowns.get(`${kind}:${key}`);
    if (last !== undefined && nowMs - last < ALERT_COOLDOWN_MS) return false;
    this.cooldowns.set(`${kind}:${key}`, nowMs);
    return true;
  }

  private windowsFor(ip: string): IpWindows {
    let windows = this.byIp.get(ip);
    if (!windows) {
      if (this.byIp.size >= MAX_IPS_TRACKED) {
        const oldest = this.byIp.keys().next().value;
        if (oldest !== undefined) this.byIp.delete(oldest);
      }
      windows = {
        misses: new MissWindow(SUSTAINED_WINDOW_MS),
        burst: new MissWindow(BURST_WINDOW_MS),
        hunt: [],
      };
      this.byIp.set(ip, windows);
    }
    return windows;
  }

  /**
   * Observe one answered request. Returns the alert when THIS
   * request crosses a signature's threshold, else null. Only
   * not-found answers and credential-hunt paths are evidence;
   * a 200 is never counted against anyone.
   */
  observe(observation: SweepObservation): SweepAlert | null {
    const { atMs, ip, path, status } = observation;
    if (!ip || ip === "unknown") return null;
    const credentialHunt = isCredentialHuntPath(path);
    if (status !== 404 && !credentialHunt) return null;

    const windows = this.windowsFor(ip);

    if (credentialHunt) {
      windows.hunt = windows.hunt.filter(
        (entry) => atMs - entry.atMs <= CREDENTIAL_HUNT_WINDOW_MS,
      );
      windows.hunt.push({ atMs, path });
      if (windows.hunt.length > MAX_PATHS_PER_IP) {
        windows.hunt.splice(0, windows.hunt.length - MAX_PATHS_PER_IP);
      }
      if (
        windows.hunt.length >= CREDENTIAL_HUNT_THRESHOLD &&
        this.cooledDown("credential-hunt", ip, atMs)
      ) {
        return {
          kind: "credential-hunt",
          ip,
          distinctIps: 1,
          count: windows.hunt.length,
          distinctPaths: new Set(windows.hunt.map((entry) => entry.path)).size,
          windowMs: CREDENTIAL_HUNT_WINDOW_MS,
          firstAtMs: windows.hunt[0]!.atMs,
          lastAtMs: atMs,
          samplePaths: [...new Set(windows.hunt.map((entry) => entry.path))].slice(0, 5),
          counter:
            "Paths asking for .env files, .aws credentials, or the cloud metadata endpoint are never legitimate here. The counter from the register: SSRF egress controls, metadata hardening, deny-by-default storage — and the addresses asking get watched, not answered.",
        };
      }
    }

    if (status === 404) {
      windows.misses.push(atMs, path, MAX_PATHS_PER_IP);
      windows.burst.push(atMs, path, MAX_PATHS_PER_IP * 4);

      // Campaign: this probe signature, from how many doors?
      if (credentialHunt || windows.misses.length >= 3) {
        const signature = pathSignature(path);
        let doors = this.bySignature.get(signature);
        if (!doors) {
          doors = new Map();
          this.bySignature.set(signature, doors);
        }
        for (const [doorIp, seenMs] of doors) {
          if (atMs - seenMs > CAMPAIGN_WINDOW_MS) doors.delete(doorIp);
        }
        doors.set(ip, atMs);
        if (
          doors.size >= CAMPAIGN_DISTINCT_IPS &&
          this.cooledDown("campaign", signature, atMs)
        ) {
          return {
            kind: "campaign",
            ip: "many addresses",
            distinctIps: doors.size,
            count: doors.size,
            distinctPaths: 1,
            windowMs: CAMPAIGN_WINDOW_MS,
            firstAtMs: atMs,
            lastAtMs: atMs,
            samplePaths: [path],
            counter:
              "One probe signature from many addresses is a campaign, not five strangers — the Perplexity lesson: detect the campaign, not the account. The signature gets watched as one actor.",
          };
        }
      }

      // Route-guessing burst: distinct misses inside a minute.
      if (
        windows.burst.distinct >= BURST_DISTINCT_PATHS &&
        this.cooledDown("route-guessing-burst", ip, atMs)
      ) {
        return {
          kind: "route-guessing-burst",
          ip,
          distinctIps: 1,
          count: windows.burst.length,
          distinctPaths: windows.burst.distinct,
          windowMs: BURST_WINDOW_MS,
          firstAtMs: windows.burst.firstAtMs,
          lastAtMs: atMs,
          samplePaths: windows.burst.samples(),
          counter:
            "Distinct guessed routes at machine pace is the Cairn shape. The counters from the register: limit what faces the internet, per-address rate limits, and campaign detection — the sweep is answered with a record, never a route.",
        };
      }

      // Sustained probe: the day-long shape.
      if (
        windows.misses.distinct >= SUSTAINED_DISTINCT_PATHS &&
        this.cooledDown("sustained-probe", ip, atMs)
      ) {
        return {
          kind: "sustained-probe",
          ip,
          distinctIps: 1,
          count: windows.misses.length,
          distinctPaths: windows.misses.distinct,
          windowMs: SUSTAINED_WINDOW_MS,
          firstAtMs: windows.misses.firstAtMs,
          lastAtMs: atMs,
          samplePaths: windows.misses.samples(),
          counter:
            "Low and slow is still a probe — DoorDash was probed 34 days unseen. Detection tuned for sustained probing, not only the exploit, is the counter; this address's day is now on record.",
        };
      }
    }
    return null;
  }
}

/** The alert in plain words, for the Ledger and the record. */
export function sweepAlertSummary(alert: SweepAlert): string {
  const kindWords: Record<SweepAlertKind, string> = {
    "credential-hunt": "Credential hunt",
    "route-guessing-burst": "Route-guessing burst",
    campaign: "Coordinated probe campaign",
    "sustained-probe": "Sustained probing",
  };
  return (
    `SWEEP ALERT — ${kindWords[alert.kind]}: ${alert.count} requests ` +
    `(${alert.distinctPaths} distinct paths) from ${alert.ip} inside ` +
    `${Math.round(alert.windowMs / 1000)}s. Sample paths: ${alert.samplePaths.join(", ")}. ` +
    `Counter: ${alert.counter}`
  );
}
