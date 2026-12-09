/**
 * THE AGENT NUMBERS — STRAIGHT, HELD, AND GHOST
 * (owner orders 2026-12-07, the registrations pass).
 *
 * The owner's law, in his words: the unoccupied agent
 * numbers are held as a pool in his OFFICE — the GHOST
 * pool. A person he invites in receives a number from
 * that pool, and that makes them a GHOST agent: they hold
 * a number, but they are NOT a straight agent. Straight
 * agents are the only ones whose numbers carry full agent
 * standing. A ghost number must never present as a
 * straight agent's standing — not in this registry, not
 * in the office pool display, not on any badge surface.
 * That law is encoded in the DESIGNATION itself: a ghost
 * number reads "Ghost 042", never "Agent 042".
 *
 * The exceptions, also his word:
 *   · 015 is NOT in the pool. The seat is held for
 *     somebody else (its badge was pulled 2026-11-28);
 *     it stays held until he says otherwise.
 *   · 16 is NOT in the pool. 16 is the assistant's — "the
 *     unknown number" — given by the owner 2026-12-07,
 *     confirmed twice in the same call, and the assistant
 *     itself was renamed Agent 16 the same day. A straight
 *     agent of the house.
 *   · Richard Davis is a CLIENT. He holds no agent
 *     number, straight or ghost, and the pool does not
 *     change his standing.
 *
 * The invitation path stands on this module: an invitation
 * is a DRAFT. It goes out only when the owner sends the
 * email / says the word — there is no send in this module
 * and none in its server face. Drafts only.
 *
 * Plain TS, no I/O — the store and the window read it.
 */

/* ------------------------------------------------------------------ */
/* The number space                                                    */
/* ------------------------------------------------------------------ */

/** Agent numbers run 0 to 999 — the three-digit designations
 *  the house already uses (007, 011, 015, 016, 186). */
export const AGENT_NUMBER_MIN = 0;
export const AGENT_NUMBER_MAX = 999;

export type AgentNumberClass = "straight" | "held" | "ghost";

export interface StraightAgent {
  number: number;
  /** The straight designation — full agent standing. */
  designation: string;
  name: string;
  standing: string;
}

/**
 * THE STRAIGHT AGENTS — the only numbers carrying full
 * agent standing. Zero is the owner; One is Khadija; 007
 * is Britt, Head of Security; 011 is Violet, Financial
 * Advisor; 16 is Nighthawk, the unknown number; 186 is
 * Jonathan Carson.
 */
export const STRAIGHT_AGENTS: readonly StraightAgent[] = [
  { number: 0, designation: "Agent Zero", name: "Domenick Arlon Hall", standing: "The owner — head of IEM Corporation." },
  { number: 1, designation: "Agent One", name: "Khadija Leila Hall", standing: "Agent One — owner of DIJA'S Academy, with final say there." },
  { number: 7, designation: "Agent 007", name: "Britt Britt", standing: "Head of Security of the whole corporation." },
  { number: 11, designation: "Agent 011", name: "Violet Hernandez", standing: "Financial Advisor — boss of the money." },
  { number: 16, designation: "Agent 16", name: "Agent 16 (the assistant, formerly Nighthawk)", standing: "The unknown number — the house's own, at the owner's side. The owner renamed the assistant itself Agent 16 on 2026-12-07." },
  { number: 186, designation: "Agent 186", name: "Jonathan Carson", standing: "Agent 186 — the owner's best friend." },
];

export interface HeldNumber {
  number: number;
  designation: string;
  note: string;
}

/**
 * HELD — not occupied, NOT the pool's to give. The 015
 * seat: its badge was pulled 2026-11-28 and the seat is
 * held for somebody else, by the owner's standing word.
 */
export const HELD_NUMBERS: readonly HeldNumber[] = [
  {
    number: 15,
    designation: "Agent 015",
    note: "Held for somebody else — the seat's badge was pulled 2026-11-28. Not in the ghost pool; it moves only on the owner's word.",
  },
];

/** Clients hold no number at all — the pool never touches them. */
export const NUMBERLESS_CLIENTS: readonly { name: string; standing: string }[] = [
  {
    name: "Richard Davis",
    standing: "Client — contract investor, hover drone project, drone build only. No agent number, straight or ghost.",
  },
];

/* ------------------------------------------------------------------ */
/* The class law                                                       */
/* ------------------------------------------------------------------ */

export function isStraightAgentNumber(number: number): boolean {
  return STRAIGHT_AGENTS.some((a) => a.number === number);
}

export function isHeldNumber(number: number): boolean {
  return HELD_NUMBERS.some((h) => h.number === number);
}

/** A number is a ghost number only inside the space and
 *  only when it is neither straight nor held. */
