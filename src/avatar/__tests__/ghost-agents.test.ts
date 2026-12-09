/**
 * THE AGENT NUMBERS — STRAIGHT, HELD, AND GHOST (owner
 * orders 2026-12-07): the pool holds every unoccupied
 * number EXCEPT the held 015; the straight roster is
 * exactly the owner's named agents (Zero, One, 007, 011,
 * 16, 186); a ghost number never designates as "Agent";
 * and an invitation draft refuses — in code — any number
 * that is not a ghost number. Nothing here sends anything:
 * the module has no send, and the email it builds is a
 * draft that states the class plainly.
 */
import { describe, expect, it } from "vitest";
import {
  STRAIGHT_AGENTS,
  agentSlotCounts,
  agentSlots,
  buildGhostInvitationDraft,
  classOfNumber,
  designationFor,
  ghostInvitationEmail,
  ghostPool,
  ghostPoolCount,
  isGhostNumber,
  sanitizeGhostInvitationFile,
} from "../ghostAgents";

describe("the straight roster", () => {
  it("is exactly the owner's named agents", () => {
    const numbers = STRAIGHT_AGENTS.map((a) => a.number).sort((x, y) => x - y);
    expect(numbers).toEqual([0, 1, 7, 11, 16, 186]);
    const byNumber = new Map(STRAIGHT_AGENTS.map((a) => [a.number, a]));
    expect(byNumber.get(0)?.designation).toBe("Agent Zero");
    expect(byNumber.get(1)?.designation).toBe("Agent One");
    expect(byNumber.get(7)?.name).toBe("Britt Britt");
    expect(byNumber.get(11)?.name).toBe("Violet Hernandez");
    expect(byNumber.get(16)?.designation).toBe("Agent 16");
    expect(byNumber.get(186)?.name).toBe("Jonathan Carson");
  });
});

describe("the ghost pool", () => {
  it("excludes every straight number and the held 015", () => {
    const pool = ghostPool();
    const numbers = new Set(pool.map((e) => e.number));
    for (const straight of [0, 1, 7, 11, 16, 186]) {
      expect(numbers.has(straight)).toBe(false);
    }
    expect(numbers.has(15)).toBe(false);
    expect(classOfNumber(15)).toBe("held");
    expect(isGhostNumber(15)).toBe(false);
    // 1000 numbers in the space, 6 straight, 1 held.
    expect(ghostPoolCount()).toBe(993);
    expect(pool).toHaveLength(993);
  });

  it("a ghost number never designates as an agent", () => {
    for (const entry of ghostPool()) {
      expect(entry.designation).toBe(`Ghost ${String(entry.number).padStart(3, "0")}`);
      expect(entry.designation.startsWith("Agent")).toBe(false);
      expect(designationFor(entry.number)).toBe(entry.designation);
    }
    expect(designationFor(7)).toBe("Agent 007");
    expect(designationFor(15)).toBe("Agent 015");
    expect(designationFor(1000)).toBeNull();
  });
});

describe("the slots — the whole space as empty structure", () => {
  it("reconciles: seated + held + vacant = the full number range", () => {
    const counts = agentSlotCounts();
    expect(counts.total).toBe(1000);
    expect(counts.seated).toBe(6);
    expect(counts.held).toBe(1);
    expect(counts.vacant).toBe(993);
    expect(counts.seated + counts.held + counts.vacant).toBe(counts.total);
    expect(counts.vacant).toBe(ghostPoolCount());
    const slots = agentSlots();
    expect(slots).toHaveLength(1000);
    expect(slots.map((s) => s.number)).toEqual(Array.from({ length: 1000 }, (_, i) => i));
  });

  it("a vacant slot is empty: no name, no email, no invitation, no extra fields", () => {
    for (const slot of agentSlots()) {
      // The slot shape is exactly four fields — there is no
      // field on a slot that could carry an email, an
      // invitation, an account, or an enrollment.
      expect(Object.keys(slot).sort()).toEqual(["designation", "name", "number", "state"]);
      if (slot.state === "vacant") {
        expect(slot.name).toBeNull();
        expect(slot.designation).toBe(`Ghost ${String(slot.number).padStart(3, "0")}`);
      }
      if (slot.state === "held") expect(slot.name).toBeNull();
    }
  });

  it("015 is held, 16 is the assistant's, and 7 stands designated but unenrolled", () => {
    const byNumber = new Map(agentSlots().map((s) => [s.number, s]));
    expect(byNumber.get(15)?.state).toBe("held");
    expect(byNumber.get(15)?.designation).toBe("Agent 015");
    expect(byNumber.get(16)?.state).toBe("seated");
    expect(byNumber.get(16)?.designation).toBe("Agent 16");
    // 007 stands on the roster by the owner's naming — and
    // nothing in the slot structure enrolls her: a slot
    // carries a designation and a name, never an account.
    expect(byNumber.get(7)?.state).toBe("seated");
    expect(byNumber.get(7)?.designation).toBe("Agent 007");
    expect(byNumber.get(7)?.name).toBe("Britt Britt");
  });
});

describe("invitation drafts", () => {
  const base = { inviteeName: "Test Person", inviteeEmail: "person@example.com", at: 1_700_000_000_000 };

  it("drafts a ghost number and nothing else moves", () => {
    const built = buildGhostInvitationDraft({ ...base, number: 42 });
    expect(built.ok).toBe(true);
    if (built.ok) {
      expect(built.invitation.status).toBe("draft");
      expect(built.invitation.sentAt).toBeNull();
      expect(built.invitation.number).toBe(42);
    }
  });

  it("refuses straight numbers and the held 015, in code", () => {
    for (const number of [0, 1, 7, 11, 16, 186]) {
      const built = buildGhostInvitationDraft({ ...base, number });
      expect(built.ok).toBe(false);
    }
    const held = buildGhostInvitationDraft({ ...base, number: 15 });
    expect(held.ok).toBe(false);
    if (!held.ok) expect(held.reason).toContain("held for somebody else");
  });

  it("the draft email states the class plainly and carries no hyphens", () => {
    const built = buildGhostInvitationDraft({ ...base, number: 42 });
    if (!built.ok) throw new Error("draft should build");
    const email = ghostInvitationEmail(built.invitation);
    expect(email.subject).toContain("Ghost 042");
    expect(email.body).toContain("Ghost 042");
    expect(email.body).toContain("not a straight agent number");
    expect(email.body).not.toContain("-");
  });

  it("the file sanitizer drops straight and held numbers outright", () => {
    const file = sanitizeGhostInvitationFile({
      invitations: [
        { id: "a", number: 42, inviteeName: "A", inviteeEmail: "a@example.com", status: "draft", createdAt: 1, sentAt: null },
        { id: "b", number: 7, inviteeName: "B", inviteeEmail: "b@example.com", status: "draft", createdAt: 1, sentAt: null },
        { id: "c", number: 15, inviteeName: "C", inviteeEmail: "c@example.com", status: "draft", createdAt: 1, sentAt: null },
        { id: "d", number: 42, inviteeName: "D", inviteeEmail: "d@example.com", status: "draft", createdAt: 2, sentAt: null },
      ],
    });
    // Only the first ghost draft stands: straight/held are
    // dropped, and one live invitation per number holds.
    expect(file.invitations.map((i) => i.id)).toEqual(["a"]);
  });
});
