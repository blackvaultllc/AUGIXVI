/**
 * ANNOUNCEMENTS STORE — node-only, server-side.
 *
 * The durable half of the Captain's announcement button
 * (owner order 2026-12-03): one JSON file on the core
 * (~/.local/share/augie/announcements.json), owner-only
 * (0600), holding every announcement he has sent — the words,
 * the audience, and each reader's read mark.
 *
 * Sending is one act with two records, both from the
 * announcement itself: the announcement lands in this store,
 * and a mirror entry lands in the Captain's notifications
 * (the Anubis inbox) — written here, at the moment of
 * sending, carrying the announcement's id as its source.
 * The inbox law holds: the announcement record is the event,
 * and there is no entry without it.
 *
 * Where there is no node filesystem (the Cloudflare Worker)
 * the store is unavailable and says so — the announcements
 * live on the core machine, like the inbox itself.
 */
import { randomUUID } from "node:crypto";
import {
  announcementNotification,
  audienceLabel,
  isValidAudience,
  newAnnouncementId,
  sanitizeAnnouncementsFile,
  ANNOUNCEMENT_TEXT_MAX,
  type Announcement,
  type AnnouncementReader,
  type AnnouncementsFile,
} from "./announcements";
import { getNotificationsStore } from "./notificationsStore.server";
import { INBOX_MAX } from "./cameras/anubisInbox";

type AnnouncementsFs = typeof import("node:fs/promises");

const STORE_FILE = "announcements.json";

export class FileAnnouncementsStore {
  private tail: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly fs: AnnouncementsFs,
    private readonly directory: string,
  ) {}

  private get filePath(): string {
    return `${this.directory}/${STORE_FILE}`;
  }

  async read(): Promise<AnnouncementsFile> {
    try {
      const parsed: unknown = JSON.parse(await this.fs.readFile(this.filePath, "utf8"));
      return sanitizeAnnouncementsFile(parsed);
    } catch {
      return sanitizeAnnouncementsFile(null);
    }
  }

  private async writeAll(file: AnnouncementsFile): Promise<void> {
    await this.fs.mkdir(this.directory, { recursive: true, mode: 0o700 });
    await this.fs.writeFile(this.filePath, JSON.stringify(file, null, 2), {
      encoding: "utf8",
      mode: 0o600,
    });
  }

  /** Serialized read-modify-write; the mutator returns the next file. */
  update(
    mutator: (file: AnnouncementsFile) => AnnouncementsFile,
  ): Promise<AnnouncementsFile> {
    const job = async () => {
      const current = await this.read();
      const next = sanitizeAnnouncementsFile(mutator(current));
      await this.writeAll(next);
      return next;
    };
    const result = this.tail.then(job, job);
    this.tail = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  /** Append one announcement; returns the stored record. */
  async append(announcement: Announcement): Promise<Announcement> {
    await this.update((file) => ({
      announcements: [announcement, ...file.announcements],
    }));
    return announcement;
  }
}

let storePromise: Promise<FileAnnouncementsStore | null> | null = null;

export function getAnnouncementsStore(): Promise<FileAnnouncementsStore | null> {
  storePromise ??= (async () => {
    const home = process.env["HOME"]?.trim();
    if (!home) return null;
    try {
      const fs = await import("node:fs/promises");
      return new FileAnnouncementsStore(fs, `${home}/.local/share/augie`);
    } catch {
      return null;
    }
  })();
  return storePromise;
}

/**
 * Send one announcement from the Captain. Returns the stored
 * record, or null where the words or the audience do not
 * stand, or where the core store does not exist on this
 * surface. The inbox mirror is best-effort in one direction
 * only: the announcement record is written FIRST, and the
 * mirror is written from it — if the inbox store were
 * missing, the announcement still stands on its own record.
 * The Captain's own read mark is set at send time: his sends
 * are read for him the moment they exist.
 */
export async function postAnnouncementRecord(input: {
  text: string;
  audience: string;
}): Promise<Announcement | null> {
  const text = input.text.trim().slice(0, ANNOUNCEMENT_TEXT_MAX);
  if (!text) return null;
  if (!isValidAudience(input.audience)) return null;
  const store = await getAnnouncementsStore();
  if (!store) return null;
  const at = Date.now();
  const announcement: Announcement = {
    id: newAnnouncementId(at, randomUUID()),
    at,
    text,
    audience: input.audience,
    audienceLabel: audienceLabel(input.audience),
    readBy: ["operator"],
  };
  await store.append(announcement);
  const inbox = await getNotificationsStore();
  if (inbox) {
    const entry = announcementNotification(announcement);
    await inbox.update((file) => {
      if (file.entries.some((e) => e.id === entry.id)) return file;
      return {
        entries: [entry, ...file.entries].sort((a, b) => b.at - a.at).slice(0, INBOX_MAX),
      };
    });
  }
  return announcement;
}

/** Mark one announcement read for one reader. True when the record stood. */
export async function markAnnouncementReadRecord(
  announcementId: string,
  reader: AnnouncementReader,
): Promise<boolean> {
  const store = await getAnnouncementsStore();
  if (!store) return false;
  let found = false;
  await store.update((file) => ({
    announcements: file.announcements.map((a) => {
      if (a.id !== announcementId) return a;
      found = true;
      return a.readBy.includes(reader) ? a : { ...a, readBy: [...a.readBy, reader] };
    }),
  }));
  return found;
}
