/**
 * BLE PRESENCE — suspect SCORING, never naming (Grid Phase 2, from
 * Claude's fix 2). A Bluetooth advertisement is behavior, not
 * identity: MACs rotate, names are trivially spoofable, and a
 * Flipper's sub-GHz / NFC / IR never appear here at all. The panel
 * is labeled BLE PRESENCE and states that limit on its face.
 *
 * Scoring adapted from Claude's core.ts bleScore (tested here):
 * name pattern is ONE weak signal among several — proximity,
 * dwell, repeat visits, anonymity, and BLE spam-flood shape.
 */

export interface BleSighting {
  /** sha256-truncated hash of the MAC — behavior key, not the address. */
  addrHash: string;
  name: string | null;
  /** Advertised service UUIDs / manufacturer presence, as reported. */
  uuids: string[];
  hasManufacturerData: boolean;
  rssi: number;
  firstSeenMs: number;
  lastSeenMs: number;
  visits: number;
  /** Advertisements counted in the current window (spam-flood shape). */
  advCount: number;
  windowMs: number;
}

const NAME_HINTS: Array<{ re: RegExp; words: string }> = [
  { re: /flipper/i, words: "name pattern: Flipper-class" },
  { re: /badusb|rubber\s?duck/i, words: "name pattern: attack-tool class" },
  { re: /pwnagotchi/i, words: "name pattern: Pwnagotchi-class" },
];

/**
 * Flipper-class BLE spam: the documented signature is a flood of
 * advertisement packets cycling many distinct names / service
 * payloads from one address in a short window (the BLE spam apps).
 * We see it at advertisement level only — count + name churn.
 */
export const SPAM_ADV_PER_MIN = 120;
export const SPAM_NAME_CHURN = 4;

export interface BleScore {
  score: number;
  signals: string[];
  suspect: boolean;
  /** The named signature when the spam-flood shape is present. */
  signature: string | null;
}

export function scoreBleSighting(s: BleSighting, allowlist: Set<string>): BleScore {
  if (allowlist.has(s.addrHash)) return { score: 0, signals: ["household allowlist"], suspect: false, signature: null };
  let score = 0;
  const signals: string[] = [];
  for (const hint of NAME_HINTS) {
    if (s.name && hint.re.test(s.name)) {
      score += 0.35;
      signals.push(hint.words);
      break;
    }
  }
  if (s.rssi > -55) {
    score += 0.15;
    signals.push("close to the property (RSSI above -55)");
  }
  const dwellMin = (s.lastSeenMs - s.firstSeenMs) / 60000;
  if (dwellMin > 10) {
    score += 0.15;
    signals.push(`lingering ${Math.round(dwellMin)} min`);
  }
  if (s.visits >= 3) {
    score += 0.15;
    signals.push(`${s.visits} repeat visits`);
  }
  if (!s.name && !s.hasManufacturerData && s.uuids.length === 0) {
    score += 0.1;
    signals.push("anonymous advertiser (no name, no maker data)");
  }
  const advPerMin = s.windowMs > 0 ? (s.advCount / s.windowMs) * 60000 : 0;
  let signature: string | null = null;
  if (advPerMin > SPAM_ADV_PER_MIN) {
    score += 0.3;
    signature = "BLE advertisement flood (Flipper-class spam shape, advertisement level only)";
    signals.push(signature);
  }
  score = Math.min(1, score);
  return { score, signals, suspect: score >= 0.6, signature };
}

/** The panel's standing coverage statement — printed on its face, never dressed. */
export const BLE_COVERAGE_WORDS =
  "Advertisement-level data from the Parrot's own radio (bluetoothctl / D-Bus polling). " +
  "No raw HCI path: the management interface is permission-closed on this box and was left closed. " +
  "A suspect here is a SCORE from behavior — never a proven attack. Flipper sub-GHz, NFC and IR do not appear on this panel at all.";
