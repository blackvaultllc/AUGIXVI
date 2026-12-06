/**
 * CASE ROOM — owner-only endpoints (owner order 2026-12-06).
 *
 * The case room is the most private room in the house: every
 * endpoint re-verifies the operator session
 * (verifySupabaseOperatorSession — the registry's owner check, the
 * same wall as core memory and the vault) before a single byte is
 * read or written. That check authorizes the owner alone: a claimed
 * registry seat that is not the owner is refused, and every other
 * caller — agent, client, learner, or no session at all — gets the
 * same closed shape an empty room would give, with nothing in it.
 * The room has no route and no public surface; these functions are
 * its only door, and they open only for him.
 *
 * Where the store does not exist (the Cloudflare Worker — no local
 * filesystem), the view says available:false, writes refuse, and
 * nothing pretends to persist. The case files live on the home
 * core, beside the core memory and the vault.
 */
import { createServerFn } from "@tanstack/react-start";
import { verifySupabaseOperatorSession } from "./operatorAuth.server";
import {
  base64ByteLength,
  isValidBase64,
  isValidTimelineDate,
  sanitizeDocumentName,
  sanitizeMimeType,
  sortTimeline,
  CASE_DOCUMENT_MAX_BYTES,
  CASE_NOTES_MAX,
  CASE_TIMELINE_TEXT_MAX,
  type CaseDocumentMeta,
  type CaseTimelineEntry,
} from "./caseRoom";
import { getCaseRoomStore } from "./caseRoomStore.server";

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

async function authorize(
  accessToken: string,
): Promise<{ configured: boolean; authorized: boolean }> {
  const verification = await verifySupabaseOperatorSession({ data: { accessToken } });
  return { configured: verification.configured, authorized: verification.authorized };
}

export interface CaseRoomView {
  configured: boolean;
  authorized: boolean;
  /** False where the case store does not exist (e.g. the Worker). */
  available: boolean;
  documents: CaseDocumentMeta[];
  /** Timeline in order — the day each entry is about, oldest first. */
  timeline: CaseTimelineEntry[];
  notes: string;
  notesUpdatedAt: string | null;
}

const CLOSED_VIEW: CaseRoomView = {
  configured: false,
  authorized: false,
  available: false,
  documents: [],
  timeline: [],
  notes: "",
  notesUpdatedAt: null,
};

function viewOf(
  auth: { configured: boolean; authorized: boolean },
  room: {
    documents: CaseDocumentMeta[];
    timeline: CaseTimelineEntry[];
    notes: string;
    notesUpdatedAt: string | null;
  } | null,
): CaseRoomView {
  if (!auth.authorized) return { ...CLOSED_VIEW, configured: auth.configured };
  if (!room) return { ...CLOSED_VIEW, configured: true, authorized: true };
  return {
    configured: true,
    authorized: true,
    available: true,
    documents: room.documents,
    timeline: sortTimeline(room.timeline),
    notes: room.notes,
    notesUpdatedAt: room.notesUpdatedAt,
  };
}

export const getCaseRoom = createServerFn({ method: "POST" })
  .validator((input: unknown): TokenInput => {
    if (!isTokenInput(input)) throw new Error("Invalid case room request.");
    return input;
  })
  .handler(async ({ data }): Promise<CaseRoomView> => {
    const auth = await authorize(data.accessToken);
    if (!auth.authorized) return viewOf(auth, null);
    const store = await getCaseRoomStore();
    if (!store) return viewOf(auth, null);
    return viewOf(auth, await store.readRoom());
  });

export type UploadCaseDocumentInput = TokenInput & {
  name: string;
  mimeType: string;
  dataBase64: string;
};

export interface UploadCaseDocumentView {
  configured: boolean;
  authorized: boolean;
  available: boolean;
  uploaded: boolean;
  document: CaseDocumentMeta | null;
  documents: CaseDocumentMeta[];
}

