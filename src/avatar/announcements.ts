/**
 * ANNOUNCEMENTS — the Captain's word to his people (owner order
 * 2026-12-03: "make sure my announcement button is working if I
 * want to send an announcement to everybody" — and, his addition,
 * to one department directly when it is for them).
 *
 * One button, one path, operator-only at the sending end: the
 * Captain composes, picks the audience — EVERYONE, or one
 * department from the house list (departments.ts) — and sends.
 * The announcement is a real record on the core the moment it is
 * sent (announcementsStore.server.ts), and that record is the
 * event: a mirror entry lands in the Captain's own notifications
 * (the Anubis inbox) at the moment of sending, carrying the
 * announcement's id as its source — the inbox law holds, no
 * entry without a record behind it.
 *
 * Delivery is a rule over the record, never a copy: an
 * announcement is VISIBLE to a reader when it was sent to
 * everyone, or to a department that reader belongs to. Read
 * marks live on the record, one per reader, so each person's
 * unread list is their own. The readers the house knows today:
 *   · the OPERATOR — the Captain himself; every announcement
 *     stands in his record, his own sends start read for him.
 *   · VIOLET — heads the Finance department (departmentHeads.ts).
 *   · KHADIJA — her side is the Academy department.
 * A department with no signed-in side yet still takes its
 * announcements on the record; they wait there, visible to the
 * Captain, until that department's people have a door of their
 * own. Nothing here invents a member, a department, or a read.
 *
 * Plain TS, no I/O — the stores and doors do the reading.
 */
import { DEPARTMENTS, departmentDef } from "./departments";
import type { AnubisNotification } from "./cameras/anubisInbox";

/* ------------------------------------------------------------------ */
/* Readers and their departments                                       */
/* ------------------------------------------------------------------ */

/** A signed-in reader of announcements, as the house knows them. */
export type AnnouncementReader = "operator" | "violet" | "khadija";

export const ANNOUNCEMENT_READERS: AnnouncementReader[] = ["operator", "violet", "khadija"];

/**
 * The departments each reader belongs to, from the house record:
 * Violet heads Finance; Khadija's side is the Academy. The
 * operator belongs to every department — nothing in his own
 * house is addressed away from him.
 */
export function readerDepartments(reader: AnnouncementReader): string[] {
  switch (reader) {
    case "operator":
      return DEPARTMENTS.map((d) => d.id);
    case "violet":
      return ["finance"];
    case "khadija":
      return ["academy"];
  }
}

/* ------------------------------------------------------------------ */
/* The record                                                          */
/* ------------------------------------------------------------------ */

/** "everyone", or one department id from DEPARTMENTS. */
export type AnnouncementAudience = string;

export const AUDIENCE_EVERYONE = "everyone";

export interface Announcement {
  id: string;
  at: number;
  /** The Captain's words, as he wrote them. */
  text: string;
  /** AUDIENCE_EVERYONE, or a department id. */
  audience: AnnouncementAudience;
  /** The audience's label at send time, so the record reads plainly forever. */
  audienceLabel: string;
  /** Readers who have marked this announcement read. */
  readBy: AnnouncementReader[];
}

export interface AnnouncementsFile {
  announcements: Announcement[];
}

export const ANNOUNCEMENTS_MAX = 200;
export const ANNOUNCEMENT_TEXT_MAX = 900;

export function emptyAnnouncementsFile(): AnnouncementsFile {
  return { announcements: [] };
}

/** Is this audience value one the house allows? */
export function isValidAudience(v: unknown): v is AnnouncementAudience {
  return (
    typeof v === "string" &&
    (v === AUDIENCE_EVERYONE || DEPARTMENTS.some((d) => d.id === v))
  );
}

/** The plain label for an audience value. */
export function audienceLabel(audience: AnnouncementAudience): string {
  return audience === AUDIENCE_EVERYONE ? "Everyone" : departmentDef(audience).label;
}

/* ------------------------------------------------------------------ */
/* Sanitizers — a stored claim survives only in its exact shape        */
/* ------------------------------------------------------------------ */

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function cleanString(v: unknown, max: number): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;
}

