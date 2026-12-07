/**
 * NOTIFICATION CATEGORIES — the rebuilt inbox's three tabs
 * (owner order 2026-12-07: "Fix it" — the bell was a dense
 * data wall; he wants bold, readable rows under separate
 * tabs: DEITIES, CONTRACTS, AGENTS).
 *
 * The rule, in one breath: every entry in the Anubis inbox
 * lands in exactly ONE tab, decided by WHO SENT IT — the
 * sender's role in this house — and nothing is ever hidden
 * or lost: an entry that fits no named sender still lands
 * under its closest tab by its kind.
 *
 *   · DEITIES — the house itself speaking: system activity,
 *     Anubis's suggestions and captures, the gods' records,
 *     and the Captain's own announcements mirrored back.
 *   · CONTRACTS — messages from contract users: people with
 *     a contract and a shared page, not members of the house
 *     (Richard Davis is the standing case: his message
 *     arrives through his shared page).
 *   · AGENTS — his people: his agents and his household
 *     (Violet, Britt Britt, Khadija — and his mother Sandra,
 *     whose word about her Praise God page arrives through
 *     that site's feedback relay; she is his family, and
 *     this is the tab for his own people).
 *
 * Resolution order (first match wins):
 *   1. The source record, when the entry mirrors one: a
 *      section request names its filer outright (from /
 *      fromName in sectionRequests.ts), and that person's
 *      role decides.
 *   2. A known sender named in the entry's title — the
 *      house's mirror entries name their sender there (the
 *      feedback relay and the shared pages write the same
 *      way), and the directory below carries the roles.
 *   3. The kind default: system / suggestion / capture /
 *      announcement → DEITIES; a request with no resolvable
 *      sender → AGENTS (a request is a person asking him
 *      for something; his people are the closest house for
 *      it). No fourth outcome exists — every entry lands.
 *
 * Plain TS, no I/O — the window resolves the source records
 * it already reads and asks this module where each entry
 * stands.
 */
import type { AnubisNotification } from "./cameras/anubisInbox";
import type { SectionRequest } from "./sectionRequests";

export type NotificationTab = "deities" | "contracts" | "agents";

export const NOTIFICATION_TABS: { id: NotificationTab; label: string }[] = [
  { id: "deities", label: "Deities" },
  { id: "contracts", label: "Contracts" },
  { id: "agents", label: "Agents" },
];

/** A person the house knows, and the tab their word stands under. */
export interface KnownSender {
  /** Matched against a name as the house writes it. */
  name: string;
  tab: NotificationTab;
  /** The plain role line the row shows under the name. */
  role: string;
}

/**
 * THE HOUSE DIRECTORY for the inbox — the people whose
 * messages reach the Captain here, with the role the house
 * itself records for them: Violet (Agent 011, Finance),
 * Britt Britt (Agent 007, Head of Security), Khadija (his
 * daughter, the Academy), Sandra (his mother — family, her
 * Praise God page), Richard Davis (contract investor, his
 * shared page). Deities and the system need no entry: their
 * kinds resolve by rule 3.
 */
export const KNOWN_SENDERS: KnownSender[] = [
  { name: "Violet Hernandez", tab: "agents", role: "Agent 011 — Finance" },
  { name: "Violet", tab: "agents", role: "Agent 011 — Finance" },
  { name: "Britt Britt", tab: "agents", role: "Agent 007 — Head of Security" },
  { name: "Brittany", tab: "agents", role: "Agent 007 — Head of Security" },
  { name: "Khadija", tab: "agents", role: "Agent One — the Academy" },
  { name: "Sandra Hall", tab: "agents", role: "His mother — the Praise God page" },
  { name: "Sandra", tab: "agents", role: "His mother — the Praise God page" },
  { name: "Richard Davis", tab: "contracts", role: "Contract — hover drone project" },
  { name: "Richard", tab: "contracts", role: "Contract — hover drone project" },
];

/** The directory read: the longest name that matches wins,
 *  so "Violet Hernandez" beats a stray "Violet" elsewhere. */
export function knownSenderNamed(text: string): KnownSender | null {
  let best: KnownSender | null = null;
  for (const sender of KNOWN_SENDERS) {
    if (text.includes(sender.name) && (!best || sender.name.length > best.name.length)) {
      best = sender;
    }
  }
  return best;
}

/** Who sent this entry, as plainly as the records say: the
 *  source record's filer first, then a known name in the
 *  title, then the kind's own voice. */
export function notificationSender(
  entry: AnubisNotification,
  requestsById?: Map<string, SectionRequest>,
): { name: string; role: string } {
  const request = requestsById?.get(entry.sourceEventId);
  if (entry.kind === "request" && request) {
    const known = knownSenderNamed(request.fromName);
    return { name: request.fromName, role: known?.role ?? "From her own side of the house" };
  }
  const named = knownSenderNamed(entry.title) ?? knownSenderNamed(entry.text.slice(0, 120));
  if (named) return { name: named.name, role: named.role };
  switch (entry.kind) {
    case "capture":
      return { name: entry.cameraName || "Anubis", role: "Sector Watch capture" };
    case "suggestion":
      return { name: "Anubis", role: "His suggestion, from the record" };
    case "announcement":
      return { name: "The Captain's word", role: "Announcement, mirrored from the sending" };
    case "request":
      return { name: "A person of the house", role: "Filed from their own side" };
    default:
      return { name: "The house system", role: "System activity, from the core log" };
  }
}

/** The tab an entry stands under. Every entry lands in
 *  exactly one — see the resolution order in the header.
 *  A known PERSON named in the title decides for the kinds
 *  a person can send under (request, and the relay-written
 *  system/suggestion entries the feedback box and the shared
 *  pages produce); captures and announcements are the
 *  house's own records and stay under Deities whatever they
 *  mention — an announcement ABOUT Richard is still the
 *  Captain's word, not Richard's message. */
export function notificationTab(
  entry: AnubisNotification,
  requestsById?: Map<string, SectionRequest>,
): NotificationTab {
  const request = requestsById?.get(entry.sourceEventId);
  if (entry.kind === "request" && request) {
    return knownSenderNamed(request.fromName)?.tab ?? "agents";
  }
  if (entry.kind === "request" || entry.kind === "system" || entry.kind === "suggestion") {
    const named = knownSenderNamed(entry.title) ?? knownSenderNamed(entry.text.slice(0, 120));
    if (named) return named.tab;
  }
  if (entry.kind === "request") return "agents";
  return "deities";
}

/** The three piles, in tab order, every entry placed. */
export function categorizeNotifications(
  entries: AnubisNotification[],
  requestsById?: Map<string, SectionRequest>,
): Record<NotificationTab, AnubisNotification[]> {
  const piles: Record<NotificationTab, AnubisNotification[]> = {
    deities: [],
    contracts: [],
    agents: [],
  };
  for (const entry of entries) piles[notificationTab(entry, requestsById)].push(entry);
  return piles;
}
