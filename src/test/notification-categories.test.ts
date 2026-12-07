/**
 * NOTIFICATION CATEGORIES (owner order 2026-12-07, the
 * inbox rebuild): every entry lands in exactly one of the
 * three tabs — DEITIES, CONTRACTS, AGENTS — by its sender's
 * role in the house, and nothing is hidden or lost. These
 * tests pin the resolution: the source record first, a known
 * sender named in the title next, the kind default last —
 * including the two cases on the Captain's own record: his
 * mother Sandra's word about her Praise God page (Agents —
 * his people) and Richard Davis's message through his
 * shared page (Contracts).
 */
import { describe, expect, it } from "vitest";
import {
  categorizeNotifications,
  notificationSender,
  notificationTab,
} from "../avatar/notificationCategories";
import type { AnubisNotification } from "../avatar/cameras/anubisInbox";
import type { SectionRequest } from "../avatar/sectionRequests";

function entry(partial: Partial<AnubisNotification>): AnubisNotification {
  return {
    id: "ntf-1",
    at: 1_700_000_000_000,
    kind: "system",
    title: "Core activity",
    text: "The core did a thing.",
    sourceEventId: "evt-1",
    cameraId: "",
    cameraName: "",
    still: "",
    reasoning: "",
    read: false,
    ...partial,
  };
}

const violetRequest: SectionRequest = {
  id: "req-1",
  at: 1_700_000_000_000,
  from: "violet",
  fromName: "Violet Hernandez",
  text: "MESSAGE — the finance page needs a second chart.",
};
const requestsById = new Map([[violetRequest.id, violetRequest]]);

describe("notification categories", () => {
  it("the house's own kinds stand under Deities", () => {
    expect(notificationTab(entry({ kind: "system" }))).toBe("deities");
    expect(notificationTab(entry({ kind: "suggestion" }))).toBe("deities");
    expect(notificationTab(entry({ kind: "capture", cameraName: "Front door" }))).toBe("deities");
    expect(notificationTab(entry({ kind: "announcement" }))).toBe("deities");
  });

  it("a request resolves its sender from the source record — Violet stands under Agents", () => {
    const e = entry({
      kind: "request",
      title: "Violet asks for something to be added",
      sourceEventId: "req-1",
    });
    expect(notificationTab(e, requestsById)).toBe("agents");
    expect(notificationSender(e, requestsById)).toEqual({
      name: "Violet Hernandez",
      role: "Agent 011 — Finance",
    });
  });

  it("Richard Davis's message through his shared page stands under Contracts", () => {
    const e = entry({
      kind: "system",
      title: "Richard Davis — a message from his shared page",
      text: "Richard Davis: the drone page looks right; one question on the timeline.",
    });
    expect(notificationTab(e)).toBe("contracts");
    expect(notificationSender(e).name).toBe("Richard Davis");
  });

  it("his mother Sandra's word about her Praise God page stands under Agents", () => {
    const e = entry({
      kind: "system",
      title: "Sandra Hall — a note from the Praise God page",
      text: "Sandra Hall wrote through the feedback box on her Praise God page.",
    });
    expect(notificationTab(e)).toBe("agents");
    expect(notificationSender(e).role).toContain("Praise God");
  });

  it("an announcement ABOUT a contract user is still the Captain's word — Deities", () => {
    const e = entry({
      kind: "announcement",
      title: "Announcement sent",
      text: "The Captain's announcement to Richard Davis's department stands on the record.",
    });
    expect(notificationTab(e)).toBe("deities");
  });

  it("a request with no resolvable sender still lands — Agents, its closest tab", () => {
    const e = entry({ kind: "request", title: "A request for you", sourceEventId: "req-x" });
    expect(notificationTab(e, new Map())).toBe("agents");
  });

  it("nothing is hidden or lost: every entry lands in exactly one tab", () => {
    const entries = [
      entry({ id: "a", kind: "system" }),
      entry({ id: "b", kind: "capture", cameraName: "Porch" }),
      entry({ id: "c", kind: "request", sourceEventId: "req-1", title: "Violet asks" }),
      entry({ id: "d", kind: "system", title: "Richard Davis — his shared page" }),
      entry({ id: "e", kind: "request", sourceEventId: "req-unknown", title: "A request" }),
      entry({ id: "f", kind: "announcement", title: "Announcement" }),
    ];
    const piles = categorizeNotifications(entries, requestsById);
    const placed = [...piles.deities, ...piles.contracts, ...piles.agents];
    expect(placed.map((p) => p.id).sort()).toEqual(["a", "b", "c", "d", "e", "f"]);
    expect(piles.contracts.map((p) => p.id)).toEqual(["d"]);
    expect(piles.agents.map((p) => p.id).sort()).toEqual(["c", "e"]);
    expect(piles.deities.map((p) => p.id).sort()).toEqual(["a", "b", "f"]);
  });
});
