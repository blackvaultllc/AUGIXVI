/**
 * THE CONSTRUCT SEARCH ENDPOINTS (owner orders 2026-12-07,
 * Part G): unified search (G-1), the People Board (G-2), and
 * the startup line (G-4) — operator-verified like the
 * Captain's Deck and the Case Room. The stores live on the
 * home core; where a store does not exist on this copy, the
 * answer names the room unavailable — the search never
 * invents a hit and the board never invents a contact
 * (bridge law, unchanged).
 */
import { createServerFn } from "@tanstack/react-start";
import { verifySupabaseOperatorSession } from "./operatorAuth.server";
import { readCoreRecords } from "./coreMemoryStore.server";
import { getCaseRoomStore } from "./caseRoomStore.server";
import { getNotificationsStore } from "./notificationsStore.server";
import { getSectionRequestsStore } from "./sectionRequestsStore.server";
import { getNotificationRepliesStore } from "./notificationRepliesStore.server";
import { getPropertyFeedStore } from "./propertyFeedStore.server";
import { readAugieEvents } from "./eventsLog.server";
import { notificationTab } from "./notificationCategories";
import {
  buildUnifiedResult,
  type SearchRecord,
  type SearchSourceRoom,
  type UnifiedSearchResult,
} from "./unifiedSearch";
import { buildPeopleBoard, type PeopleBoardPerson } from "./peopleBoard";
import { composeStartupLine } from "./startupLine";
import { CONSTRUCT_KNOWLEDGE } from "./constructKnowledge";
import { FOUNDATIONAL_KNOWLEDGE } from "./foundationalKnowledge";
import { defenseSearchRecords } from "./defenseRegister.server";
import { confidenceLabel } from "./confidence";

type TokenInput = { accessToken: string };

function isTokenInput(input: unknown): input is TokenInput {
  return (
    typeof input === "object" &&
    input !== null &&
    "accessToken" in input &&
    typeof (input as TokenInput).accessToken === "string" &&
    (input as TokenInput).accessToken.length > 0 &&
    (input as TokenInput).accessToken.length <= 16_384
  );
}

async function authorized(accessToken: string): Promise<boolean> {
  const verification = await verifySupabaseOperatorSession({ data: { accessToken } });
  return verification.authorized;
}

const ALL_ROOMS: SearchSourceRoom[] = [
  "Core memory",
  "Conversations & decisions",
  "The Ledger",
  "Case Room",
  "Patrol & invoices",
  "Notifications",
];

/* ---------------- G-1: unified search ---------------- */

export type SearchView = { authorized: boolean } & UnifiedSearchResult;