export function sanitizeAnnouncement(v: unknown): Announcement | null {
  if (!isRecord(v)) return null;
  const id = cleanString(v["id"], 96);
  const text = cleanString(v["text"], ANNOUNCEMENT_TEXT_MAX);
  const at =
    typeof v["at"] === "number" && Number.isFinite(v["at"]) && v["at"] > 0 ? v["at"] : null;
  if (!id || !text || at === null) return null;
  if (!isValidAudience(v["audience"])) return null;
  const audience = v["audience"];
  const readBy = Array.isArray(v["readBy"])
    ? ANNOUNCEMENT_READERS.filter((r) => (v["readBy"] as unknown[]).includes(r))
    : [];
  return {
    id,
    at,
    text,
    audience,
    audienceLabel: cleanString(v["audienceLabel"], 120) ?? audienceLabel(audience),
    readBy,
  };
}

export function sanitizeAnnouncementsFile(v: unknown): AnnouncementsFile {
  if (!isRecord(v)) return emptyAnnouncementsFile();
  return {
    announcements: Array.isArray(v["announcements"])
      ? v["announcements"]
          .map(sanitizeAnnouncement)
          .filter((a): a is Announcement => a !== null)
          .slice(0, ANNOUNCEMENTS_MAX)
      : [],
  };
}

/** A fresh announcement id — time plus a short random tail. */
export function newAnnouncementId(at: number, randomTail: string): string {
  const tail = randomTail.replace(/[^a-z0-9]/gi, "").slice(0, 8) || "ann";
  return `ann-${at}-${tail}`;
}

/* ------------------------------------------------------------------ */
/* Delivery — visibility and order, the whole rule                     */
/* ------------------------------------------------------------------ */

/** Does this announcement stand for this reader? */
export function announcementVisibleTo(a: Announcement, reader: AnnouncementReader): boolean {
  return a.audience === AUDIENCE_EVERYONE || readerDepartments(reader).includes(a.audience);
}

/** One reader's view of one announcement. */
export interface AnnouncementForReader extends Announcement {
  read: boolean;
}

/**
 * The announcements a reader sees: theirs only, UNREAD FIRST,
 * newest first inside each half — so what they have not seen
 * stands at the top of their notifications.
 */
export function announcementsForReader(
  file: AnnouncementsFile,
  reader: AnnouncementReader,
): AnnouncementForReader[] {
  return file.announcements
    .filter((a) => announcementVisibleTo(a, reader))
    .map((a) => ({ ...a, read: a.readBy.includes(reader) }))
    .sort((x, y) => Number(x.read) - Number(y.read) || y.at - x.at);
}

/** How many of a reader's announcements are still unread. */
export function unreadAnnouncementCount(
  file: AnnouncementsFile,
  reader: AnnouncementReader,
): number {
  return file.announcements.filter(
    (a) => announcementVisibleTo(a, reader) && !a.readBy.includes(reader),
  ).length;
}

/* ------------------------------------------------------------------ */
/* The Captain's inbox mirror                                          */
/* ------------------------------------------------------------------ */

/**
 * The Captain's notification for one sent announcement. The
 * announcement record is the source; the entry's sourceEventId
 * is the announcement's id, and the entry id derives from it,
 * so the same announcement can never mirror twice. His own
 * sends start READ in his inbox — the entry is his record of
 * what went out, not an alert to himself.
 */
export function announcementNotification(a: Announcement): AnubisNotification {
  return {
    id: `ntf-announcement-${a.id}`,
    at: a.at,
    kind: "announcement",
    title:
      a.audience === AUDIENCE_EVERYONE
        ? "Announcement sent — to everyone"
        : `Announcement sent — to ${a.audienceLabel}`,
    text: `Your announcement to ${a.audienceLabel}: “${a.text}” — it stands in the announcements record on the core and in the notifications of everyone it was sent to.`,
    sourceEventId: a.id,
    cameraId: "",
    cameraName: "",
    still: "",
    reasoning: "",
    read: true,
  };
}
