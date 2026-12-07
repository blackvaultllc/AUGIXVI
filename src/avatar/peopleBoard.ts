/**
 * THE PEOPLE BOARD — HIS CEREBRO, LAWFUL FORM (owner order
 * 2026-12-07, Part G-2): inside the Office, a board of HIS
 * people only — his agents and his contract users — each
 * with a status and a last contact, fed by the construct's
 * own notification records (Part C: the inbox entries, the
 * section requests behind them, and his replies). No one
 * outside his organization appears on it. There is NO
 * location tracking of anyone, ever: status and last
 * contact only, from what his own inbox already holds. A
 * person with no record stands as "No contact on record" —
 * present because they are his, silent because the record
 * is. Nothing is invented.
 */
import {
  knownSenderNamed,
  notificationSender,
  type NotificationTab,
} from "./notificationCategories";
import type { AnubisNotification } from "./cameras/anubisInbox";
import type { SectionRequest } from "./sectionRequests";

export interface BoardPerson {
  name: string;
  role: string;
  tab: NotificationTab;
}

/** The canonical board — one row per person, aliases folded. */
export const BOARD_PEOPLE: readonly BoardPerson[] = [
  { name: "Violet Hernandez", role: "Agent 011 — Finance", tab: "agents" },
  { name: "Britt Britt", role: "Agent 007 — Head of Security", tab: "agents" },
  { name: "Khadija", role: "Agent One — the Academy", tab: "agents" },
  { name: "Sandra Hall", role: "His mother — the Praise God page", tab: "agents" },
  { name: "Richard Davis", role: "Contract — hover drone project", tab: "contracts" },
];

export interface PeopleBoardPerson extends BoardPerson {
  /** The newest inbox time touching this person, or null. */
  lastContactAt: string | null;
  /** Unread entries from this person. */
  unread: number;
  /** Entries on record from this person. */
  total: number;
  /** The board's plain status line for this person. */
  status: string;
}

export function peopleBoardStatus(person: {
  total: number;
  unread: number;
  lastContactAt: string | null;
}): string {
  if (person.total === 0 || !person.lastContactAt) return "No contact on record";
  if (person.unread > 0)
    return `${person.unread} unread — last contact ${person.lastContactAt.slice(0, 10)}`;
  return `Last contact ${person.lastContactAt.slice(0, 10)}`;
}

/** The canonical person a sender name belongs to, or null —
 *  a sender outside his organization never reaches the board. */
export function canonicalPerson(senderName: string): BoardPerson | null {
  const known = knownSenderNamed(senderName);
  if (!known) return null;
  return BOARD_PEOPLE.find((person) => person.role === known.role) ?? null;
}

export function buildPeopleBoard(input: {
  entries: readonly AnubisNotification[];
  requests: readonly SectionRequest[];
  replies: readonly { entryId: string; at: number }[];
}): PeopleBoardPerson[] {
  const requestsById = new Map(input.requests.map((r) => [r.id, r]));
  const rows = new Map<string, PeopleBoardPerson>();
  for (const person of BOARD_PEOPLE) {
    rows.set(person.name, { ...person, lastContactAt: null, unread: 0, total: 0, status: "" });
  }
  const senderOf = (entry: AnubisNotification) =>
    canonicalPerson(notificationSender(entry, requestsById).name);
  for (const entry of input.entries) {
    const person = senderOf(entry);
    if (!person) continue;
    const row = rows.get(person.name)!;
    row.total += 1;
    if (!entry.read) row.unread += 1;
    const at = new Date(entry.at).toISOString();
    if (!row.lastContactAt || at > row.lastContactAt) row.lastContactAt = at;
  }
  // His replies count as contact with the entry's sender.
  const entryById = new Map(input.entries.map((e) => [e.id, e]));
  for (const reply of input.replies) {
    const entry = entryById.get(reply.entryId);
    if (!entry) continue;
    const person = senderOf(entry);
    if (!person) continue;
    const row = rows.get(person.name)!;
    const at = new Date(reply.at).toISOString();
    if (!row.lastContactAt || at > row.lastContactAt) row.lastContactAt = at;
  }
  return [...rows.values()]
    .map((row) => ({ ...row, status: peopleBoardStatus(row) }))
    .sort((a, b) => {
      if (b.unread !== a.unread) return b.unread - a.unread;
      const byTime = (b.lastContactAt ?? "").localeCompare(a.lastContactAt ?? "");
      return byTime !== 0 ? byTime : a.name.localeCompare(b.name);
    });
}
