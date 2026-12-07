/**
 * NOTIFICATION REPLIES — the Captain answers in place
 * (owner order 2026-12-07, the notifications rebuild): he
 * opens a notification, reads the whole message, and replies
 * right there — words, or words with a picture, an audio
 * clip, or a video attached. He is the owner: his reply goes
 * out under his operator authority, with no extra gate.
 *
 * A reply is a real record on the core (notificationReplies
 * Store.server.ts), threaded under the inbox entry it
 * answers. DELIVERY IS STATED, NEVER DRESSED: when the
 * person he answers has a reader side in this house —
 * Violet (Finance announcements) and Khadija (Academy
 * announcements) — the reply is ALSO posted to her
 * announcements, and the record says so. For a person with
 * no reader side here, the record says the reply stands in
 * this thread on the core. Nothing pretends to a delivery
 * the house cannot make.
 *
 * Attachments ride the same road as the Case Room's
 * documents: base64 in, bytes on the core under the reply's
 * own record, served back only through the operator door
 * that checks the record first. Kinds are the three he
 * named — picture, audio, video — read off the file's MIME
 * type; anything else is refused at the door.
 *
 * Plain TS, no I/O — the store and the doors do the work.
 */

export type ReplyMediaKind = "image" | "audio" | "video";

export interface ReplyAttachment {
  /** The name the Captain's device gave the file. */
  fileName: string;
  /** The name it is stored under on the core. */
  storedName: string;
  mediaKind: ReplyMediaKind;
  mime: string;
}

export interface NotificationReply {
  id: string;
  at: number;
  /** The inbox entry this reply answers — its thread. */
  entryId: string;
  /** The sender the thread belongs to, as resolved when he replied. */
  toName: string;
  text: string;
  attachment: ReplyAttachment | null;
  /** Where the reply went, in plain words, recorded at sending. */
  delivery: string;
}

export interface NotificationRepliesFile {
  replies: NotificationReply[];
}

export const REPLIES_MAX = 300;
export const REPLY_TEXT_MAX = 2000;
export const REPLY_ATTACHMENT_MAX_BYTES = 12 * 1024 * 1024;

export function emptyRepliesFile(): NotificationRepliesFile {
  return { replies: [] };
}

/** The media kind a MIME type carries, or null when the
 *  house does not take that kind of file on a reply. */
export function replyMediaKind(mime: string): ReplyMediaKind | null {
  const m = mime.trim().toLowerCase();
  if (m.startsWith("image/")) return "image";
  if (m.startsWith("audio/")) return "audio";
  if (m.startsWith("video/")) return "video";
  return null;
}

/** A fresh reply id — time plus a short random tail. */
export function newReplyId(at: number, randomTail: string): string {
  const tail = randomTail.replace(/[^a-z0-9]/gi, "").slice(0, 8) || "rep";
  return `reply-${at}-${tail}`;
}

/** The stored name for an attachment: the reply's id plus a
 *  cleaned extension — never the device's own path. */
export function replyStoredName(replyId: string, fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  const ext =
    dot > -1 ? fileName.slice(dot + 1).replace(/[^a-z0-9]/gi, "").slice(0, 8).toLowerCase() : "";
  return ext ? `${replyId}.${ext}` : replyId;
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

function cleanAttachment(v: unknown): ReplyAttachment | null {
  if (!isRecord(v)) return null;
  const fileName = cleanString(v["fileName"], 160);
  const storedName = cleanString(v["storedName"], 120);
  const mime = cleanString(v["mime"], 80);
  if (!fileName || !storedName || !mime) return null;
  if (storedName.includes("/") || storedName.includes("\\") || storedName.includes("..")) return null;
  const mediaKind = replyMediaKind(mime);
  if (!mediaKind || v["mediaKind"] !== mediaKind) return null;
  return { fileName, storedName, mediaKind, mime };
}

export function sanitizeReply(v: unknown): NotificationReply | null {
  if (!isRecord(v)) return null;
  const id = cleanString(v["id"], 96);
  const entryId = cleanString(v["entryId"], 96);
  const toName = cleanString(v["toName"], 80);
  const text = typeof v["text"] === "string" ? v["text"].slice(0, REPLY_TEXT_MAX) : undefined;
  const delivery = cleanString(v["delivery"], 240);
  const at = typeof v["at"] === "number" && Number.isFinite(v["at"]) && v["at"] > 0 ? v["at"] : null;
  if (!id || !entryId || !toName || text === undefined || !delivery || at === null) return null;
  return {
    id,
    at,
    entryId,
    toName,
    text,
    attachment: v["attachment"] == null ? null : cleanAttachment(v["attachment"]),
    delivery,
  };
}

export function sanitizeRepliesFile(v: unknown): NotificationRepliesFile {
  if (!isRecord(v)) return emptyRepliesFile();
  return {
    replies: Array.isArray(v["replies"])
      ? v["replies"]
          .map(sanitizeReply)
          .filter((r): r is NotificationReply => r !== null)
          .slice(0, REPLIES_MAX)
      : [],
  };
}

/** The replies standing under one entry, oldest first — the
 *  thread reads down the page in the order he wrote them. */
export function repliesForEntry(
  replies: NotificationReply[],
  entryId: string,
): NotificationReply[] {
  return replies
    .filter((r) => r.entryId === entryId)
    .sort((a, b) => a.at - b.at);
}
