/**
 * WIFI MONITOR RULES — 802.11 detection is its own sensor (Grid
 * Phase 2, from Claude's fix 1: Pineapple and MDK are WiFi tools,
 * invisible to any Bluetooth scan). The rules are Claude's core.ts
 * wifiRules, tested here. They judge a WINDOW of passive monitor
 * observations: deauth/disassoc counts, beacon counts, and the
 * SSID→BSSID map against the house's own networks.
 *
 * HARDWARE TRUTH: these rules need a monitor-mode adapter. The
 * Parrot's built-in radio serves the house connection and does not
 * sit in monitor mode; until a dedicated adapter is fitted, the
 * producer reports NO MONITOR SOURCE and the panel stands as a
 * HARDWARE WAIT — coverage is never faked.
 */

export interface WifiWindow {
  deauth: number;
  disassoc: number;
  beacons: number;
  bssidBySsid: Map<string, Set<string>>;
  ownSsids: string[];
  ownBssids: Set<string>;
}

export interface WifiFinding {
  type: "wifi.deauth_flood" | "wifi.beacon_flood" | "wifi.evil_twin";
  severity: number;
  words: string;
  payload: Record<string, unknown>;
}

export const DEAUTH_FLOOD_THRESHOLD = 20;
export const BEACON_FLOOD_THRESHOLD = 500;

export function wifiRules(win: WifiWindow): WifiFinding[] {
  const out: WifiFinding[] = [];
  const flood = win.deauth + win.disassoc;
  if (flood > DEAUTH_FLOOD_THRESHOLD) {
    out.push({
      type: "wifi.deauth_flood",
      severity: 3,
      words: `Deauth/disassoc flood shape: ${flood} frames in the window (MDK-class signature, passive observation only)`,
      payload: { deauth: win.deauth, disassoc: win.disassoc },
    });
  }
  if (win.beacons > BEACON_FLOOD_THRESHOLD) {
    out.push({
      type: "wifi.beacon_flood",
      severity: 2,
      words: `Beacon flood shape: ${win.beacons} beacons in the window (Pineapple-class noise signature)`,
      payload: { beacons: win.beacons },
    });
  }
  for (const ssid of win.ownSsids) {
    const seen = win.bssidBySsid.get(ssid) ?? new Set<string>();
    const rogue = [...seen].filter((b) => !win.ownBssids.has(b));
    if (rogue.length) {
      out.push({
        type: "wifi.evil_twin",
        severity: 4,
        words: `Evil-twin shape: house SSID "${ssid}" beaconed by ${rogue.length} unknown BSSID(s) (Pineapple-class signature)`,
        payload: { ssid, rogue },
      });
    }
  }
  return out;
}

export const WIFI_HARDWARE_WAIT_WORDS =
  "HARDWARE WAIT — no dedicated monitor-mode adapter is fitted. The house radio carries the connection and is not a monitor source. " +
  "Detection rules stand ready (deauth flood, beacon flood, evil twin); the panel reports NO MONITOR SOURCE until the adapter lands. " +
  "Plain limits: a Shark Jack works over Ethernet and leaves no radio signature any passive scan can see; " +
  "the Bluetooth attack class (snarfing, bugging) acts through pairing and connection and is largely invisible to passive advertisement scanning.";
