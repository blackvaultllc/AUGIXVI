/**
 * CASE ROOM — pure record shapes and validation (owner order
 * 2026-12-06: a very private room in his office for his custody
 * case — documents, a timeline, notes).
 *
 * This module is plain data law only: what a document entry, a
 * timeline entry, and the room file look like; how names are
 * cleaned before they are ever shown or stored; the size caps.
 * No storage, no server, no names of any person — the room is
 * built empty and he fills it himself.
 */

export interface CaseDocumentMeta {
  id: string;
  /** The file name he gave it, cleaned for display and storage. */
  name: string;
  mimeType: string;
  sizeBytes: number;
  /** ISO timestamp of the upload. */
  addedAt: string;
}

export interface CaseTimelineEntry {
  id: string;
  /** The day the entry is about, YYYY-MM-DD. */
  date: string;
  text: string;
  /** ISO timestamp of when he wrote the entry. */
  addedAt: string;
}

export interface CaseRoomFile {
  version: 1;
  documents: CaseDocumentMeta[];
  timeline: CaseTimelineEntry[];
  notes: string;
  notesUpdatedAt: string | null;
}

/** One uploaded file may be at most this large (decoded bytes). */
export const CASE_DOCUMENT_MAX_BYTES = 10 * 1024 * 1024;
/** Base64 inflates by ~4/3 — the wire cap that matches the byte cap. */
export const CASE_DOCUMENT_BASE64_MAX_CHARS = Math.ceil(CASE_DOCUMENT_MAX_BYTES / 3) * 4 + 4;
export const CASE_DOCUMENT_NAME_MAX = 200;
export const CASE_DOCUMENT_MIME_MAX = 120;
export const CASE_DOCUMENTS_MAX = 500;
export const CASE_TIMELINE_TEXT_MAX = 2_000;
export const CASE_TIMELINE_MAX = 1_000;
export const CASE_NOTES_MAX = 100_000;

export function emptyCaseRoomFile(): CaseRoomFile {
  return { version: 1, documents: [], timeline: [], notes: "", notesUpdatedAt: null };
}

/**
 * Clean a file name for the record: no path separators, no control
 * characters, no leading dots — what he called it, made safe to
 * show and to keep. Falls back to a plain word when nothing usable
 * survives.
 */
export function sanitizeDocumentName(raw: unknown): string {
  if (typeof raw !== "string") return "document";
  const withoutControls = [...raw].filter((ch) => {
    const code = ch.charCodeAt(0);
    return code > 0x1f && code !== 0x7f;
  });
  const cleaned = withoutControls
    .join("")
    .replace(/[/\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/(^|\s)\.{1,2}(?=\s|$)/g, " ")
    .replace(/^\.+/, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, CASE_DOCUMENT_NAME_MAX);
  return cleaned || "document";
}

export function sanitizeMimeType(raw: unknown): string {
  if (typeof raw !== "string") return "application/octet-stream";
  const cleaned = raw.trim().slice(0, CASE_DOCUMENT_MIME_MAX);
  return /^[a-z0-9][a-z0-9!#$&^_.+-]*\/[a-z0-9][a-z0-9!#$&^_.+-]*$/i.test(cleaned)
    ? cleaned.toLowerCase()
    : "application/octet-stream";
}

/** A real calendar day in YYYY-MM-DD form — the timeline's dates. */
export function isValidTimelineDate(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

/** Decoded byte length of a base64 string, without decoding it. */
export function base64ByteLength(data: string): number {
  const padding = data.endsWith("==") ? 2 : data.endsWith("=") ? 1 : 0;
  return Math.floor((data.length * 3) / 4) - padding;
}

export function isValidBase64(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= CASE_DOCUMENT_BASE64_MAX_CHARS &&
    /^[A-Za-z0-9+/]*={0,2}$/.test(value) &&
    value.length % 4 === 0
  );
}

/** Timeline in order: by the day each entry is about, then by when it was written. */
export function sortTimeline(entries: CaseTimelineEntry[]): CaseTimelineEntry[] {
  return [...entries].sort((a, b) =>
    a.date === b.date ? (a.addedAt < b.addedAt ? -1 : 1) : a.date < b.date ? -1 : 1,
  );
}

function parseDocumentMeta(value: unknown): CaseDocumentMeta | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Record<string, unknown>;
  if (
    typeof record["id"] !== "string" ||
    typeof record["name"] !== "string" ||
    typeof record["mimeType"] !== "string" ||
    typeof record["sizeBytes"] !== "number" ||
    typeof record["addedAt"] !== "string"
  ) {
    return null;
  }
  return {
    id: record["id"],
    name: record["name"],
    mimeType: record["mimeType"],
    sizeBytes: record["sizeBytes"],
    addedAt: record["addedAt"],
  };
}

function parseTimelineEntry(value: unknown): CaseTimelineEntry | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Record<string, unknown>;
  if (
    typeof record["id"] !== "string" ||
    !isValidTimelineDate(record["date"]) ||
    typeof record["text"] !== "string" ||
    typeof record["addedAt"] !== "string"
  ) {
    return null;
  }
  return {
    id: record["id"],
    date: record["date"],
    text: record["text"],
    addedAt: record["addedAt"],
  };
}

/**
 * Read the room file the way the vault reads its own: a malformed
 * or foreign file reads as an empty room rather than crashing —
 * the next save rewrites it clean.
 */
export function parseCaseRoomFile(raw: string): CaseRoomFile {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return emptyCaseRoomFile();
    const record = parsed as Record<string, unknown>;
    const documents = Array.isArray(record["documents"])
      ? record["documents"]
          .map(parseDocumentMeta)
          .filter((d): d is CaseDocumentMeta => d !== null)
          .slice(0, CASE_DOCUMENTS_MAX)
      : [];
    const timeline = Array.isArray(record["timeline"])
      ? record["timeline"]
          .map(parseTimelineEntry)
          .filter((e): e is CaseTimelineEntry => e !== null)
          .slice(0, CASE_TIMELINE_MAX)
      : [];
    return {
      version: 1,
      documents,
      timeline,
      notes: typeof record["notes"] === "string" ? record["notes"].slice(0, CASE_NOTES_MAX) : "",
      notesUpdatedAt:
        typeof record["notesUpdatedAt"] === "string" ? record["notesUpdatedAt"] : null,
    };
  } catch {
    return emptyCaseRoomFile();
  }
}

export function serializeCaseRoomFile(file: CaseRoomFile): string {
  return `${JSON.stringify(file, null, 2)}\n`;
}

/** "12 KB" / "3.4 MB" — the size shown beside a document's name. */
export function formatCaseBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