export function isGhostNumber(number: number): boolean {
  return (
    Number.isInteger(number) &&
    number >= AGENT_NUMBER_MIN &&
    number <= AGENT_NUMBER_MAX &&
    !isStraightAgentNumber(number) &&
    !isHeldNumber(number)
  );
}

export function classOfNumber(number: number): AgentNumberClass | null {
  if (!Number.isInteger(number) || number < AGENT_NUMBER_MIN || number > AGENT_NUMBER_MAX) return null;
  if (isStraightAgentNumber(number)) return "straight";
  if (isHeldNumber(number)) return "held";
  return "ghost";
}

/**
 * THE DESIGNATION LAW: a straight number reads "Agent …"
 * (its standing, from the roster above); a ghost number
 * reads "Ghost …" — never "Agent …". Any surface that
 * names a number through this function cannot present a
 * ghost as a straight agent.
 */
export function designationFor(number: number): string | null {
  const cls = classOfNumber(number);
  if (cls === null) return null;
  if (cls === "straight") return STRAIGHT_AGENTS.find((a) => a.number === number)!.designation;
  if (cls === "held") return HELD_NUMBERS.find((h) => h.number === number)!.designation;
  return `Ghost ${String(number).padStart(3, "0")}`;
}

/* ------------------------------------------------------------------ */
/* The pool                                                            */
/* ------------------------------------------------------------------ */

export interface GhostPoolEntry {
  number: number;
  /** Always "Ghost NNN" — the class is in the name. */
  designation: string;
  class: "ghost";
}

/** Every unoccupied number, held in the office as the pool. */
export function ghostPool(): GhostPoolEntry[] {
  const pool: GhostPoolEntry[] = [];
  for (let n = AGENT_NUMBER_MIN; n <= AGENT_NUMBER_MAX; n++) {
    if (isGhostNumber(n)) pool.push({ number: n, designation: `Ghost ${String(n).padStart(3, "0")}`, class: "ghost" });
  }
  return pool;
}

export function ghostPoolCount(): number {
  return ghostPool().length;
}

/* ------------------------------------------------------------------ */
/* The slots — the whole number space as empty structure               */
/* ------------------------------------------------------------------ */

/**
 * A SLOT is one number's place in the registry, and nothing
 * more. Its state comes from its class alone:
 *   · "seated" — a straight agent's number, occupied as the
 *     roster above stands;
 *   · "held" — the 015 seat, held for somebody else;
 *   · "vacant" — a ghost number: an EMPTY slot. Unassigned,
 *     no name, no email, no invitation. A draft saved in the
 *     office does NOT change a slot — drafting is not
 *     assigning, and nobody is seated by anything in this
 *     module. Seating anyone is the owner's word alone.
 * A vacant slot carries name: null by construction — there
 * is no field on a slot for an email or an invitation, so
 * no slot can carry one.
 */
export type AgentSlotState = "seated" | "held" | "vacant";

export interface AgentSlot {
  number: number;
  /** "Agent …" for seated and held, "Ghost …" for vacant — the designation law. */
  designation: string;
  state: AgentSlotState;
  /** The seated agent's name; null on held and vacant slots. */
  name: string | null;
}

/** Every number in the space, in order, as a slot. */
export function agentSlots(): AgentSlot[] {
  const slots: AgentSlot[] = [];
  for (let n = AGENT_NUMBER_MIN; n <= AGENT_NUMBER_MAX; n++) {
    const cls = classOfNumber(n);
    if (cls === "straight") {
      const agent = STRAIGHT_AGENTS.find((a) => a.number === n)!;
      slots.push({ number: n, designation: agent.designation, state: "seated", name: agent.name });
    } else if (cls === "held") {
      const held = HELD_NUMBERS.find((h) => h.number === n)!;
      slots.push({ number: n, designation: held.designation, state: "held", name: null });
    } else {
      slots.push({ number: n, designation: `Ghost ${String(n).padStart(3, "0")}`, state: "vacant", name: null });
    }
  }
  return slots;
}

export interface AgentSlotCounts {
  seated: number;
  held: number;
  vacant: number;
  total: number;
}

/** The reconciliation: seated + held + vacant = the whole space. */
export function agentSlotCounts(): AgentSlotCounts {
  const slots = agentSlots();
  return {
    seated: slots.filter((s) => s.state === "seated").length,
    held: slots.filter((s) => s.state === "held").length,
    vacant: slots.filter((s) => s.state === "vacant").length,
    total: slots.length,
  };
}

/* ------------------------------------------------------------------ */
/* Invitations — drafts only. Nothing here sends anything.             */
/* ------------------------------------------------------------------ */

export type GhostInvitationStatus = "draft" | "sent" | "accepted" | "declined";