export const uploadCaseDocument = createServerFn({ method: "POST" })
  .validator((input: unknown): UploadCaseDocumentInput => {
    if (!isTokenInput(input)) throw new Error("Invalid case document upload.");
    const d = input as UploadCaseDocumentInput;
    if (
      typeof d.name !== "string" ||
      typeof d.mimeType !== "string" ||
      !isValidBase64(d.dataBase64) ||
      base64ByteLength(d.dataBase64) > CASE_DOCUMENT_MAX_BYTES
    ) {
      throw new Error("Invalid case document upload.");
    }
    return {
      accessToken: d.accessToken,
      name: d.name,
      mimeType: d.mimeType,
      dataBase64: d.dataBase64,
    };
  })
  .handler(async ({ data }): Promise<UploadCaseDocumentView> => {
    const closed: UploadCaseDocumentView = {
      configured: false,
      authorized: false,
      available: false,
      uploaded: false,
      document: null,
      documents: [],
    };
    const auth = await authorize(data.accessToken);
    if (!auth.authorized) return { ...closed, configured: auth.configured };
    const store = await getCaseRoomStore();
    if (!store) return { ...closed, configured: true, authorized: true };
    const bytes = Buffer.from(data.dataBase64, "base64");
    if (bytes.byteLength > CASE_DOCUMENT_MAX_BYTES) {
      return { ...closed, configured: true, authorized: true, available: true };
    }
    const meta: CaseDocumentMeta = {
      id: crypto.randomUUID(),
      name: sanitizeDocumentName(data.name),
      mimeType: sanitizeMimeType(data.mimeType),
      sizeBytes: bytes.byteLength,
      addedAt: new Date().toISOString(),
    };
    const room = await store.addDocument(meta, bytes);
    return {
      configured: true,
      authorized: true,
      available: true,
      uploaded: true,
      document: meta,
      documents: room.documents,
    };
  });

export type CaseDocumentIdInput = TokenInput & { documentId: string };

function isDocumentIdInput(input: unknown): input is CaseDocumentIdInput {
  return (
    isTokenInput(input) &&
    typeof (input as CaseDocumentIdInput).documentId === "string" &&
    (input as CaseDocumentIdInput).documentId.length > 0 &&
    (input as CaseDocumentIdInput).documentId.length <= 80
  );
}

export interface DownloadCaseDocumentView {
  configured: boolean;
  authorized: boolean;
  available: boolean;
  found: boolean;
  name: string | null;
  mimeType: string | null;
  dataBase64: string | null;
}

export const downloadCaseDocument = createServerFn({ method: "POST" })
  .validator((input: unknown): CaseDocumentIdInput => {
    if (!isDocumentIdInput(input)) throw new Error("Invalid case document request.");
    return input;
  })
  .handler(async ({ data }): Promise<DownloadCaseDocumentView> => {
    const closed: DownloadCaseDocumentView = {
      configured: false,
      authorized: false,
      available: false,
      found: false,
      name: null,
      mimeType: null,
      dataBase64: null,
    };
    const auth = await authorize(data.accessToken);
    if (!auth.authorized) return { ...closed, configured: auth.configured };
    const store = await getCaseRoomStore();
    if (!store) return { ...closed, configured: true, authorized: true };
    const room = await store.readRoom();
    const meta = room.documents.find((d) => d.id === data.documentId) ?? null;
    const bytes = meta ? await store.readDocumentBytes(data.documentId) : null;
    if (!meta || !bytes) {
      return { ...closed, configured: true, authorized: true, available: true };
    }
    return {
      configured: true,
      authorized: true,
      available: true,
      found: true,
      name: meta.name,
      mimeType: meta.mimeType,
      dataBase64: Buffer.from(bytes).toString("base64"),
    };
  });

export interface DeleteCaseDocumentView {
  configured: boolean;
  authorized: boolean;
  available: boolean;
  deleted: boolean;
  documents: CaseDocumentMeta[];
}

export const deleteCaseDocument = createServerFn({ method: "POST" })
  .validator((input: unknown): CaseDocumentIdInput => {
    if (!isDocumentIdInput(input)) throw new Error("Invalid case document request.");
    return input;
  })
  .handler(async ({ data }): Promise<DeleteCaseDocumentView> => {
    const closed: DeleteCaseDocumentView = {
      configured: false,
      authorized: false,
      available: false,
      deleted: false,
      documents: [],
    };
    const auth = await authorize(data.accessToken);
    if (!auth.authorized) return { ...closed, configured: auth.configured };
    const store = await getCaseRoomStore();
    if (!store) return { ...closed, configured: true, authorized: true };
    const { room, deleted } = await store.deleteDocument(data.documentId);
    return {
      configured: true,
      authorized: true,
      available: true,
      deleted,
      documents: room.documents,
    };
  });

export type AddCaseTimelineInput = TokenInput & { date: string; text: string };

