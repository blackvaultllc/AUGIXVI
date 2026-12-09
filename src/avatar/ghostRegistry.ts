/**
 * THE GHOST REGISTRY — IN AND OUT (owner orders 2026-12-09,
 * the expanded pass).
 *
 * Ghost agents are IN AND OUT agents, and there will be a
 * lot of them. A person applies; the application fills a
 * slot PENDING the owner's approval — an application alone
 * seats nobody, and seating is his word alone. He approves,
 * the agent serves, he rotates them out, and the slot
 * FREES. A filled slot's record carries NAME, EMAIL,
 * LOCATION, and JOB/ROLE.
 *
 * THE ACCESS BOUNDARY (absolute, his word): ghost agents
 * NEVER access this construct. It does not exist to them —
 * no surface, no mention, no path. This construct's only
 * job is to REGISTER them. The registration goes to the IEM
 * website; the IEM website is where they sign in and see
 * their own account, and it recognizes who may sign in and
 * who may not. Nothing in this module is a surface a ghost
 * agent can reach: it is the owner's registry desk, and the
 * export below is the shape the IEM side consumes.
 *
 * Plain TS, no I/O — the store and the server face read it.
 */
import {
  classOfNumber,
  designationFor,
  isGhostNumber,
  type AgentSlot,
} from "./ghostAgents";

/* ------------------------------------------------------------------ */
/* Roles — the jobs he named                                           */
/* ------------------------------------------------------------------ */

export type GhostRole = "customer-hunter" | "information-hunter" | "security-1099" | "it-agent";

export const GHOST_ROLES: readonly { role: GhostRole; label: string }[] = [
  { role: "customer-hunter", label: "Customer hunter (sales)" },
  { role: "information-hunter", label: "Information hunter" },
  { role: "security-1099", label: "1099 security agent — properties and businesses" },
  { role: "it-agent", label: "IT agent — goes out and fixes computers" },
];

export function isGhostRole(value: unknown): value is GhostRole {
  return GHOST_ROLES.some((r) => r.role === value);
}

export function ghostRoleLabel(role: GhostRole): string {
  return GHOST_ROLES.find((r) => r.role === role)!.label;
}

/* ------------------------------------------------------------------ */
/* The registration record                                             */
/* ------------------------------------------------------------------ */

/**
 * The lifecycle: "applied" (the application filled the slot;
 * pending the owner's approval — NOT seated) → "active"
 * (seated on the owner's word; serving) → "vacated" (rotated
 * out; the slot is free again). The record is kept after
 * vacating as the history of who held the number.
 */
export type GhostRegistrationStatus = "applied" | "active" | "vacated";

export interface GhostRegistration {
  id: string;
  /** A GHOST number — never straight, never held. */
  number: number;
  name: string;
  email: string;
  location: string;
  role: GhostRole;
  status: GhostRegistrationStatus;
  appliedAt: number;
  /** Set only when the OWNER seats the agent. */
  seatedAt: number | null;
  /** Set only when the OWNER rotates the agent out. */
  vacatedAt: number | null;
}

export interface GhostRegistryFile {
  registrations: GhostRegistration[];
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function sanitizeGhostRegistration(value: unknown): GhostRegistration | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Partial<GhostRegistration>;
  if (typeof v.id !== "string" || v.id.length === 0 || v.id.length > 80) return null;
  if (typeof v.number !== "number" || !isGhostNumber(v.number)) return null;
  if (typeof v.name !== "string" || v.name.trim().length === 0 || v.name.length > 120) return null;
  if (typeof v.email !== "string" || v.email.length > 200 || !EMAIL_PATTERN.test(v.email)) return null;
  if (typeof v.location !== "string" || v.location.trim().length === 0 || v.location.length > 160) return null;
  if (!isGhostRole(v.role)) return null;
  if (v.status !== "applied" && v.status !== "active" && v.status !== "vacated") return null;
  if (typeof v.appliedAt !== "number" || !Number.isFinite(v.appliedAt)) return null;
  if (v.seatedAt !== null && (typeof v.seatedAt !== "number" || !Number.isFinite(v.seatedAt))) return null;
  if (v.vacatedAt !== null && (typeof v.vacatedAt !== "number" || !Number.isFinite(v.vacatedAt))) return null;
  // The lifecycle must agree with itself: an agent who was
  // never seated was never vacated from a seat.
  if (v.status === "active" && v.seatedAt === null) return null;
  if (v.status === "vacated" && v.vacatedAt === null) return null;
  return {
    id: v.id,
    number: v.number,
    name: v.name.trim(),
    email: v.email.trim(),
    location: v.location.trim(),
    role: v.role,
    status: v.status,
    appliedAt: v.appliedAt,
    seatedAt: v.seatedAt,
    vacatedAt: v.vacatedAt,
  };
}