export const searchConstruct = createServerFn({ method: "POST" })
  .validator((input: unknown): TokenInput & { query: string } => {
    if (!isTokenInput(input)) throw new Error("Invalid search request.");
    const query = (input as { query?: unknown }).query;
    if (typeof query !== "string" || query.length === 0 || query.length > 300)
      throw new Error("Invalid search query.");
    return { accessToken: (input as TokenInput).accessToken, query };
  })
  .handler(async ({ data }): Promise<SearchView> => {
    if (!(await authorized(data.accessToken))) {
      return { authorized: false, hits: [], searchedRooms: [], unavailableRooms: [...ALL_ROOMS] };
    }
    const records: SearchRecord[] = [];
    const searched: SearchSourceRoom[] = [];
    const unavailable: SearchSourceRoom[] = [];

    // Core memory: facts stand as Core memory; exchanges are
    // the conversations & decisions record (the LYLA recall
    // source — what was said and decided, with dates).
    const core = await readCoreRecords(data.accessToken).catch(() => null);
    if (core === null || !core.available) {
      unavailable.push("Core memory", "Conversations & decisions");
    } else {
      searched.push("Core memory", "Conversations & decisions");
      for (const record of core.records) {
        if (record.kind === "fact") {
          records.push({
            room: "Core memory",
            title: record.content.slice(0, 120),
            text: record.content,
            at: record.at,
            label: confidenceLabel(record),
          });
        } else {
          records.push({
            room: "Conversations & decisions",
            title: record.question.slice(0, 120),
            text: `${record.question} ${record.answer}`,
            at: record.at,
            label: confidenceLabel(record),
          });
        }
      }
    }

    // Owner-taught knowledge (2026-12-07): held in the repo,
    // so BOTH copies carry it identically, class-tagged as
    // his teaching — it stands with core memory in the pull.
    for (const entry of CONSTRUCT_KNOWLEDGE) {
      records.push({
        room: "Core memory",
        title: entry.title,
        text: entry.text,
        at: "2026-12-07T06:20:00.000Z",
        label: `PROVEN — ${entry.memoryClass}`,
      });
    }

    // Montu's register — the defense knowledge (owner order
    // 2026-12-09): every major incident on record with the
    // prevention that answers it, plus the agentic-framework
    // profiles. Live file where one is mounted beside the app,
    // the generated snapshot everywhere else — it stands with
    // core memory in the pull, labeled as Montu's.
    records.push(...(await defenseSearchRecords().catch(() => [])));

    // Foundational knowledge — the old books (owner order
    // 2026-12-07, the tripling): classic-source reasoning
    // held in the repo beside the owner's teachings, labeled
    // as what it is — the library, never his teaching.
    for (const entry of FOUNDATIONAL_KNOWLEDGE) {
      records.push({
        room: "Core memory",
        title: entry.title,
        text: `${entry.text} Source: ${entry.source}. Strengthens: ${entry.strengthens}.`,
        at: "2026-12-07T12:20:00.000Z",
        label: `${entry.grade} — classic-source reasoning`,
      });
    }

    // The Ledger: the construct's event ledger.
    const events = await readAugieEvents().catch(() => null);
    if (events === null) unavailable.push("The Ledger");
    else {
      searched.push("The Ledger");
      for (const event of events) {
        records.push({
          room: "The Ledger",
          title: event.summary.slice(0, 120),
          text: `${event.summary} ${event.detail ?? ""}`,
          at: event.at,
        });
      }
    }

    // The Case Room: documents, timeline, notes.
    const caseStore = await getCaseRoomStore().catch(() => null);
    if (!caseStore) unavailable.push("Case Room");
    else {
      searched.push("Case Room");
      const room = await caseStore.readRoom();
      for (const doc of room.documents) {
        records.push({
          room: "Case Room",
          title: doc.name,
          text: `${doc.name} ${doc.mimeType}`,
          at: doc.addedAt ?? null,
        });
      }
      for (const entry of room.timeline) {
        records.push({
          room: "Case Room",
          title: entry.text.slice(0, 120),
          text: entry.text,
          at: entry.addedAt ?? entry.date ?? null,
        });
      }
      if (room.notes) {
        records.push({ room: "Case Room", title: "Case notes", text: room.notes, at: room.notesUpdatedAt });
      }
    }

    // Patrol & invoices: the property feed.
    const feedStore = await getPropertyFeedStore().catch(() => null);
    if (!feedStore) unavailable.push("Patrol & invoices");
    else {
      searched.push("Patrol & invoices");
      const feed = await feedStore.read();
      for (const entry of feed.entries) {
        const title = `${entry.cameraName} — ${entry.kind}`;
        records.push({
          room: "Patrol & invoices",
          title,
          text: `${title} ${entry.reasoning ?? ""}`,
          at: new Date(entry.at).toISOString(),
        });
      }
    }

    // Notifications: the Anubis inbox.
    const inboxStore = await getNotificationsStore().catch(() => null);
    if (!inboxStore) unavailable.push("Notifications");
    else {
      searched.push("Notifications");
      const file = await inboxStore.read();
      for (const entry of file.entries) {
        records.push({
          room: "Notifications",
          title: entry.title,
          text: `${entry.title} ${entry.text}`,
          at: new Date(entry.at).toISOString(),
        });
      }
    }

    return { authorized: true, ...buildUnifiedResult(records, data.query, searched, unavailable) };
  });

