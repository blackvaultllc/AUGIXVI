/**
 * NOTIFICATIONS — the server functions (notifications pass,
 * owner orders 2026-11-26). Operator-only, like the camera
 * system itself: every function re-verifies the operator
 * session. What crosses the wire is inbox STATE, feed STATE,
 * and the export text — never a password, never a frame (kept
 * stills are served by the sector door, getSectorStill, under
 * its own record check).
 *
 * Reads reconcile first: the inbox and the feed are derived
 * from the core's real records at read time, so what the
 * Captain sees is never staler than his last look — and
 * nothing appears that no real record stands behind.
 */
import { createServerFn } from "@tanstack/react-start";
import { verifySupabaseOperatorSession } from "./operatorAuth.server";
import { getNotificationsStore } from "./notificationsStore.server";
import { getPropertyFeedStore } from "./propertyFeedStore.server";
import { reconcileNotifications } from "./notificationsRuntime.server";
import {
  unreadNotifications,
  type AnubisNotification,
} from "./cameras/anubisInbox";
import {
  propertyFeedExportText,
  type PropertyFeedEntry,
} from "./cameras/propertyFeed";
import { getSectionRequestsStore } from "./sectionRequestsStore.server";
import {
  fileNotificationReply,
  getNotificationRepliesStore,
} from "./notificationRepliesStore.server";
import { postAnnouncementRecord } from "./announcementsStore.server";
import { notificationSender } from "./notificationCategories";
import {
  REPLY_ATTACHMENT_MAX_BYTES,
  type NotificationReply,
} from "./notificationReplies";
import type { SectionRequest } from "./sectionRequests";

type TokenInput = { accessToken: string };

function isTokenInput(input: unknown): input is TokenInput {
  return (
    typeof input === "object" &&
    input !== null &&
    typeof (input as TokenInput).accessToken === "string" &&
    (input as TokenInput).accessToken.length > 0 &&
    (input as TokenInput).accessToken.length <= 16_384
  );
}

async function authorized(accessToken: string): Promise<boolean> {
  const verification = await verifySupabaseOperatorSession({ data: { accessToken } });
  return verification.authorized;
}

/* ------------------------------ the inbox ------------------------------ */

export type InboxView = {
  authorized: boolean;
  storageAvailable: boolean;
  entries: AnubisNotification[];
  unread: number;
};

const emptyInbox: InboxView = {
  authorized: false,
  storageAvailable: false,
  entries: [],
  unread: 0,
};

export const getNotifications = createServerFn({ method: "POST" })
  .validator((input: unknown): TokenInput => {
    if (!isTokenInput(input)) throw new Error("Invalid notifications request.");
    return input;
  })
  .handler(async ({ data }): Promise<InboxView> => {
    if (!(await authorized(data.accessToken))) return emptyInbox;
    await reconcileNotifications();
    const store = await getNotificationsStore();
    if (!store) return { ...emptyInbox, authorized: true };
    const file = await store.read();
    return {
      authorized: true,
      storageAvailable: true,
      entries: file.entries,
      unread: unreadNotifications(file).length,
    };
  });

export type InboxState = { authorized: boolean; storageAvailable: boolean; unread: number };

/** The stage poll's light read: the notification button's real unread count. */
export const getInboxState = createServerFn({ method: "POST" })
  .validator((input: unknown): TokenInput => {
    if (!isTokenInput(input)) throw new Error("Invalid inbox state request.");
    return input;
  })
  .handler(async ({ data }): Promise<InboxState> => {
    if (!(await authorized(data.accessToken))) {
      return { authorized: false, storageAvailable: false, unread: 0 };
    }
    await reconcileNotifications();
    const store = await getNotificationsStore();
    if (!store) return { authorized: true, storageAvailable: false, unread: 0 };
    const file = await store.read();
    return {
      authorized: true,
      storageAvailable: true,
      unread: unreadNotifications(file).length,
    };
  });

export type NoteResult = { authorized: boolean; ok: boolean; note: string };

export type MarkReadInput = TokenInput & { entryId: string };

export const markNotificationRead = createServerFn({ method: "POST" })
  .validator((input: unknown): MarkReadInput => {
    if (!isTokenInput(input) || typeof (input as MarkReadInput).entryId !== "string") {
      throw new Error("Invalid mark-read request.");
    }
    return input as MarkReadInput;
  })
  .handler(async ({ data }): Promise<NoteResult> => {
    if (!(await authorized(data.accessToken))) {
      return { authorized: false, ok: false, note: "The operator session is gone — sign in again." };
    }
    const store = await getNotificationsStore();
    if (!store) {
      return { authorized: true, ok: false, note: "The inbox lives on the core machine — no local store here." };
    }
    let found = false;
    await store.update((file) => ({
      entries: file.entries.map((e) => {
        if (e.id !== data.entryId) return e;
        found = true;
        return { ...e, read: true };
      }),
    }));
    return found
      ? { authorized: true, ok: true, note: "Marked read." }
      : { authorized: true, ok: false, note: "That entry is not in the inbox." };
  });

