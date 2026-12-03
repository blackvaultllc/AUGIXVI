/**
 * THE ANNOUNCEMENTS DOORWAY — Khadija's side of the Captain's
 * announcement button (owner order 2026-12-03).
 * GET /api/learner/announcements brings her the announcements
 * that stand for her — sent to everyone, or to her department,
 * the Academy — unread first; POST {announcementId} marks one
 * read on her mark.
 *
 * This doorway is on her allowlist BY DESIGN, under the same
 * law as her request doorway, read in the other direction: the
 * only words that come back through it are her father's own
 * announcements to her. It opens no content, no tool, and no
 * surface beyond them; her education wall is unchanged in
 * every other respect.
 */
import {
  getAnnouncementsStore,
  markAnnouncementReadRecord,
} from "../announcementsStore.server";
import { announcementsForReader, unreadAnnouncementCount } from "../announcements";

/** GET /api/learner/announcements — her announcements, unread first. */
export async function handleLearnerAnnouncementsGet(): Promise<Response> {
  const store = await getAnnouncementsStore();
  if (!store) {
    return Response.json(
      { ok: false, available: false, announcements: [], unread: 0 },
      { status: 503 },
    );
  }
  const file = await store.read();
  return Response.json({
    ok: true,
    available: true,
    announcements: announcementsForReader(file, "khadija"),
    unread: unreadAnnouncementCount(file, "khadija"),
  });
}

/** POST /api/learner/announcements — mark one of hers read. */
export async function handleLearnerAnnouncementsPost(request: Request): Promise<Response> {
  let body: { announcementId?: unknown };
  try {
    body = (await request.json()) as { announcementId?: unknown };
  } catch {
    return Response.json({ error: "That was not JSON." }, { status: 400 });
  }
  const announcementId =
    typeof body.announcementId === "string" ? body.announcementId : "";
  if (!announcementId) {
    return Response.json({ error: "No announcement was named." }, { status: 400 });
  }
  const found = await markAnnouncementReadRecord(announcementId, "khadija");
  if (!found) {
    return Response.json(
      { ok: false, reason: "That announcement is not on the record." },
      { status: 404 },
    );
  }
  return Response.json({ ok: true });
}