/* ---------------- G-2: the People Board ---------------- */

export interface PeopleBoardView {
  authorized: boolean;
  storageAvailable: boolean;
  people: PeopleBoardPerson[];
}

export const getPeopleBoard = createServerFn({ method: "POST" })
  .validator((input: unknown): TokenInput => {
    if (!isTokenInput(input)) throw new Error("Invalid people board request.");
    return input;
  })
  .handler(async ({ data }): Promise<PeopleBoardView> => {
    if (!(await authorized(data.accessToken))) {
      return { authorized: false, storageAvailable: false, people: [] };
    }
    const inboxStore = await getNotificationsStore().catch(() => null);
    if (!inboxStore) return { authorized: true, storageAvailable: false, people: [] };
    const requestsStore = await getSectionRequestsStore().catch(() => null);
    const repliesStore = await getNotificationRepliesStore().catch(() => null);
    const inbox = await inboxStore.read();
    const requests = requestsStore ? (await requestsStore.read()).requests : [];
    const replies = repliesStore ? (await repliesStore.read()).replies : [];
    return {
      authorized: true,
      storageAvailable: true,
      people: buildPeopleBoard({ entries: inbox.entries, requests, replies }),
    };
  });

/* ---------------- G-4: the startup line ---------------- */

export interface StartupLineView {
  authorized: boolean;
  line: string | null;
}

/** The brain first in the standing order that can answer on
 *  THIS copy: a configured cloud key in order, else the home
 *  Ollama where it answers, else the simulated stand-in —
 *  named as what it is. */
async function brainOnDuty(): Promise<string> {
  const env = process.env;
  if (env["GROQ_API_KEY"]) return "Groq";
  if (env["GEMINI_API_KEY"] || env["GOOGLE_API_KEY"]) return "Gemini";
  if (env["OPENROUTER_API_KEY"]) return "OpenRouter";
  if (env["MISTRAL_API_KEY"]) return "Mistral";
  if (env["NVIDIA_API_KEY"]) return "NVIDIA";
  try {
    const res = await fetch("http://127.0.0.1:11434/api/version", {
      signal: AbortSignal.timeout(2500),
    });
    if (res.ok) return "Ollama at home";
  } catch {
    // No home brain answers here — the stand-in is named below.
  }
  return "The simulated stand-in";
}

export const getStartupLine = createServerFn({ method: "POST" })
  .validator((input: unknown): TokenInput => {
    if (!isTokenInput(input)) throw new Error("Invalid startup line request.");
    return input;
  })
  .handler(async ({ data }): Promise<StartupLineView> => {
    if (!(await authorized(data.accessToken))) return { authorized: false, line: null };
    let unreadDeities = 0;
    let unreadContracts = 0;
    let unreadAgents = 0;
    const inboxStore = await getNotificationsStore().catch(() => null);
    if (inboxStore) {
      const requestsStore = await getSectionRequestsStore().catch(() => null);
      const requestsById = requestsStore
        ? new Map((await requestsStore.read()).requests.map((r) => [r.id, r]))
        : undefined;
      const file = await inboxStore.read();
      for (const entry of file.entries) {
        if (entry.read) continue;
        const tab = notificationTab(entry, requestsById);
        if (tab === "deities") unreadDeities += 1;
        else if (tab === "contracts") unreadContracts += 1;
        else unreadAgents += 1;
      }
    }
    const line = composeStartupLine({
      unreadDeities,
      unreadContracts,
      unreadAgents,
      brainOnDuty: await brainOnDuty(),
      sectorStatus: null,
    });
    return { authorized: true, line };
  });
