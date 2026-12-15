/**
 * NETWORK WATCH — the Parrot's own LAN, read passively (Grid Phase
 * 2). The producer runs `ip neigh` and reads the DHCP lease record
 * on the core; this module holds the pure judgments: who is on the
 * wire, who is NEW against the standing inventory, whether more
 * than one DHCP server is answering (rogue DHCP shape), and CISA
 * KEV matching against the house device/firmware list. Enrichment
 * of a blocked address (geo/ASN) rides keyless public answers
 * only, and says UNAVAILABLE when none answers.
 */

export interface NeighEntry {
  ip: string;
  mac: string;
  state: string;
  dev: string;
}

/** Parse `ip neigh show` output lines: "192.168.1.5 dev wlan0 lladdr aa:bb:.. REACHABLE". */
export function parseNeigh(text: string): NeighEntry[] {
  const out: NeighEntry[] = [];
  for (const line of text.split("\n")) {
    const m = line.match(/^(\S+)\s+dev\s+(\S+)(?:\s+lladdr\s+(\S+))?\s+.*?\b(REACHABLE|STALE|DELAY|PROBE|FAILED|INCOMPLETE|PERMANENT|NOARP)\s*$/);
    if (!m || !m[3]) continue;
    out.push({ ip: m[1]!, dev: m[2]!, mac: m[3]!.toLowerCase(), state: m[4]! });
  }
  return out;
}

export interface InventoryEntry {
  mac: string;
  name: string;
  firstSeenMs: number;
  lastSeenMs: number;
  ips: string[];
}

export interface NewDevice {
  mac: string;
  ip: string;
  atMs: number;
}

/** Fold one neighbor snapshot into the inventory; returns the devices never seen before. */
export function foldNeighbours(
  inventory: Map<string, InventoryEntry>,
  entries: NeighEntry[],
  atMs: number,
  nameFor: (mac: string) => string = () => "unnamed device",
): NewDevice[] {
  const fresh: NewDevice[] = [];
  for (const e of entries) {
    const known = inventory.get(e.mac);
    if (!known) {
      inventory.set(e.mac, {
        mac: e.mac,
        name: nameFor(e.mac),
        firstSeenMs: atMs,
        lastSeenMs: atMs,
        ips: [e.ip],
      });
      fresh.push({ mac: e.mac, ip: e.ip, atMs });
    } else {
      known.lastSeenMs = atMs;
      if (!known.ips.includes(e.ip)) known.ips.push(e.ip);
    }
  }
  return fresh;
}

/**
 * Rogue DHCP shape: more than one distinct server identifier in
 * the lease record, or a server that is not the house gateway.
 */
export function rogueDhcpServers(serverIds: string[], gatewayIp: string | null): string[] {
  const distinct = [...new Set(serverIds.filter(Boolean))];
  if (distinct.length > 1) return distinct;
  if (distinct.length === 1 && gatewayIp && distinct[0] !== gatewayIp) return distinct;
  return [];
}

export interface KevEntry {
  cveID: string;
  vendorProject: string;
  product: string;
  vulnerabilityName: string;
  dateAdded: string;
}

export interface HouseDevice {
  name: string;
  vendor: string;
  product: string;
  firmware: string;
}

/** Parse the CISA KEV catalog feed into the fields matching uses. */
export function parseKev(json: unknown): KevEntry[] {
  const vulns = (json as { vulnerabilities?: unknown })?.vulnerabilities;
  if (!Array.isArray(vulns)) return [];
  const out: KevEntry[] = [];
  for (const v of vulns as Array<Record<string, unknown>>) {
    if (typeof v["cveID"] !== "string") continue;
    out.push({
      cveID: v["cveID"] as string,
      vendorProject: typeof v["vendorProject"] === "string" ? (v["vendorProject"] as string) : "",
      product: typeof v["product"] === "string" ? (v["product"] as string) : "",
      vulnerabilityName: typeof v["vulnerabilityName"] === "string" ? (v["vulnerabilityName"] as string) : "",
      dateAdded: typeof v["dateAdded"] === "string" ? (v["dateAdded"] as string) : "",
    });
  }
  return out;
}

/** Match the house device list against KEV by vendor+product words. Honest: name match only, firmware versions are not in the KEV feed. */
export function matchKev(devices: HouseDevice[], kev: KevEntry[]): Array<{ device: HouseDevice; hits: KevEntry[] }> {
  const out: Array<{ device: HouseDevice; hits: KevEntry[] }> = [];
  for (const d of devices) {
    const vendor = d.vendor.toLowerCase();
    const product = d.product.toLowerCase();
    if (!vendor || !product) continue;
    const hits = kev.filter(
      (k) => k.vendorProject.toLowerCase().includes(vendor) && k.product.toLowerCase().includes(product),
    );
    if (hits.length) out.push({ device: d, hits: hits.slice(0, 10) });
  }
  return out;
}
