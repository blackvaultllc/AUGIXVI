import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  base64ByteLength,
  emptyCaseRoomFile,
  formatCaseBytes,
  isValidBase64,
  isValidTimelineDate,
  parseCaseRoomFile,
  sanitizeDocumentName,
  sanitizeMimeType,
  serializeCaseRoomFile,
  sortTimeline,
  type CaseDocumentMeta,
  type CaseTimelineEntry,
} from "@/avatar/caseRoom";
import { createCaseRoomStore } from "@/avatar/caseRoomStore.server";

/**
 * THE CASE ROOM (owner order 2026-12-06) — the record law and
 * the store. The room is built empty: these tests seed nothing
 * but throwaway shapes, and the store tests run in a temp
 * directory that is removed after.
 */

describe("case room record law", () => {
  it("cleans document names of paths and control characters", () => {
    expect(sanitizeDocumentName("  Court Order.pdf ")).toBe("Court Order.pdf");
    expect(sanitizeDocumentName("../../etc/passwd")).toBe("etc passwd");
    expect(sanitizeDocumentName("a/b\\c")).toBe("a b c");
    expect(sanitizeDocumentName("")).toBe("document");
    expect(sanitizeDocumentName(null)).toBe("document");
    expect(sanitizeDocumentName("...")).toBe("document");
  });

  it("keeps honest mime types and falls back on anything else", () => {
    expect(sanitizeMimeType("application/pdf")).toBe("application/pdf");
    expect(sanitizeMimeType("IMAGE/JPEG")).toBe("image/jpeg");
    expect(sanitizeMimeType("not a mime")).toBe("application/octet-stream");
    expect(sanitizeMimeType(undefined)).toBe("application/octet-stream");
  });

  it("accepts only real calendar days for the timeline", () => {
    expect(isValidTimelineDate("2026-12-06")).toBe(true);
    expect(isValidTimelineDate("2024-02-29")).toBe(true);
    expect(isValidTimelineDate("2026-02-29")).toBe(false);
    expect(isValidTimelineDate("2026-13-01")).toBe(false);
    expect(isValidTimelineDate("12/06/2026")).toBe(false);
    expect(isValidTimelineDate(20261206)).toBe(false);
  });

  it("measures base64 and refuses broken or oversized payloads", () => {
    expect(base64ByteLength("AAAA")).toBe(3);
    expect(base64ByteLength("AAA=")).toBe(2);
    expect(base64ByteLength("AA==")).toBe(1);
    expect(isValidBase64("aGVsbG8=")).toBe(true);
    expect(isValidBase64("not base64!")).toBe(false);
    expect(isValidBase64("")).toBe(false);
    expect(isValidBase64("AAA")).toBe(false);
  });

  it("orders the timeline by the day each entry is about", () => {
    const entry = (date: string, addedAt: string): CaseTimelineEntry => ({
      id: `${date}-${addedAt}`,
      date,
      text: "x",
      addedAt,
    });
    const sorted = sortTimeline([
      entry("2026-03-01", "2026-03-02T00:00:00.000Z"),
      entry("2026-01-15", "2026-03-03T00:00:00.000Z"),
      entry("2026-03-01", "2026-03-01T00:00:00.000Z"),
    ]);
    expect(sorted.map((e) => e.date)).toEqual(["2026-01-15", "2026-03-01", "2026-03-01"]);
    expect(sorted[1]!.addedAt).toBe("2026-03-01T00:00:00.000Z");
  });

  it("round-trips the room file and reads a torn file as an empty room", () => {
    const file = emptyCaseRoomFile();
    file.notes = "note";
    expect(parseCaseRoomFile(serializeCaseRoomFile(file))).toEqual(file);
    expect(parseCaseRoomFile("{torn")).toEqual(emptyCaseRoomFile());
    expect(parseCaseRoomFile("42")).toEqual(emptyCaseRoomFile());
    const partial = parseCaseRoomFile(
      JSON.stringify({
        documents: [
          { id: 7 },
          { id: "d1", name: "a.pdf", mimeType: "application/pdf", sizeBytes: 3, addedAt: "t" },
        ],
      }),
    );
    expect(partial.documents).toHaveLength(1);
    expect(partial.documents[0]!.id).toBe("d1");
  });

  it("formats sizes the way the list shows them", () => {
    expect(formatCaseBytes(512)).toBe("512 B");
    expect(formatCaseBytes(2048)).toBe("2 KB");
    expect(formatCaseBytes(3.5 * 1024 * 1024)).toBe("3.5 MB");
  });
});