export const markAllNotificationsRead = createServerFn({ method: "POST" })
  .validator((input: unknown): TokenInput => {
    if (!isTokenInput(input)) throw new Error("Invalid mark-all-read request.");
    return input;
  })
  .handler(async ({ data }): Promise<NoteResult> => {
    if (!(await authorized(data.accessToken))) {
      return { authorized: false, ok: false, note: "The operator session is gone — sign in again." };
    }
    const store = await getNotificationsStore();
    if (!store) {
      return { authorized: true, ok: false, note: "The inbox lives on the core machine — no local store here." };
    }
    await store.update((file) => ({
      entries: file.entries.map((e) => (e.read ? e : { ...e, read: true })),
    }));
    return { authorized: true, ok: true, note: "Everything in the inbox is marked read. The entries stay on the record." };
  });

/* -------------------- the rebuilt inbox: senders, threads, replies -------------------- */

export type InboxRequestsView = {
  authorized: boolean;
  storageAvailable: boolean;
  requests: SectionRequest[];
};

/**
 * The section requests behind the inbox's REQUEST entries —
 * the window resolves each entry's sender from its own
 * record (notificationCategories.ts), never from a guess.
 * Core-local like the inbox itself; the Worker says so.
 */
export const getInboxRequests = createServerFn({ method: "POST" })
  .validator((input: unknown): TokenInput => {
    if (!isTokenInput(input)) throw new Error("Invalid inbox requests request.");
    return input;
  })
  .handler(async ({ data }): Promise<InboxRequestsView> => {
    if (!(await authorized(data.accessToken))) {
      return { authorized: false, storageAvailable: false, requests: [] };
    }
    const store = await getSectionRequestsStore();
    if (!store) return { authorized: true, storageAvailable: false, requests: [] };
    const file = await store.read();
    return { authorized: true, storageAvailable: true, requests: file.requests };
  });

export type RepliesView = {
  authorized: boolean;
  storageAvailable: boolean;
  replies: NotificationReply[];
};

export const getNotificationReplies = createServerFn({ method: "POST" })
  .validator((input: unknown): TokenInput => {
    if (!isTokenInput(input)) throw new Error("Invalid replies request.");
    return input;
  })
  .handler(async ({ data }): Promise<RepliesView> => {
    if (!(await authorized(data.accessToken))) {
      return { authorized: false, storageAvailable: false, replies: [] };
    }
    const store = await getNotificationRepliesStore();
    if (!store) return { authorized: true, storageAvailable: false, replies: [] };
    const file = await store.read();
    return { authorized: true, storageAvailable: true, replies: file.replies };
  });

export type ReplyInput = TokenInput & {
  entryId: string;
  text: string;
  attachment: { fileName: string; mime: string; dataBase64: string } | null;
};

export type ReplyResult = {
  authorized: boolean;
  ok: boolean;
  note: string;
  reply: NotificationReply | null;
};

/**
 * THE CAPTAIN REPLIES IN PLACE (owner order 2026-12-07).
 * Operator-only, and no extra gate past his session — he is
 * the owner. The reply is filed on the core under the entry
 * it answers; when the sender has a reader side in this
 * house (Violet reads Finance announcements, Khadija reads
 * Academy announcements) the same words are posted to her
 * announcements so they actually reach her, and the record
 * states where the reply went — posted, or standing in this
 * thread on the core. Nothing claims a delivery it did not
 * make.
 */
export const postNotificationReply = createServerFn({ method: "POST" })
  .validator((input: unknown): ReplyInput => {
    const v = input as ReplyInput;
    if (
      !isTokenInput(input) ||
      typeof v.entryId !== "string" ||
      typeof v.text !== "string" ||
      !(
        v.attachment === null ||
        (typeof v.attachment === "object" &&
          typeof v.attachment.fileName === "string" &&
          typeof v.attachment.mime === "string" &&
          typeof v.attachment.dataBase64 === "string" &&
          v.attachment.dataBase64.length <= REPLY_ATTACHMENT_MAX_BYTES * 2)
      )
    ) {
      throw new Error("Invalid reply request.");
    }
    return v;
  })
  .handler(async ({ data }): Promise<ReplyResult> => {
    if (!(await authorized(data.accessToken))) {
      return { authorized: false, ok: false, note: "The operator session is gone — sign in again.", reply: null };
    }
    const inboxStore = await getNotificationsStore();
    if (!inboxStore) {
      return { authorized: true, ok: false, note: "The inbox lives on the core machine — no local store here.", reply: null };
    }
    await reconcileNotifications();
    const inbox = await inboxStore.read();
    const entry = inbox.entries.find((e) => e.id === data.entryId);
    if (!entry) {
      return { authorized: true, ok: false, note: "That entry is not in the inbox.", reply: null };
    }
    const requestsStore = await getSectionRequestsStore();
    const requests = requestsStore ? (await requestsStore.read()).requests : [];
    const requestsById = new Map(requests.map((r) => [r.id, r]));
    const sender = notificationSender(entry, requestsById);
    const source = requestsById.get(entry.sourceEventId);
    let delivery = "Recorded in this thread on the core.";
    if (entry.kind === "request" && source && data.text.trim()) {
      const audience =
        source.from === "violet" ? "finance" : source.from === "khadija" ? "academy" : null;
      if (audience) {
        const posted = await postAnnouncementRecord({ text: data.text, audience });
        if (posted) {
          delivery =
            source.from === "violet"
              ? "Posted to Violet's announcements (Finance), and recorded in this thread on the core."
              : "Posted to Khadija's announcements (Academy), and recorded in this thread on the core.";
        }
      }
    }
    const reply = await fileNotificationReply({
      entryId: entry.id,
      toName: sender.name,
      text: data.text,
      delivery,
      attachment: data.attachment,
    });
    if (!reply) {
      return {
        authorized: true,
        ok: false,
        note: "The reply did not file — the core store refused it (an attachment kind the house does not take, or one too large).",
        reply: null,
      };
    }
    return { authorized: true, ok: true, note: delivery, reply };
  });