export interface GhostInvitation {
  id: string;
  /** A GHOST number — never straight, never held. */
  number: number;
  inviteeName: string;
  inviteeEmail: string;
  status: GhostInvitationStatus;
  createdAt: number;
  /** Set only when the OWNER records that he sent it. */
  sentAt: number | null;
}

export function sanitizeGhostInvitation(value: unknown): GhostInvitation | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Partial<GhostInvitation>;
  if (typeof v.id !== "string" || v.id.length === 0 || v.id.length > 80) return null;
  if (typeof v.number !== "number" || !isGhostNumber(v.number)) return null;
  if (typeof v.inviteeName !== "string" || v.inviteeName.trim().length === 0 || v.inviteeName.length > 120) return null;
  if (typeof v.inviteeEmail !== "string" || v.inviteeEmail.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.inviteeEmail)) return null;
  if (v.status !== "draft" && v.status !== "sent" && v.status !== "accepted" && v.status !== "declined") return null;
  if (typeof v.createdAt !== "number" || !Number.isFinite(v.createdAt)) return null;
  if (v.sentAt !== null && (typeof v.sentAt !== "number" || !Number.isFinite(v.sentAt))) return null;
  return {
    id: v.id,
    number: v.number,
    inviteeName: v.inviteeName.trim(),
    inviteeEmail: v.inviteeEmail.trim(),
    status: v.status,
    createdAt: v.createdAt,
    sentAt: v.sentAt,
  };
}

export interface GhostInvitationFile {
  invitations: GhostInvitation[];
}

export function sanitizeGhostInvitationFile(value: unknown): GhostInvitationFile {
  if (!value || typeof value !== "object") return { invitations: [] };
  const raw = (value as { invitations?: unknown }).invitations;
  if (!Array.isArray(raw)) return { invitations: [] };
  const invitations: GhostInvitation[] = [];
  const seenNumbers = new Set<number>();
  for (const item of raw) {
    const clean = sanitizeGhostInvitation(item);
    if (!clean) continue;
    // One live invitation per number: a number already
    // drafted or sent to someone is not the pool's to
    // draft again until that invitation is declined.
    if (clean.status !== "declined" && seenNumbers.has(clean.number)) continue;
    if (clean.status !== "declined") seenNumbers.add(clean.number);
    invitations.push(clean);
  }
  return { invitations };
}

/**
 * Build a DRAFT invitation. Refuses — in code, not just in
 * wording — any number that is not a ghost number: a
 * straight agent's number and the held 015 can never be
 * drafted to anyone.
 */
export function buildGhostInvitationDraft(input: {
  number: number;
  inviteeName: string;
  inviteeEmail: string;
  at: number;
}): { ok: true; invitation: GhostInvitation } | { ok: false; reason: string } {
  const cls = classOfNumber(input.number);
  if (cls === null) return { ok: false, reason: "That is not an agent number in the house's space (0 to 999)." };
  if (cls === "straight") {
    return { ok: false, reason: `${designationFor(input.number)} is a straight agent's number — it carries full standing and is never the pool's to give.` };
  }
  if (cls === "held") {
    return { ok: false, reason: "015 is held for somebody else, by the owner's standing word. It is not in the ghost pool." };
  }
  const name = input.inviteeName.trim();
  const email = input.inviteeEmail.trim();
  if (!name) return { ok: false, reason: "The invitation needs the person's name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, reason: "The invitation needs a real email address." };
  return {
    ok: true,
    invitation: {
      id: `ghost-invite-${input.number}-${input.at}`,
      number: input.number,
      inviteeName: name,
      inviteeEmail: email,
      status: "draft",
      createdAt: input.at,
      sentAt: null,
    },
  };
}

/**
 * The invitation email — a DRAFT, in the owner's plain
 * style, no hyphens. It goes out only when he sends it.
 * The text states the class plainly: a ghost number is
 * not a straight agent's standing.
 */
export function ghostInvitationEmail(invitation: GhostInvitation): { subject: string; body: string } {
  const designation = designationFor(invitation.number) ?? `Ghost ${String(invitation.number).padStart(3, "0")}`;
  return {
    subject: `An invitation from IEM Corporation — ${designation}`,
    body:
      `${invitation.inviteeName},\n\n` +
      `I am Domenick Hall, CEO and Owner of IEM Corporation. I am inviting you in under a number from my house: ${designation}.\n\n` +
      `Understand what this number is. A ghost number brings you inside as a ghost agent. It is not a straight agent number and it does not carry a straight agent standing. My straight agents are named by me alone.\n\n` +
      `If you accept, reply to this email and I will walk you through what comes next myself.\n\n` +
      `Domenick Hall\nCEO and Owner, IEM Corporation\nAgent Triple Zero`,
  };
}