export interface AddCaseTimelineView {
  configured: boolean;
  authorized: boolean;
  available: boolean;
  added: boolean;
  entry: CaseTimelineEntry | null;
  timeline: CaseTimelineEntry[];
}

export const addCaseTimelineEntry = createServerFn({ method: "POST" })
  .validator((input: unknown): AddCaseTimelineInput => {
    if (!isTokenInput(input)) throw new Error("Invalid case timeline request.");
    const d = input as AddCaseTimelineInput;
    if (!isValidTimelineDate(d.date) || typeof d.text !== "string") {
      throw new Error("Invalid case timeline request.");
    }
    const text = d.text.trim().slice(0, CASE_TIMELINE_TEXT_MAX);
    if (!text) throw new Error("Invalid case timeline request.");
    return { accessToken: d.accessToken, date: d.date, text };
  })
  .handler(async ({ data }): Promise<AddCaseTimelineView> => {
    const closed: AddCaseTimelineView = {
      configured: false,
      authorized: false,
      available: false,
      added: false,
      entry: null,
      timeline: [],
    };
    const auth = await authorize(data.accessToken);
    if (!auth.authorized) return { ...closed, configured: auth.configured };
    const store = await getCaseRoomStore();
    if (!store) return { ...closed, configured: true, authorized: true };
    const entry: CaseTimelineEntry = {
      id: crypto.randomUUID(),
      date: data.date,
      text: data.text,
      addedAt: new Date().toISOString(),
    };
    const room = await store.addTimelineEntry(entry);
    return {
      configured: true,
      authorized: true,
      available: true,
      added: true,
      entry,
      timeline: sortTimeline(room.timeline),
    };
  });

export type CaseEntryIdInput = TokenInput & { entryId: string };

export interface DeleteCaseTimelineView {
  configured: boolean;
  authorized: boolean;
  available: boolean;
  deleted: boolean;
  timeline: CaseTimelineEntry[];
}

export const deleteCaseTimelineEntry = createServerFn({ method: "POST" })
  .validator((input: unknown): CaseEntryIdInput => {
    if (!isTokenInput(input)) throw new Error("Invalid case timeline request.");
    const d = input as CaseEntryIdInput;
    if (typeof d.entryId !== "string" || d.entryId.length === 0 || d.entryId.length > 80) {
      throw new Error("Invalid case timeline request.");
    }
    return { accessToken: d.accessToken, entryId: d.entryId };
  })
  .handler(async ({ data }): Promise<DeleteCaseTimelineView> => {
    const closed: DeleteCaseTimelineView = {
      configured: false,
      authorized: false,
      available: false,
      deleted: false,
      timeline: [],
    };
    const auth = await authorize(data.accessToken);
    if (!auth.authorized) return { ...closed, configured: auth.configured };
    const store = await getCaseRoomStore();
    if (!store) return { ...closed, configured: true, authorized: true };
    const { room, deleted } = await store.deleteTimelineEntry(data.entryId);
    return {
      configured: true,
      authorized: true,
      available: true,
      deleted,
      timeline: sortTimeline(room.timeline),
    };
  });

export type SaveCaseNotesInput = TokenInput & { notes: string };

export interface SaveCaseNotesView {
  configured: boolean;
  authorized: boolean;
  available: boolean;
  saved: boolean;
  notesUpdatedAt: string | null;
}

export const saveCaseNotes = createServerFn({ method: "POST" })
  .validator((input: unknown): SaveCaseNotesInput => {
    if (!isTokenInput(input)) throw new Error("Invalid case notes request.");
    const d = input as SaveCaseNotesInput;
    if (typeof d.notes !== "string") throw new Error("Invalid case notes request.");
    return { accessToken: d.accessToken, notes: d.notes.slice(0, CASE_NOTES_MAX) };
  })
  .handler(async ({ data }): Promise<SaveCaseNotesView> => {
    const closed: SaveCaseNotesView = {
      configured: false,
      authorized: false,
      available: false,
      saved: false,
      notesUpdatedAt: null,
    };
    const auth = await authorize(data.accessToken);
    if (!auth.authorized) return { ...closed, configured: auth.configured };
    const store = await getCaseRoomStore();
    if (!store) return { ...closed, configured: true, authorized: true };
    const at = new Date().toISOString();
    const room = await store.saveNotes(data.notes, at);
    return {
      configured: true,
      authorized: true,
      available: true,
      saved: true,
      notesUpdatedAt: room.notesUpdatedAt,
    };
  });
