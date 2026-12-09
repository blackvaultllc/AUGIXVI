/**
 * THE GHOST POOL — the server functions (owner orders
 * 2026-12-07, the registrations pass). Operator-only:
 * every function re-verifies the operator session.
 *
 * The doors: read the registry (the straight roster, the
 * held 015, the numberless clients, the pool, and the
 * invitation drafts on file), and save a new invitation
 * DRAFT. There is deliberately NO send door: the
 * invitation goes out only when the owner sends the email
 * himself / says the word. A draft saved here has gone
 * nowhere.
 */
import { createServerFn } from "@tanstack/react-start";
import { verifySupabaseOperatorSession } from "./operatorAuth.server";
import { getGhostInvitationStore } from "./ghostAgentsStore.server";
import { getGhostRegistryStore } from "./ghostRegistryStore.server";
import { ghostIntakeConfigured } from "./ghostIntake.server";
import {
  HELD_NUMBERS,
  NUMBERLESS_CLIENTS,
  STRAIGHT_AGENTS,
  agentSlots,
  buildGhostInvitationDraft,
  ghostInvitationEmail,
  ghostPoolCount,
  type GhostInvitation,
  type GhostInvitationStatus,
  type HeldNumber,
  type StraightAgent,
} from "./ghostAgents";
import {
  buildGhostApplication,
  buildGhostRegistryExport,
  isGhostRole,
  markGhostRegistration,
  registrySlotCounts,
  slotsWithRegistrations,
  type GhostRegistration,
  type GhostRegistryExport,
  type GhostRole,
  type RegistrySlot,
  type RegistrySlotCounts,
} from "./ghostRegistry";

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

export interface GhostPoolView {
  authorized: boolean;
  storageAvailable: boolean;
  straight: readonly StraightAgent[];
  held: readonly HeldNumber[];
  clients: readonly { name: string; standing: string }[];
  poolCount: number;
  /** The whole number space as slots, the registry laid over them. */
  slots: readonly RegistrySlot[];
  slotCounts: RegistrySlotCounts;
  /** The registrations on file — applied, active, vacated. */
  registrations: readonly GhostRegistration[];
  /** The export the IEM website consumes; null where no core store. */
  registryExport: GhostRegistryExport | null;
  /** Whether the IEM intake door is keyed and open on this machine. */
  intakeConfigured: boolean;
  invitations: (GhostInvitation & { emailSubject: string; emailBody: string })[];
}

const emptySlots = slotsWithRegistrations(agentSlots(), { registrations: [] });

const emptyView: GhostPoolView = {
  authorized: false,
  storageAvailable: false,
  straight: STRAIGHT_AGENTS,
  held: HELD_NUMBERS,
  clients: NUMBERLESS_CLIENTS,
  poolCount: ghostPoolCount(),
  slots: emptySlots,
  slotCounts: registrySlotCounts(emptySlots),
  registrations: [],
  registryExport: null,
  intakeConfigured: false,
  invitations: [],
};

export const getGhostPool = createServerFn({ method: "POST" })
  .validator((input: unknown): TokenInput => {
    if (!isTokenInput(input)) throw new Error("Invalid ghost pool request.");
    return input;
  })
  .handler(async ({ data }): Promise<GhostPoolView> => {
    if (!(await authorized(data.accessToken))) return emptyView;
    const store = await getGhostInvitationStore();
    if (!store) return { ...emptyView, authorized: true };
    const file = await store.read();
    const registryStore = await getGhostRegistryStore();
    const registry = registryStore ? await registryStore.read() : { registrations: [] };
    const slots = slotsWithRegistrations(agentSlots(), registry);
    return {
      authorized: true,
      storageAvailable: true,
      straight: STRAIGHT_AGENTS,
      held: HELD_NUMBERS,
      clients: NUMBERLESS_CLIENTS,
      poolCount: ghostPoolCount(),
      slots,
      slotCounts: registrySlotCounts(slots),
      registrations: registry.registrations,
      registryExport: registryStore ? buildGhostRegistryExport(registry, Date.now()) : null,
      intakeConfigured: ghostIntakeConfigured(),
      invitations: file.invitations.map((invitation) => {
        const email = ghostInvitationEmail(invitation);
        return { ...invitation, emailSubject: email.subject, emailBody: email.body };
      }),
    };
  });

export type DraftGhostInvitationInput = TokenInput & {
  number: number;
  inviteeName: string;
  inviteeEmail: string;
};

export type DraftGhostInvitationResult = { authorized: boolean; ok: boolean; note: string };

export const draftGhostInvitation = createServerFn({ method: "POST" })
  .validator((input: unknown): DraftGhostInvitationInput => {
    const v = input as DraftGhostInvitationInput;
    if (
      !isTokenInput(input) ||
      typeof v.number !== "number" ||
      typeof v.inviteeName !== "string" ||
      typeof v.inviteeEmail !== "string"
    ) {
      throw new Error("Invalid ghost invitation request.");
    }
    return v;
  })
  .handler(async ({ data }): Promise<DraftGhostInvitationResult> => {
    if (!(await authorized(data.accessToken))) {
      return { authorized: false, ok: false, note: "The operator session is gone — sign in again." };
    }
    const store = await getGhostInvitationStore();
    if (!store) {
      return { authorized: true, ok: false, note: "The ghost pool lives on the core machine — no local store here." };
    }
    const built = buildGhostInvitationDraft({
      number: data.number,
      inviteeName: data.inviteeName,
      inviteeEmail: data.inviteeEmail,
      at: Date.now(),
    });
    if (!built.ok) return { authorized: true, ok: false, note: built.reason };
    const file = await store.read();
    const clash = file.invitations.find(
      (i) => i.number === built.invitation.number && i.status !== "declined",
    );
    if (clash) {
      return {
        authorized: true,
        ok: false,
        note: `That number already has a live invitation on file (to ${clash.inviteeName}, ${clash.status}). One live invitation per number.`,
      };
    }
    file.invitations.push(built.invitation);
    await store.write(file);
    return {
      authorized: true,
      ok: true,
      note: "Draft saved in the office. Nothing was sent — the invitation goes out only when you send the email.",
    };
  });

