/**
 * NOTIFICATION REPLIES (owner order 2026-12-07): the pure
 * half of his in-place replies — the media kinds the house
 * takes (a picture, an audio clip, a video; nothing else),
 * the stored-name safety, the record sanitizer, and the
 * thread read (one entry's replies, oldest first).
 */
import { describe, expect, it } from "vitest";
import {
  repliesForEntry,
  replyMediaKind,
  replyStoredName,
  sanitizeRepliesFile,
  sanitizeReply,
  type NotificationReply,
} from "../avatar/notificationReplies";

function reply(partial: Partial<NotificationReply>): NotificationReply {
  return {
    id: "reply-1",
    at: 1000,
    entryId: "ntf-1",
    toName: "Violet Hernandez",
    text: "On it.",
    attachment: null,
    delivery: "Recorded in this thread on the core.",
    ...partial,
  };
}

describe("notification replies — the pure law", () => {
  it("takes a picture, an audio clip, and a video — and nothing else", () => {
    expect(replyMediaKind("image/png")).toBe("image");
    expect(replyMediaKind("audio/mpeg")).toBe("audio");
    expect(replyMediaKind("video/mp4")).toBe("video");
    expect(replyMediaKind("application/pdf")).toBeNull();
    expect(replyMediaKind("text/html")).toBeNull();
    expect(replyMediaKind("")).toBeNull();
  });

  it("the stored name is the reply's own id plus a cleaned extension — never a path", () => {
    expect(replyStoredName("reply-9", "photo.final.PNG")).toBe("reply-9.png");
    const hostile = replyStoredName("reply-9", "../../etc/passwd");
    expect(hostile.startsWith("reply-9.")).toBe(true);
    expect(hostile).not.toContain("/");
    expect(hostile).not.toContain("..");
    expect(replyStoredName("reply-9", "noext")).toBe("reply-9");
  });

  it("a stored reply survives the sanitizer in its exact shape — and a false one does not", () => {
    const good = reply({
      attachment: {
        fileName: "site.jpg",
        storedName: "reply-1.jpg",
        mediaKind: "image",
        mime: "image/jpeg",
      },
    });
    expect(sanitizeReply(good)).toEqual(good);
    // An attachment whose claimed kind disagrees with its MIME is refused.
    expect(
      sanitizeReply(
        reply({
          attachment: {
            fileName: "x.jpg",
            storedName: "reply-1.jpg",
            mediaKind: "video",
            mime: "image/jpeg",
          },
        }),
      )?.attachment,
    ).toBeNull();
    // A stored name carrying a path is refused outright at the file level.
    const file = sanitizeRepliesFile({
      replies: [
        reply({
          id: "reply-bad",
          attachment: {
            fileName: "x.jpg",
            storedName: "../secret.jpg",
            mediaKind: "image",
            mime: "image/jpeg",
          },
        }),
        reply({ id: "reply-good" }),
      ],
    });
    expect(file.replies.map((r) => r.id)).toEqual(["reply-bad", "reply-good"]);
    expect(file.replies[0]?.attachment).toBeNull();
    expect(sanitizeReply({ id: 4 })).toBeNull();
    expect(sanitizeRepliesFile(null)).toEqual({ replies: [] });
  });

  it("the thread reads one entry's replies, oldest first", () => {
    const replies = [
      reply({ id: "r2", at: 2000, entryId: "ntf-1" }),
      reply({ id: "r1", at: 1000, entryId: "ntf-1" }),
      reply({ id: "r3", at: 500, entryId: "ntf-2" }),
    ];
    expect(repliesForEntry(replies, "ntf-1").map((r) => r.id)).toEqual(["r1", "r2"]);
    expect(repliesForEntry(replies, "ntf-none")).toEqual([]);
  });
});