export function sanitizeGhostRegistryFile(value: unknown): GhostRegistryFile {
  if (!value || typeof value !== "object") return { registrations: [] };
  const raw = (value as { registrations?: unknown }).registrations;
  if (!Array.isArray(raw)) return { registrations: [] };
  const registrations: GhostRegistration[] = [];
  const liveNumbers = new Set<number>();
  for (const item of raw) {
    const clean = sanitizeGhostRegistration(item);
    if (!clean) continue;
    // One live registration per number: a number holding an
    // applied or active agent is not free for another.
    if (clean.status !== "vacated") {
      if (liveNumbers.has(clean.number)) continue;
      liveNumbers.add(clean.number);
    }
    registrations.push(clean);
  }
  return { registrations };
}

/** The live (applied or active) registration on a number, if any. */
export function liveRegistrationFor(
  file: GhostRegistryFile,
  number: number,
): GhostRegistration | null {
  return file.registrations.find((r) => r.number === number && r.status !== "vacated") ?? null;
}

/** The lowest ghost number with no live registration — the next free slot. */
export function nextFreeGhostNumber(file: GhostRegistryFile): number | null {
  for (let n = 0; n <= 999; n++) {
    if (isGhostNumber(n) && !liveRegistrationFor(file, n)) return n;
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* The agent application — its submission fills a slot, pending him    */
/* ------------------------------------------------------------------ */

/**
 * THE SPECIAL AGENT APPLICATION: the record a person's
 * application makes. The fields are the contract — name,
 * email, location, and the job they are applying for. (The
 * applicant facing form lives on the IEM website, the
 * separate pass; this is the registry side it feeds.)
 *
 * The application fills a slot as "applied". It seats
 * NOBODY: the seat comes only when the owner approves.
 */
export interface GhostApplicationInput {
  name: string;
  email: string;
  location: string;
  role: GhostRole;
  /** The number asked for, if any; otherwise the next free slot. */
  requestedNumber?: number | null;
  at: number;
}

export function buildGhostApplication(
  file: GhostRegistryFile,
  input: GhostApplicationInput,
): { ok: true; registration: GhostRegistration } | { ok: false; reason: string } {
  const name = input.name.trim();
  const email = input.email.trim();
  const location = input.location.trim();
  if (!name) return { ok: false, reason: "The application needs the person's name." };
  if (!EMAIL_PATTERN.test(email)) return { ok: false, reason: "The application needs a real email address." };
  if (!location) return { ok: false, reason: "The application needs the person's location." };
  if (!isGhostRole(input.role)) return { ok: false, reason: "The application needs one of the house's jobs." };

  let number: number;
  if (input.requestedNumber !== null && input.requestedNumber !== undefined) {
    const cls = classOfNumber(input.requestedNumber);
    if (cls === null) return { ok: false, reason: "That is not an agent number in the house's space (0 to 999)." };
    if (cls === "straight") {
      return { ok: false, reason: `${designationFor(input.requestedNumber)} is a straight agent's number — it is never the pool's to give.` };
    }
    if (cls === "held") {
      return { ok: false, reason: "015 is held for somebody else, by the owner's standing word. It is not in the ghost pool." };
    }
    if (liveRegistrationFor(file, input.requestedNumber)) {
      return { ok: false, reason: `Ghost ${String(input.requestedNumber).padStart(3, "0")} already holds a live registration — the slot is not free.` };
    }
    number = input.requestedNumber;
  } else {
    const free = nextFreeGhostNumber(file);
    if (free === null) return { ok: false, reason: "The pool is full — no ghost number is free." };
    number = free;
  }

  return {
    ok: true,
    registration: {
      id: `ghost-reg-${number}-${input.at}`,
      number,
      name,
      email,
      location,
      role: input.role,
      status: "applied",
      appliedAt: input.at,
      seatedAt: null,
      vacatedAt: null,
    },
  };
}

/**
 * Parse an application payload as it arrives from the IEM
 * website's job sign up — untrusted input, judged field by
 * field. The payload carries the application's own fields
 * and nothing else: no number is required (the registry
 * assigns the next free slot unless one is asked for), and
 * no status can ride in — an arriving application is
 * "applied" by construction, never seated.
 */
export function parseGhostApplicationPayload(
  value: unknown,
  at: number,
): { ok: true; input: GhostApplicationInput } | { ok: false; reason: string } {
  if (!value || typeof value !== "object") return { ok: false, reason: "The application payload is not an object." };
  const v = value as Record<string, unknown>;
  if (typeof v["name"] !== "string") return { ok: false, reason: "The application needs the person's name." };
  if (typeof v["email"] !== "string") return { ok: false, reason: "The application needs the person's email." };
  if (typeof v["location"] !== "string") return { ok: false, reason: "The application needs the person's location." };
  if (!isGhostRole(v["role"])) return { ok: false, reason: "The application needs one of the house's jobs." };
  let requestedNumber: number | null = null;
  if (v["requestedNumber"] !== undefined && v["requestedNumber"] !== null) {
    if (typeof v["requestedNumber"] !== "number" || !Number.isInteger(v["requestedNumber"])) {
      return { ok: false, reason: "The number asked for must be a whole number." };
    }
    requestedNumber = v["requestedNumber"];
  }
  return {
    ok: true,
    input: {
      name: v["name"],
      email: v["email"],
      location: v["location"],
      role: v["role"],
      requestedNumber,
      at,
    },
  };
}

/**
 * The owner's marks, by hand — the machine takes neither on
 * its own. "active" seats the agent (his word, recorded);
 * "vacated" rotates them out and frees the slot.
 */
export function markGhostRegistration(
  file: GhostRegistryFile,
  id: string,
  mark: "active" | "vacated",
  at: number,
): { ok: true; file: GhostRegistryFile } | { ok: false; reason: string } {
  const target = file.registrations.find((r) => r.id === id);
  if (!target) return { ok: false, reason: "No registration with that id stands on file." };
  if (mark === "active") {
    if (target.status === "active") return { ok: false, reason: "That agent is already seated." };
    if (target.status === "vacated") return { ok: false, reason: "That registration was rotated out — a new application fills a slot, not a mark." };
    const registrations = file.registrations.map((r) =>
      r.id === id ? { ...r, status: "active" as const, seatedAt: at } : r,
    );
    return { ok: true, file: { registrations } };
  }
  if (target.status === "vacated") return { ok: false, reason: "That agent is already rotated out." };
  const registrations = file.registrations.map((r) =>
    r.id === id ? { ...r, status: "vacated" as const, vacatedAt: at } : r,
  );
  return { ok: true, file: { registrations } };
}

/* ------------------------------------------------------------------ */
/* Slots, merged with the registry                                     */
/* ------------------------------------------------------------------ */

export type RegistrySlotState = AgentSlot["state"] | "applied" | "active";

export type RegistrySlot = Omit<AgentSlot, "state"> & {
  state: RegistrySlotState;
  /** The job on a filled slot; null on seated/held/vacant. */
  role: GhostRole | null;
  /** The registration's state on a filled slot. */
  registrationStatus: GhostRegistrationStatus | null;
};

/**
 * Lay the registry over the class slots: a ghost number
 * with a live registration shows filled — "applied" while
 * it waits on the owner, "active" while the agent serves.
 * A vacated registration leaves the slot vacant again.
 * Vacant slots still carry nothing: no name, no email.
 */
export function slotsWithRegistrations(
  slots: readonly AgentSlot[],
  file: GhostRegistryFile,
): RegistrySlot[] {
  return slots.map((slot) => {
    if (slot.state !== "vacant") return { ...slot, role: null, registrationStatus: null };
    const live = liveRegistrationFor(file, slot.number);
    if (!live) return { ...slot, role: null, registrationStatus: null };
    // A live registration is applied or active — never vacated.
    const state: RegistrySlotState = live.status === "active" ? "active" : "applied";
    return {
      ...slot,
      state,
      name: live.name,
      role: live.role,
      registrationStatus: live.status,
    };
  });
}

export interface RegistrySlotCounts {
  seated: number;
  held: number;
  applied: number;
  active: number;
  vacant: number;
  total: number;
}

export function registrySlotCounts(slots: readonly RegistrySlot[]): RegistrySlotCounts {
  return {
    seated: slots.filter((s) => s.state === "seated").length,
    held: slots.filter((s) => s.state === "held").length,
    applied: slots.filter((s) => s.state === "applied").length,
    active: slots.filter((s) => s.state === "active").length,
    vacant: slots.filter((s) => s.state === "vacant").length,
    total: slots.length,
  };
}

/* ------------------------------------------------------------------ */
/* The export — the shape the IEM website consumes                     */
/* ------------------------------------------------------------------ */

export interface GhostRegistryExportAgent {
  number: number;
  designation: string;
  name: string;
  email: string;
  location: string;
  role: GhostRole;
  roleLabel: string;
  status: GhostRegistrationStatus;
  /** The IEM door's whole judgment: only an ACTIVE agent may sign in. */
  maySignIn: boolean;
}

export interface GhostRegistryExport {
  version: 1;
  source: string;
  exportedAt: number;
  agents: GhostRegistryExportAgent[];
}

/**
 * The registration as it goes to the IEM website. Every
 * live and past registration rides in it with its status;
 * maySignIn is true only for an agent the owner has seated
 * and not rotated out. Applied agents may NOT sign in (not
 * seated yet); vacated agents may NOT sign in (rotated
 * out). The IEM side judges sign ins from this shape alone.
 */
export function buildGhostRegistryExport(
  file: GhostRegistryFile,
  at: number,
): GhostRegistryExport {
  return {
    version: 1,
    source: "IEM construct registry — ghost agents",
    exportedAt: at,
    agents: file.registrations.map((r) => ({
      number: r.number,
      designation: designationFor(r.number) ?? `Ghost ${String(r.number).padStart(3, "0")}`,
      name: r.name,
      email: r.email,
      location: r.location,
      role: r.role,
      roleLabel: ghostRoleLabel(r.role),
      status: r.status,
      maySignIn: r.status === "active",
    })),
  };
}