export type AttachmentView = {
  authorized: boolean;
  ok: boolean;
  fileName: string;
  mime: string;
  dataBase64: string;
  note: string;
};

export type AttachmentInput = TokenInput & { replyId: string };

/** One reply attachment back, through the record check —
 *  the door serves only a file a reply record names. */
export const getReplyAttachment = createServerFn({ method: "POST" })
  .validator((input: unknown): AttachmentInput => {
    if (!isTokenInput(input) || typeof (input as AttachmentInput).replyId !== "string") {
      throw new Error("Invalid attachment request.");
    }
    return input as AttachmentInput;
  })
  .handler(async ({ data }): Promise<AttachmentView> => {
    const empty: AttachmentView = {
      authorized: false,
      ok: false,
      fileName: "",
      mime: "",
      dataBase64: "",
      note: "",
    };
    if (!(await authorized(data.accessToken))) {
      return { ...empty, note: "The operator session is gone — sign in again." };
    }
    const store = await getNotificationRepliesStore();
    if (!store) {
      return { ...empty, authorized: true, note: "The replies live on the core machine — no local store here." };
    }
    const file = await store.read();
    const reply = file.replies.find((r) => r.id === data.replyId);
    if (!reply?.attachment) {
      return { ...empty, authorized: true, note: "That reply carries no attachment on the record." };
    }
    const bytes = await store.readAttachment(reply.attachment.storedName);
    if (!bytes) {
      return { ...empty, authorized: true, note: "The attachment file is not on the core." };
    }
    return {
      authorized: true,
      ok: true,
      fileName: reply.attachment.fileName,
      mime: reply.attachment.mime,
      dataBase64: bytes.toString("base64"),
      note: "Attachment loaded from the core.",
    };
  });

/* ------------------------------ the property feed ------------------------------ */

export type PropertyFeedView = {
  authorized: boolean;
  storageAvailable: boolean;
  entries: PropertyFeedEntry[];
};

const emptyFeed: PropertyFeedView = { authorized: false, storageAvailable: false, entries: [] };

export const getPropertyFeed = createServerFn({ method: "POST" })
  .validator((input: unknown): TokenInput => {
    if (!isTokenInput(input)) throw new Error("Invalid property feed request.");
    return input;
  })
  .handler(async ({ data }): Promise<PropertyFeedView> => {
    if (!(await authorized(data.accessToken))) return emptyFeed;
    await reconcileNotifications();
    const store = await getPropertyFeedStore();
    if (!store) return { ...emptyFeed, authorized: true };
    const file = await store.read();
    return { authorized: true, storageAvailable: true, entries: file.entries };
  });

export type PropertyFeedExport = {
  authorized: boolean;
  ok: boolean;
  fileName: string;
  content: string;
  note: string;
};

/**
 * The export: one JSON file — the feed, with every referenced
 * image listed by name — for the Captain to hand to the
 * Bellwood Haven records. The images themselves stay on the
 * core in sector-events/ and travel as files.
 */
export const exportPropertyFeed = createServerFn({ method: "POST" })
  .validator((input: unknown): TokenInput => {
    if (!isTokenInput(input)) throw new Error("Invalid property feed export request.");
    return input;
  })
  .handler(async ({ data }): Promise<PropertyFeedExport> => {
    if (!(await authorized(data.accessToken))) {
      return { authorized: false, ok: false, fileName: "", content: "", note: "The operator session is gone — sign in again." };
    }
    await reconcileNotifications();
    const store = await getPropertyFeedStore();
    if (!store) {
      return { authorized: true, ok: false, fileName: "", content: "", note: "The property feed lives on the core machine — no local store here." };
    }
    const file = await store.read();
    const now = new Date();
    const fileName = `anubis-property-feed-${now.toISOString().slice(0, 10)}.json`;
    return {
      authorized: true,
      ok: true,
      fileName,
      content: propertyFeedExportText(file, now.getTime()),
      note: `Export ready: ${file.entries.length} feed ${file.entries.length === 1 ? "entry" : "entries"}. The pictures named in it live on the core in ~/.local/share/augie/sector-events/.`,
    };
  });