describe("case room store", () => {
  const dirs: string[] = [];

  afterEach(async () => {
    await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
  });

  async function makeStore() {
    const dir = await mkdtemp(join(tmpdir(), "augie-case-room-"));
    dirs.push(dir);
    const store = await createCaseRoomStore(dir);
    if (!store) throw new Error("store should exist on node");
    return { dir, store };
  }

  const meta = (id: string): CaseDocumentMeta => ({
    id,
    name: "filing.pdf",
    mimeType: "application/pdf",
    sizeBytes: 5,
    addedAt: "2026-12-06T00:00:00.000Z",
  });

  it("starts empty — no documents, no entries, no notes", async () => {
    const { store } = await makeStore();
    const room = await store.readRoom();
    expect(room.documents).toEqual([]);
    expect(room.timeline).toEqual([]);
    expect(room.notes).toBe("");
    expect(room.notesUpdatedAt).toBeNull();
  });

  it("keeps uploaded bytes under the document id and reads them back", async () => {
    const { dir, store } = await makeStore();
    const bytes = new TextEncoder().encode("hello");
    const room = await store.addDocument(meta("doc-1"), bytes);
    expect(room.documents).toHaveLength(1);
    expect(room.documents[0]).toEqual(meta("doc-1"));
    const back = await store.readDocumentBytes("doc-1");
    expect(back && new TextDecoder().decode(back)).toBe("hello");
    // The file on disk is named by id only — never by his file name.
    expect(await readdir(join(dir, "case-files"))).toEqual(["doc-1"]);
    const index = JSON.parse(await readFile(join(dir, "case-room.json"), "utf8")) as {
      documents: CaseDocumentMeta[];
    };
    expect(index.documents[0]!.name).toBe("filing.pdf");
  });

  it("refuses bytes for ids that are not in the index, and path-shaped ids", async () => {
    const { store } = await makeStore();
    expect(await store.readDocumentBytes("doc-missing")).toBeNull();
    expect(await store.readDocumentBytes("../case-room.json")).toBeNull();
    expect(await store.readDocumentBytes("a/b")).toBeNull();
  });

  it("deletes a document's index entry and its bytes together", async () => {
    const { dir, store } = await makeStore();
    await store.addDocument(meta("doc-1"), new TextEncoder().encode("hello"));
    const { room, deleted } = await store.deleteDocument("doc-1");
    expect(deleted).toBe(true);
    expect(room.documents).toEqual([]);
    expect(await store.readDocumentBytes("doc-1")).toBeNull();
    expect(await readdir(join(dir, "case-files"))).toEqual([]);
    const again = await store.deleteDocument("doc-1");
    expect(again.deleted).toBe(false);
  });

  it("keeps timeline entries and notes across saves", async () => {
    const { store } = await makeStore();
    const entry: CaseTimelineEntry = {
      id: "e-1",
      date: "2026-12-01",
      text: "something happened",
      addedAt: "2026-12-06T00:00:00.000Z",
    };
    await store.addTimelineEntry(entry);
    await store.saveNotes("private note", "2026-12-06T01:00:00.000Z");
    const room = await store.readRoom();
    expect(room.timeline).toEqual([entry]);
    expect(room.notes).toBe("private note");
    expect(room.notesUpdatedAt).toBe("2026-12-06T01:00:00.000Z");
    const removed = await store.deleteTimelineEntry("e-1");
    expect(removed.deleted).toBe(true);
    expect((await store.readRoom()).timeline).toEqual([]);
  });
});