/* ------------------------------------------------------------------ */
/* The registry desk — applications in, the owner's marks              */
/* ------------------------------------------------------------------ */

export type RecordGhostApplicationInput = TokenInput & {
  name: string;
  email: string;
  location: string;
  role: GhostRole;
  requestedNumber: number | null;
};

export type GhostRegistryResult = { authorized: boolean; ok: boolean; note: string };

/**
 * Record an agent application. Its submission fills a slot
 * as APPLIED — pending the owner. It seats nobody, sends
 * nothing, and opens nothing: the applicant never touches
 * this construct; the IEM website is their only door, and
 * it is a separate pass.
 */
export const recordGhostApplication = createServerFn({ method: "POST" })
  .validator((input: unknown): RecordGhostApplicationInput => {
    const v = input as RecordGhostApplicationInput;
    if (
      !isTokenInput(input) ||
      typeof v.name !== "string" ||
      typeof v.email !== "string" ||
      typeof v.location !== "string" ||
      !isGhostRole(v.role) ||
      (v.requestedNumber !== null && typeof v.requestedNumber !== "number")
    ) {
      throw new Error("Invalid ghost application request.");
    }
    return v;
  })
  .handler(async ({ data }): Promise<GhostRegistryResult> => {
    if (!(await authorized(data.accessToken))) {
      return { authorized: false, ok: false, note: "The operator session is gone — sign in again." };
    }
    const store = await getGhostRegistryStore();
    if (!store) {
      return { authorized: true, ok: false, note: "The ghost registry lives on the core machine — no local store here." };
    }
    const file = await store.read();
    const built = buildGhostApplication(file, {
      name: data.name,
      email: data.email,
      location: data.location,
      role: data.role,
      requestedNumber: data.requestedNumber,
      at: Date.now(),
    });
    if (!built.ok) return { authorized: true, ok: false, note: built.reason };
    file.registrations.push(built.registration);
    await store.write(file);
    return {
      authorized: true,
      ok: true,
      note: `Application recorded — Ghost ${String(built.registration.number).padStart(3, "0")} is filled as APPLIED. Nobody is seated until you approve.`,
    };
  });

export type MarkGhostRegistrationInput = TokenInput & {
  id: string;
  mark: "active" | "vacated";
};

/**
 * The owner's marks on a registration: "active" seats the
 * agent (his word alone), "vacated" rotates them out and
 * frees the slot. The machine marks nothing on its own.
 */
export const markGhostRegistrationStatus = createServerFn({ method: "POST" })
  .validator((input: unknown): MarkGhostRegistrationInput => {
    const v = input as MarkGhostRegistrationInput;
    if (!isTokenInput(input) || typeof v.id !== "string" || (v.mark !== "active" && v.mark !== "vacated")) {
      throw new Error("Invalid ghost registration mark.");
    }
    return v;
  })
  .handler(async ({ data }): Promise<GhostRegistryResult> => {
    if (!(await authorized(data.accessToken))) {
      return { authorized: false, ok: false, note: "The operator session is gone — sign in again." };
    }
    const store = await getGhostRegistryStore();
    if (!store) {
      return { authorized: true, ok: false, note: "The ghost registry lives on the core machine — no local store here." };
    }
    const file = await store.read();
    const result = markGhostRegistration(file, data.id, data.mark, Date.now());
    if (!result.ok) return { authorized: true, ok: false, note: result.reason };
    await store.write(result.file);
    return {
      authorized: true,
      ok: true,
      note: data.mark === "active" ? "Seated on your word — the agent is active." : "Rotated out — the slot is free again.",
    };
  });

export type MarkGhostInvitationInput = TokenInput & {
  id: string;
  status: GhostInvitationStatus;
};

/**
 * The owner marks a draft's state by hand — "sent" only
 * when HE sent the email, "accepted" / "declined" from
 * the reply he received. The machine marks nothing on
 * its own.
 */
export const markGhostInvitation = createServerFn({ method: "POST" })
  .validator((input: unknown): MarkGhostInvitationInput => {
    const v = input as MarkGhostInvitationInput;
    if (
      !isTokenInput(input) ||
      typeof v.id !== "string" ||
      (v.status !== "draft" && v.status !== "sent" && v.status !== "accepted" && v.status !== "declined")
    ) {
      throw new Error("Invalid ghost invitation mark.");
    }
    return v;
  })
  .handler(async ({ data }): Promise<DraftGhostInvitationResult> => {
    if (!(await authorized(data.accessToken))) {
      return { authorized: false, ok: false, note: "The operator session is gone — sign in again." };
    }
    const store = await getGhostInvitationStore();
    if (!store) {
      return { authorized: true, ok: false, note: "The ghost pool lives on the core machine — no local store here." };
    }
    const file = await store.read();
    const target = file.invitations.find((i) => i.id === data.id);
    if (!target) return { authorized: true, ok: false, note: "No invitation with that id stands on file." };
    target.status = data.status;
    if (data.status === "sent" && target.sentAt === null) target.sentAt = Date.now();
    await store.write(file);
    return { authorized: true, ok: true, note: `Marked ${data.status}.` };
  });
