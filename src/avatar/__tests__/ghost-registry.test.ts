/**
 * THE GHOST REGISTRY — IN AND OUT (owner orders 2026-12-09,
 * the expanded pass): ghost agents apply, the application
 * fills a slot as APPLIED and seats nobody; the owner seats
 * on his word; rotation frees the slot. A filled record
 * carries name, email, location, and one of his four jobs.
 * The export judges the IEM door: only an ACTIVE agent may
 * sign in. Ghost agents never reach this construct — there
 * is no applicant surface here, only the owner's desk.
 */
import { describe, expect, it } from "vitest";
import { agentSlots } from "../ghostAgents";
import {
  GHOST_ROLES,
  buildGhostApplication,
  buildGhostRegistryExport,
  markGhostRegistration,
  nextFreeGhostNumber,
  parseGhostApplicationPayload,
  registrySlotCounts,
  sanitizeGhostRegistryFile,
  slotsWithRegistrations,
  type GhostRegistryFile,
} from "../ghostRegistry";

const empty: GhostRegistryFile = { registrations: [] };
const base = {
  name: "Test Person",
  email: "person@example.com",
  location: "Mobile, Alabama",
  role: "customer-hunter" as const,
  at: 1_700_000_000_000,
};

function applied(file: GhostRegistryFile, overrides = {}) {
  const built = buildGhostApplication(file, { ...base, ...overrides });
  if (!built.ok) throw new Error(`application should build: ${built.reason}`);
  return { registration: built.registration, file: { registrations: [...file.registrations, built.registration] } };
}

describe("the jobs", () => {
  it("are exactly the four the owner named", () => {
    expect(GHOST_ROLES.map((r) => r.role)).toEqual([
      "customer-hunter",
      "information-hunter",
      "security-1099",
      "it-agent",
    ]);
  });
});

describe("the application", () => {
  it("fills the next free slot as applied — and seats nobody", () => {
    const { registration, file } = applied(empty);
    expect(registration.number).toBe(nextFreeGhostNumber(empty));
    expect(registration.status).toBe("applied");
    expect(registration.seatedAt).toBeNull();
    expect(registration.name).toBe("Test Person");
    expect(registration.email).toBe("person@example.com");
    expect(registration.location).toBe("Mobile, Alabama");
    expect(registration.role).toBe("customer-hunter");
    expect(file.registrations).toHaveLength(1);
    // Not seated means the IEM door stays shut.
    const exp = buildGhostRegistryExport(file, base.at);
    expect(exp.agents[0]?.maySignIn).toBe(false);
  });

  it("honors a requested ghost number and refuses straight, held, and taken numbers", () => {
    const { file } = applied(empty, { requestedNumber: 42 });
    const again = buildGhostApplication(file, { ...base, requestedNumber: 42 });
    expect(again.ok).toBe(false);
    for (const number of [0, 1, 7, 11, 16, 186, 15]) {
      expect(buildGhostApplication(empty, { ...base, requestedNumber: number }).ok).toBe(false);
    }
  });

  it("needs name, real email, location, and a house job", () => {
    expect(buildGhostApplication(empty, { ...base, name: " " }).ok).toBe(false);
    expect(buildGhostApplication(empty, { ...base, email: "nope" }).ok).toBe(false);
    expect(buildGhostApplication(empty, { ...base, location: "" }).ok).toBe(false);
  });
});

describe("the lifecycle — in and out", () => {
  it("the owner's mark seats; rotation frees the slot for the next application", () => {
    const { registration, file } = applied(empty);
    const seated = markGhostRegistration(file, registration.id, "active", base.at + 1);
    if (!seated.ok) throw new Error(seated.reason);
    expect(seated.file.registrations[0]?.status).toBe("active");
    expect(seated.file.registrations[0]?.seatedAt).toBe(base.at + 1);
    expect(buildGhostRegistryExport(seated.file, base.at).agents[0]?.maySignIn).toBe(true);

    const out = markGhostRegistration(seated.file, registration.id, "vacated", base.at + 2);
    if (!out.ok) throw new Error(out.reason);
    expect(out.file.registrations[0]?.status).toBe("vacated");
    expect(buildGhostRegistryExport(out.file, base.at).agents[0]?.maySignIn).toBe(false);
    // The number is free again.
    expect(nextFreeGhostNumber(out.file)).toBe(registration.number);
    const next = buildGhostApplication(out.file, { ...base, requestedNumber: registration.number });
    expect(next.ok).toBe(true);
  });

  it("a vacated registration cannot be re-seated by a mark — a new application fills the slot", () => {
    const { registration, file } = applied(empty);
    const out = markGhostRegistration(file, registration.id, "vacated", base.at + 1);
    if (!out.ok) throw new Error(out.reason);
    expect(markGhostRegistration(out.file, registration.id, "active", base.at + 2).ok).toBe(false);
  });
});

