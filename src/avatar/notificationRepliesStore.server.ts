/**
 * NOTIFICATION REPLIES STORE — node-only, server-side.
 *
 * The durable half of the Captain's in-place replies
 * (notificationReplies.ts): one JSON file on the core
 * (~/.local/share/augie/notification-replies.json),
 * owner-only (0600), holding every reply he has written
 * from the notifications, threaded under the inbox entry
 * each one answers. Attachments live as bytes beside it,
 * in notification-reply-files/, under the stored name the
 * reply record carries — a file with no record behind it
 * is never served, and a record's file is served only
 * through the operator door that checks the record first
 * (the Case Room's law, kept).
 *
 * Where there is no node filesystem (the Cloudflare
 * Worker) the store is unavailable and says so — the
 * replies live on the core machine, like the inbox itself,
 * and the window shows the honest unavailable state there.
 */
import { randomUUID } from "node:crypto";
import {
  newReplyId,
  replyMediaKind,
  replyStoredName,
  sanitizeRepliesFile,
  REPLIES_MAX,
  REPLY_ATTACHMENT_MAX_BYTES,
  REPLY_TEXT_MAX,
  type NotificationRepliesFile,
  type NotificationReply,
} from "./notificationReplies";

type RepliesFs = typeof import("node:fs/promises");

const STORE_FILE = "notification-replies.json";
const FILES_DIR = "notification-reply-files";

export class FileNotificationRepliesStore {
  private tail: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly fs: RepliesFs,
    private readonly directory: string,
  ) {}

  private get filePath(): string {
    return `${this.directory}/${STORE_FILE}`;
  }

  private get filesPath(): string {
    return `${this.directory}/${FILES_DIR}`;
  }

  async read(): Promise<NotificationRepliesFile> {
    try {
      const parsed: unknown = JSON.parse(await this.fs.readFile(this.filePath, "utf8"));
      return sanitizeRepliesFile(parsed);
    } catch {
      return sanitizeRepliesFile(null);
    }
  }

  private async writeAll(file: NotificationRepliesFile): Promise<void> {
    await this.fs.mkdir(this.directory, { recursive: true, mode: 0o700 });
    await this.fs.writeFile(this.filePath, JSON.stringify(file, null, 2), {
      encoding: "utf8",
      mode: 0o600,
    });
  }

  private update(
    mutator: (file: NotificationRepliesFile) => NotificationRepliesFile,
  ): Promise<NotificationRepliesFile> {
    const job = async () => {
      const current = await this.read();
      const next = sanitizeRepliesFile(mutator(current));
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

  /** Append one reply; returns the stored record. */
  async append(reply: NotificationReply): Promise<NotificationReply> {
    await this.update((file) => ({
      replies: [reply, ...file.replies].slice(0, REPLIES_MAX),
    }));
    return reply;
  }

  /** Store one attachment's bytes under its record's name. */
  async writeAttachment(storedName: string, bytes: Buffer): Promise<void> {
    await this.fs.mkdir(this.filesPath, { recursive: true, mode: 0o700 });
    await this.fs.writeFile(`${this.filesPath}/${storedName}`, bytes, { mode: 0o600 });
  }

  /** Read one attachment back — by stored name, from a
   *  record the caller already holds. Null when it is gone. */
  async readAttachment(storedName: string): Promise<Buffer | null> {
    try {
      return await this.fs.readFile(`${this.filesPath}/${storedName}`);
    } catch {
      return null;
    }
  }
}

let storePromise: Promise<FileNotificationRepliesStore | null> | null = null;

export function getNotificationRepliesStore(): Promise<FileNotificationRepliesStore | null> {
  storePromise ??= (async () => {
    const home = process.env["HOME"]?.trim();
    if (!home) return null;
    try {
      const fs = await import("node:fs/promises");
      return new FileNotificationRepliesStore(fs, `${home}/.local/share/augie`);
    } catch {
      return null;
    }
  })();
  return storePromise;
}

export interface ReplyDraft {
  entryId: string;
  toName: string;
  text: string;
  delivery: string;
  attachment: { fileName: string; mime: string; dataBase64: string } | null;
}

/**
 * Record one of the Captain's replies. The attachment's
 * bytes are written FIRST, under the stored name the record
 * will carry, so a record never points at a file that is
 * not there; a bad attachment (unknown kind, oversize)
 * refuses the whole reply rather than filing half of it.
 * Returns the stored reply, or null where the core store
 * does not exist on this surface or the draft does not hold.
 */
export async function fileNotificationReply(
  draft: ReplyDraft,
): Promise<NotificationReply | null> {
  const entryId = draft.entryId.trim().slice(0, 96);
  const toName = draft.toName.trim().slice(0, 80);
  const text = draft.text.trim().slice(0, REPLY_TEXT_MAX);
  const delivery = draft.delivery.trim().slice(0, 240);
  if (!entryId || !toName || !delivery) return null;
  if (!text && !draft.attachment) return null;
  const store = await getNotificationRepliesStore();
  if (!store) return null;
  const at = Date.now();
  const id = newReplyId(at, randomUUID());
  let attachment: NotificationReply["attachment"] = null;
  if (draft.attachment) {
    const mediaKind = replyMediaKind(draft.attachment.mime);
    if (!mediaKind) return null;
    const bytes = Buffer.from(draft.attachment.dataBase64, "base64");
    if (bytes.length === 0 || bytes.length > REPLY_ATTACHMENT_MAX_BYTES) return null;
    const fileName = draft.attachment.fileName.trim().slice(0, 160) || "attachment";
    const storedName = replyStoredName(id, fileName);
    await store.writeAttachment(storedName, bytes);
    attachment = {
      fileName,
      storedName,
      mediaKind,
      mime: draft.attachment.mime.trim().slice(0, 80),
    };
  }
  const reply: NotificationReply = { id, at, entryId, toName, text, attachment, delivery };
  return store.append(reply);
}
