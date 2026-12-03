/**
 * ANNOUNCEMENTS — the server functions (owner order
 * 2026-12-03: his announcement button — to everybody, or to
 * one department directly).
 *
 * The sending door is OPERATOR-ONLY, like the camera system
 * itself: postAnnouncement re-verifies the operator session on
 * every call, so no one but the Captain can put words in front
 * of his people under his name.
 *
 * The reading doors are each reader's own key, and they never
 * mix: Violet's door opens on her session token and shows her
 * only what stands for her (everyone + Finance); Khadija's
 * door is her learner doorway (learner/announcements.server.ts,
 * on her allowlist like her request doorway). What crosses any
 * wire here is announcement state — the words, the audience,
 * the read marks — never a password, never a session secret.
 */
import { createServerFn } from "@tanstack/react-start";
import { verifySupabaseOperatorSession } from "./operatorAuth.server";
import { violetSessionValid } from "./violet/violetStore.server";
import {
  getAnnouncementsStore,
  markAnnouncementReadRecord,
  postAnnouncementRecord,
} from "./announcementsStore.server";
import {
  announcementsForReader,
  isValidAudience,
  unreadAnnouncementCount,
  type Announcement,
  type AnnouncementForReader,
} from "./announcements";

/* ------------------------------ inputs ------------------------------ */

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function cleanAccessToken(v: unknown): string {
  return typeof v === "string" && v.length > 0 && v.length <= 16_384 ? v : "";
}

function cleanSideToken(v: unknown): string {
  return typeof v === "string" && v.length > 0 && v.length <= 128 ? v : "";
}

async function operatorAuthorized(accessToken: string): Promise<boolean> {
  if (!accessToken) return false;
  const verification = await verifySupabaseOperatorSession({ data: { accessToken } });
  return verification.authorized;
}

/* ------------------------------ views ------------------------------ */

export interface ReaderAnnouncementsView {
  available: boolean;
  signedIn: boolean;
  announcements: AnnouncementForReader[];
  unread: number;
}

const SIGNED_OUT_VIEW: ReaderAnnouncementsView = {
  available: false,
  signedIn: false,
  announcements: [],
  unread: 0,
};

async function readerView(
  reader: "violet" | "khadija",
): Promise<ReaderAnnouncementsView> {
  const store = await getAnnouncementsStore();
  if (!store) return { ...SIGNED_OUT_VIEW, signedIn: true };
  const file = await store.read();
  return {
    available: true,
    signedIn: true,
    announcements: announcementsForReader(file, reader),
    unread: unreadAnnouncementCount(file, reader),
  };
}

/* --------------------------- the sending door --------------------------- */

export type PostAnnouncementInput = { accessToken: string; text: string; audience: string };

export type PostAnnouncementResult = {
  authorized: boolean;
  ok: boolean;
  note: string;
  announcement: Announcement | null;
};

export const postAnnouncement = createServerFn({ method: "POST" })
  .validator((input: unknown): PostAnnouncementInput => {
    if (!isRecord(input)) throw new Error("Invalid announcement request.");
    const accessToken = cleanAccessToken(input["accessToken"]);
    const text = typeof input["text"] === "string" ? input["text"] : "";
    const audience = typeof input["audience"] === "string" ? input["audience"] : "";
    if (!accessToken || !text.trim() || !audience) {
      throw new Error("Invalid announcement request.");
    }
    return { accessToken, text, audience };
  })
  .handler(async ({ data }): Promise<PostAnnouncementResult> => {
    if (!(await operatorAuthorized(data.accessToken))) {
      return {
        authorized: false,
        ok: false,
        note: "The operator session is gone — sign in again.",
        announcement: null,
      };
    }
    if (!isValidAudience(data.audience)) {
      return {
        authorized: true,
        ok: false,
        note: "That audience is not one of the house departments.",
        announcement: null,
      };
    }
    const stored = await postAnnouncementRecord({
      text: data.text,
      audience: data.audience,
    });
    if (!stored) {
      return {
        authorized: true,
        ok: false,
        note: "The announcements live on the core machine — no local store here.",
        announcement: null,
      };
    }
    return {
      authorized: true,
      ok: true,
      note:
        stored.audience === "everyone"
          ? "Sent to everyone. It stands in their notifications now."
          : `Sent to ${stored.audienceLabel}. It stands in their notifications now.`,
      announcement: stored,
    };
  });

/* --------------------- the Captain's own record view --------------------- */

export interface OperatorAnnouncementsView {
  authorized: boolean;
  storageAvailable: boolean;
  /** Every announcement on the record, newest first. */
  announcements: Announcement[];
}

export const getOperatorAnnouncements = createServerFn({ method: "POST" })
  .validator((input: unknown): { accessToken: string } => {
    if (!isRecord(input)) throw new Error("Invalid announcements request.");
    const accessToken = cleanAccessToken(input["accessToken"]);
    if (!accessToken) throw new Error("Invalid announcements request.");
    return { accessToken };
  })
  .handler(async ({ data }): Promise<OperatorAnnouncementsView> => {
    if (!(await operatorAuthorized(data.accessToken))) {
      return { authorized: false, storageAvailable: false, announcements: [] };
    }
    const store = await getAnnouncementsStore();
    if (!store) return { authorized: true, storageAvailable: false, announcements: [] };
    const file = await store.read();
    return {
      authorized: true,
      storageAvailable: true,
      announcements: [...file.announcements].sort((a, b) => b.at - a.at),
    };
  });

/* ------------------------------ Violet's door ------------------------------ */

export type VioletAnnouncementsInput = { token: string };

export const getVioletAnnouncements = createServerFn({ method: "POST" })
  .validator((input: unknown): VioletAnnouncementsInput => {
    if (!isRecord(input)) throw new Error("Invalid announcements request.");
    const token = cleanSideToken(input["token"]);
    if (!token) throw new Error("Invalid announcements request.");
    return { token };
  })
  .handler(async ({ data }): Promise<ReaderAnnouncementsView> => {
    if (!(await violetSessionValid(data.token))) return SIGNED_OUT_VIEW;
    return readerView("violet");
  });

export type MarkReadInput = { token: string; announcementId: string };

export type MarkReadResult = { signedIn: boolean; ok: boolean; note: string };

export const markVioletAnnouncementRead = createServerFn({ method: "POST" })
  .validator((input: unknown): MarkReadInput => {
    if (!isRecord(input)) throw new Error("Invalid mark-read request.");
    const token = cleanSideToken(input["token"]);
    const announcementId =
      typeof input["announcementId"] === "string" ? input["announcementId"] : "";
    if (!token || !announcementId) throw new Error("Invalid mark-read request.");
    return { token, announcementId };
  })
  .handler(async ({ data }): Promise<MarkReadResult> => {
    if (!(await violetSessionValid(data.token))) {
      return { signedIn: false, ok: false, note: "Your session has ended — sign in again." };
    }
    const found = await markAnnouncementReadRecord(data.announcementId, "violet");
    return found
      ? { signedIn: true, ok: true, note: "Marked read." }
      : { signedIn: true, ok: false, note: "That announcement is not on the record." };
  });
