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
import {
  HELD_NUMBERS,
  NUMBERLESS_CLIENTS,
  STRAIGHT_AGENTS,
  buildGhostInvitationDraft,
  ghostInvitationEmail,
  ghostPoolCount,
  type GhostInvitation,
  type GhostInvitationStatus,
  type HeldNumber,
  type StraightAgent,
} from "./ghostAgents";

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
  invitations: (GhostInvitation & { emailSubject: string; emailBody: string })[];
}

const emptyView: GhostPoolView = {
  authorized: false,
  storageAvailable: false,
  straight: STRAIGHT_AGENTS,
  held: HELD_NUMBERS,
  clients: NUMBERLESS_CLIENTS,
  poolCount: ghostPoolCount(),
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
    return {
      authorized: true,
      storageAvailable: true,
      straight: STRAIGHT_AGENTS,
      held: HELD_NUMBERS,
      clients: NUMBERLESS_CLIENTS,
      poolCount: ghostPoolCount(),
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
