/**
 * CASE ROOM STORE — node-only, server-side.
 *
 * The case room's memory, kept with the operator's other protected
 * local state (~/.local/share/augie/): one JSON index (case-room.json
 * — document entries, timeline entries, notes) and the uploaded
 * files themselves under case-files/, named by document id only —
 * the names he gave them live in the index, never on the filesystem.
 *
 * Mutations are read-modify-write serialized on a promise chain,
 * the vault's pattern, so two calls landing together cannot
 * interleave or lose an update. A malformed index reads as an
 * empty room rather than crashing; the next save rewrites it clean.
 *
 * This is a LOCAL core feature, exactly like core memory and the
 * vault. Where there is no node filesystem (the Cloudflare Worker
 * build), the store is unavailable and the room reports so honestly
 * — nothing is faked or kept in memory there. The case files live
 * on the home core; the online copy reaches them only when the
 * bridge home carries it there.
 */
import {
  emptyCaseRoomFile,
  parseCaseRoomFile,
  serializeCaseRoomFile,
  CASE_DOCUMENTS_MAX,
  CASE_TIMELINE_MAX,
  type CaseDocumentMeta,
  type CaseRoomFile,
  type CaseTimelineEntry,
} from "./caseRoom";

type CaseRoomFs = typeof import("node:fs/promises");

export interface CaseRoomStore {
  readRoom(): Promise<CaseRoomFile>;
  addDocument(meta: CaseDocumentMeta, bytes: Uint8Array): Promise<CaseRoomFile>;
  readDocumentBytes(id: string): Promise<Uint8Array | null>;
  deleteDocument(id: string): Promise<{ room: CaseRoomFile; deleted: boolean }>;
  addTimelineEntry(entry: CaseTimelineEntry): Promise<CaseRoomFile>;
  deleteTimelineEntry(id: string): Promise<{ room: CaseRoomFile; deleted: boolean }>;
  saveNotes(notes: string, at: string): Promise<CaseRoomFile>;
}

/** Document ids are server-minted UUIDs; nothing else may name a file. */
const DOCUMENT_ID_PATTERN = /^[A-Za-z0-9-]{1,80}$/;

class FileCaseRoomStore implements CaseRoomStore {
  private tail: Promise<void> = Promise.resolve();

  constructor(
    private readonly fs: CaseRoomFs,
    private readonly indexPath: string,
    private readonly filesDir: string,
  ) {}

  private async readFile(): Promise<CaseRoomFile> {
    try {
      return parseCaseRoomFile(await this.fs.readFile(this.indexPath, "utf8"));
    } catch {
      return emptyCaseRoomFile();
    }
  }

  private mutate<T>(
    fn: (file: CaseRoomFile) => Promise<{ file: CaseRoomFile; result: T }>,
  ): Promise<T> {
    const run = async (): Promise<T> => {
      const current = await this.readFile();
      const { file, result } = await fn(current);
      await this.fs.writeFile(this.indexPath, serializeCaseRoomFile(file), "utf8");
      return result;
    };
    const result = this.tail.then(run);
    this.tail = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  async readRoom(): Promise<CaseRoomFile> {
    return this.readFile();
  }

  async addDocument(meta: CaseDocumentMeta, bytes: Uint8Array): Promise<CaseRoomFile> {
    return this.mutate(async (file) => {
      await this.fs.writeFile(`${this.filesDir}/${meta.id}`, bytes);
      const documents = [meta, ...file.documents.filter((d) => d.id !== meta.id)].slice(
        0,
        CASE_DOCUMENTS_MAX,
      );
      return { file: { ...file, documents }, result: { ...file, documents } };
    });
  }

  async readDocumentBytes(id: string): Promise<Uint8Array | null> {
    if (!DOCUMENT_ID_PATTERN.test(id)) return null;
    const room = await this.readFile();
    if (!room.documents.some((d) => d.id === id)) return null;
    try {
      return await this.fs.readFile(`${this.filesDir}/${id}`);
    } catch {
      return null;
    }
  }

  async deleteDocument(id: string): Promise<{ room: CaseRoomFile; deleted: boolean }> {
    return this.mutate(async (file) => {
      const documents = file.documents.filter((d) => d.id !== id);
      const deleted = documents.length !== file.documents.length;
      if (deleted && DOCUMENT_ID_PATTERN.test(id)) {
        await this.fs.unlink(`${this.filesDir}/${id}`).catch(() => undefined);
      }
      const next = { ...file, documents };
      return { file: next, result: { room: next, deleted } };
    });
  }

  async addTimelineEntry(entry: CaseTimelineEntry): Promise<CaseRoomFile> {
    return this.mutate(async (file) => {
      const timeline = [...file.timeline.filter((e) => e.id !== entry.id), entry].slice(
        0,
        CASE_TIMELINE_MAX,
      );
      return { file: { ...file, timeline }, result: { ...file, timeline } };
    });
  }

  async deleteTimelineEntry(id: string): Promise<{ room: CaseRoomFile; deleted: boolean }> {
    return this.mutate(async (file) => {
      const timeline = file.timeline.filter((e) => e.id !== id);
      const deleted = timeline.length !== file.timeline.length;
      const next = { ...file, timeline };
      return { file: next, result: { room: next, deleted } };
    });
  }

  async saveNotes(notes: string, at: string): Promise<CaseRoomFile> {
    return this.mutate(async (file) => {
      const next = { ...file, notes, notesUpdatedAt: at };
      return { file: next, result: next };
    });
  }
}

export async function createCaseRoomStore(directory: string): Promise<CaseRoomStore | null> {
  try {
    const fs = await import("node:fs/promises");
    await fs.mkdir(directory, { recursive: true });
    await fs.mkdir(`${directory}/case-files`, { recursive: true });
    return new FileCaseRoomStore(fs, `${directory}/case-room.json`, `${directory}/case-files`);
  } catch {
    return null;
  }
}

let storePromise: Promise<CaseRoomStore | null> | null = null;

export function getCaseRoomStore(): Promise<CaseRoomStore | null> {
  storePromise ??= (() => {
    const home = process.env["HOME"]?.trim();
    if (!home) return Promise.resolve(null);
    return createCaseRoomStore(`${home}/.local/share/augie`);
  })();
  return storePromise;
}