describe("slots merged with the registry", () => {
  it("filled slots show applied and active; the counts still reconcile to the whole space", () => {
    const first = applied(empty);
    const second = applied(first.file, { name: "Second Person", email: "second@example.com" });
    const seated = markGhostRegistration(second.file, second.registration.id, "active", base.at + 1);
    if (!seated.ok) throw new Error(seated.reason);
    const slots = slotsWithRegistrations(agentSlots(), seated.file);
    const counts = registrySlotCounts(slots);
    expect(counts).toEqual({ seated: 6, held: 1, applied: 1, active: 1, vacant: 991, total: 1000 });
    expect(counts.seated + counts.held + counts.applied + counts.active + counts.vacant).toBe(1000);
    const filled = slots.find((s) => s.number === second.registration.number);
    expect(filled?.state).toBe("active");
    expect(filled?.name).toBe("Second Person");
    expect(filled?.role).toBe("customer-hunter");
    // Vacant slots still carry nothing.
    for (const slot of slots) {
      if (slot.state === "vacant") {
        expect(slot.name).toBeNull();
        expect(slot.role).toBeNull();
      }
    }
  });
});

describe("the export for the IEM website", () => {
  it("carries the full record and judges sign in by status alone", () => {
    const { registration, file } = applied(empty, { role: "security-1099", location: "Mobile, Alabama" });
    const exp = buildGhostRegistryExport(file, base.at);
    expect(exp.version).toBe(1);
    expect(exp.agents).toHaveLength(1);
    expect(exp.agents[0]).toMatchObject({
      number: registration.number,
      designation: `Ghost ${String(registration.number).padStart(3, "0")}`,
      name: "Test Person",
      email: "person@example.com",
      location: "Mobile, Alabama",
      role: "security-1099",
      status: "applied",
      maySignIn: false,
    });
    expect(exp.agents[0]?.roleLabel).toContain("1099");
  });
});

describe("the IEM intake payload — applications arriving from the website", () => {
  it("parses the application's own fields and nothing else", () => {
    const parsed = parseGhostApplicationPayload(
      {
        name: "Web Applicant",
        email: "web@example.com",
        location: "Mobile, Alabama",
        role: "information-hunter",
        // An arriving payload cannot seat itself: a status
        // riding in is ignored, never honored.
        status: "active",
        seatedAt: 123,
      },
      base.at,
    );
    if (!parsed.ok) throw new Error(parsed.reason);
    expect(parsed.input.requestedNumber).toBeNull();
    const built = buildGhostApplication(empty, parsed.input);
    if (!built.ok) throw new Error(built.reason);
    expect(built.registration.status).toBe("applied");
    expect(built.registration.seatedAt).toBeNull();
    expect(built.registration.role).toBe("information-hunter");
  });

  it("refuses malformed payloads field by field", () => {
    expect(parseGhostApplicationPayload(null, base.at).ok).toBe(false);
    expect(parseGhostApplicationPayload({ email: "a@b.co", location: "X", role: "it-agent" }, base.at).ok).toBe(false);
    expect(parseGhostApplicationPayload({ name: "A", email: "a@b.co", location: "X", role: "chief" }, base.at).ok).toBe(false);
    expect(
      parseGhostApplicationPayload(
        { name: "A", email: "a@b.co", location: "X", role: "it-agent", requestedNumber: 4.5 },
        base.at,
      ).ok,
    ).toBe(false);
    const numbered = parseGhostApplicationPayload(
      { name: "A", email: "a@b.co", location: "X", role: "it-agent", requestedNumber: 42 },
      base.at,
    );
    if (!numbered.ok) throw new Error(numbered.reason);
    expect(numbered.input.requestedNumber).toBe(42);
  });
});

describe("the file sanitizer", () => {
  it("drops straight and held numbers and incoherent lifecycles", () => {
    const file = sanitizeGhostRegistryFile({
      registrations: [
        { id: "a", number: 42, name: "A", email: "a@example.com", location: "Mobile", role: "it-agent", status: "applied", appliedAt: 1, seatedAt: null, vacatedAt: null },
        { id: "b", number: 7, name: "B", email: "b@example.com", location: "Mobile", role: "it-agent", status: "applied", appliedAt: 1, seatedAt: null, vacatedAt: null },
        { id: "c", number: 15, name: "C", email: "c@example.com", location: "Mobile", role: "it-agent", status: "applied", appliedAt: 1, seatedAt: null, vacatedAt: null },
        { id: "d", number: 43, name: "D", email: "d@example.com", location: "Mobile", role: "it-agent", status: "active", appliedAt: 1, seatedAt: null, vacatedAt: null },
        { id: "e", number: 42, name: "E", email: "e@example.com", location: "Mobile", role: "it-agent", status: "applied", appliedAt: 2, seatedAt: null, vacatedAt: null },
      ],
    });
    // Only the first stands: straight/held dropped, the
    // seatless "active" dropped, one live per number.
    expect(file.registrations.map((r) => r.id)).toEqual(["a"]);
  });
});
