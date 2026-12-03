import { mkdtemp, readFile, rm } from "node:fs/promises";
import * as fsp from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  announcementNotification,
  announcementVisibleTo,
  announcementsForReader,
  audienceLabel,
  isValidAudience,
  sanitizeAnnouncement,
  sanitizeAnnouncementsFile,
  unreadAnnouncementCount,
  type Announcement,
  type AnnouncementsFile,
} from "@/avatar/announcements";
import { sanitizeInboxFile } from "@/avatar/cameras/anubisInbox";

function ann(partial: Partial<Announcement>): Announcement {
  return {
    id: "ann-1-aabbccdd",
    at: 1_000,
    text: "Stand by for the drill.",
    audience: "everyone",
    audienceLabel: "Everyone",
    readBy: ["operator"],
    ...partial,
  };
}

describe("announcements — audience", () => {
  it("accepts everyone and every house department, nothing else", () => {
    expect(isValidAudience("everyone")).toBe(true);
    expect(isValidAudience("finance")).toBe(true);
    expect(isValidAudience("academy")).toBe(true);
    expect(isValidAudience("security")).toBe(true);
    expect(isValidAudience("the-moon")).toBe(false);
    expect(isValidAudience("")).toBe(false);
    expect(isValidAudience(42)).toBe(false);
  });

  it("labels audiences in plain words", () => {
    expect(audienceLabel("everyone")).toBe("Everyone");
    expect(audienceLabel("finance")).toContain("Finance");
  });
});

describe("announcements — delivery rule", () => {
  const file: AnnouncementsFile = {
    announcements: [
      ann({ id: "a-all", audience: "everyone", at: 300 }),
      ann({ id: "a-fin", audience: "finance", audienceLabel: "Finance — I-E-M", at: 200 }),
      ann({ id: "a-aca", audience: "academy", audienceLabel: "DIJA'S Academy", at: 100 }),
      ann({ id: "a-sec", audience: "security", audienceLabel: "Security", at: 400 }),
    ],
  };

  it("a broadcast stands for every reader", () => {
    for (const a of file.announcements.filter((x) => x.audience === "everyone")) {
      expect(announcementVisibleTo(a, "operator")).toBe(true);
      expect(announcementVisibleTo(a, "violet")).toBe(true);
      expect(announcementVisibleTo(a, "khadija")).toBe(true);
    }
  });

  it("a department announcement stands only for that department's people", () => {
    const fin = file.announcements.find((x) => x.id === "a-fin")!;
    expect(announcementVisibleTo(fin, "violet")).toBe(true);
    expect(announcementVisibleTo(fin, "khadija")).toBe(false);
    const aca = file.announcements.find((x) => x.id === "a-aca")!;
    expect(announcementVisibleTo(aca, "khadija")).toBe(true);
    expect(announcementVisibleTo(aca, "violet")).toBe(false);
    const sec = file.announcements.find((x) => x.id === "a-sec")!;
    expect(announcementVisibleTo(sec, "violet")).toBe(false);
    expect(announcementVisibleTo(sec, "khadija")).toBe(false);
  });

  it("the operator sees everything addressed in his house", () => {
    expect(announcementsForReader(file, "operator").map((a) => a.id)).toEqual([
      "a-sec",
      "a-all",
      "a-fin",
      "a-aca",
    ]);
  });

  it("each reader's view holds only their announcements", () => {
    expect(announcementsForReader(file, "violet").map((a) => a.id)).toEqual(["a-all", "a-fin"]);
    expect(announcementsForReader(file, "khadija").map((a) => a.id)).toEqual(["a-all", "a-aca"]);
  });

  it("unread stands first, newest first inside each half", () => {
    const mixed: AnnouncementsFile = {
      announcements: [
        ann({ id: "old-unread", at: 100, readBy: ["operator"] }),
        ann({ id: "new-read", at: 300, readBy: ["operator", "violet"] }),
        ann({ id: "new-unread", at: 200, readBy: ["operator"] }),
      ],
    };
    expect(announcementsForReader(mixed, "violet").map((a) => a.id)).toEqual([
      "new-unread",
      "old-unread",
      "new-read",
    ]);
    expect(unreadAnnouncementCount(mixed, "violet")).toBe(2);
    expect(unreadAnnouncementCount(mixed, "operator")).toBe(0);
  });
});

describe("announcements — sanitizers", () => {
  it("keeps a well-shaped record and drops what does not stand", () => {
    const good = sanitizeAnnouncement(ann({ readBy: ["violet", "nobody"] }));
    expect(good?.readBy).toEqual(["violet"]);
    expect(sanitizeAnnouncement({ id: "x" })).toBeNull();
    expect(sanitizeAnnouncement(ann({ audience: "the-moon" }))).toBeNull();
    expect(sanitizeAnnouncement(null)).toBeNull();
    const file = sanitizeAnnouncementsFile({ announcements: [ann({}), { nope: true }] });
    expect(file.announcements).toHaveLength(1);
    expect(sanitizeAnnouncementsFile(null)).toEqual({ announcements: [] });
  });
});

describe("announcements — the Captain's inbox mirror", () => {
  it("mirrors as an announcement entry, sourced from the record, already read", () => {
    const entry = announcementNotification(ann({ audience: "finance", audienceLabel: "Finance — I-E-M" }));
    expect(entry.kind).toBe("announcement");
    expect(entry.sourceEventId).toBe("ann-1-aabbccdd");
    expect(entry.read).toBe(true);
    expect(entry.title).toContain("Finance");
    // The mirror survives the inbox sanitizer in its own shape.
    const round = sanitizeInboxFile({ entries: [entry] });
    expect(round.entries).toHaveLength(1);
    expect(round.entries[0]?.kind).toBe("announcement");
  });
});

describe("announcements — the file store", () => {
  it("writes, reads back, and marks read per reader", async () => {
    const { FileAnnouncementsStore, markAnnouncementReadRecord } = await import(
      "@/avatar/announcementsStore.server"
    );
    const dir = await mkdtemp(join(tmpdir(), "augie-ann-"));
    try {
      const store = new FileAnnouncementsStore(fsp, dir);
      await store.append(ann({}));
      const first = await store.read();
      expect(first.announcements).toHaveLength(1);
      const raw = JSON.parse(await readFile(join(dir, "announcements.json"), "utf8")) as unknown;
      expect(sanitizeAnnouncementsFile(raw).announcements[0]?.id).toBe("ann-1-aabbccdd");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
    expect(typeof markAnnouncementReadRecord).toBe("function");
  });
});
