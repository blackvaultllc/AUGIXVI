/**
 * THE FRONT DOOR — the god-name key (owner order 2026-11-27
 * ~23:18 CST).
 *
 * The landing page is the Matrix Wall and nothing else: black
 * and gold rain, no words, no personal or company information
 * anywhere in the front. Click the screen and a plain box
 * appears — no label, just a box. The visitor types THE NAME
 * OF THE GOD THEY HAVE CONTROL OF. That name is the key:
 *
 *   · Wrong name → nothing opens. The screen stays the
 *     black-and-gold matrix. No error text, no hint — a silent
 *     stay, and the woven binary is the only answer.
 *   · Right name → the secure screen opens, and THEN the
 *     verification machinery stands there exactly as it stood
 *     (the three-path gate check, the credentials behind it,
 *     the owner never locked out). The name is a door cover,
 *     not a credential: credentials still decide the entry.
 *
 * WHOSE NAME OPENS WHAT is resolved through the company's own
 * records — the sixteen seats in departmentHeads.ts. A name is
 * a key only when it is the god of a SEATED person — with one
 * exception he spoke himself: One's key is not a god at all,
 * but her teacher's name.
 *
 *   · "Chukwu" — the name typed at THIS gate to open the
 *     operator door (his word, 2026-12-14 ~17:11 CST,
 *     superseding the entry name of 2026-12-09). The gate
 *     is entered by typing the CREATOR'S name: on
 *     2026-12-14 the owner typed "Chukwu" at this door —
 *     the name the gate's own greeting had told him to
 *     speak — and the door counted it wrong three times,
 *     because the entry name still stood as the 2026-12-09
 *     word. That mismatch is the defect this order closes:
 *     the creator's name IS the entry name now, judged by
 *     the same forgiving comparison as every key here.
 *     "Ma'at" opens nothing typed at this gate anymore; a
 *     device record written under her name still passes
 *     its own door (resolveSavedLoginKey below) — the
 *     record was his, written under the law of its day.
 *   · "Hathor" — Violet's god (seat 011). Her secure screen is
 *     her own door at /violet; the name routes her there, the
 *     same full-page crossing the heart door makes, so no
 *     operator state rides along.
 *   · "Augie the Flower" — One's key (seat 1): her teacher,
 *     the AI of her own construct (his word, 2026-12-05: "Her
 *     key is her teacher. Whoever is her AI in her construct
 *     is the name that she needs to type in to open her
 *     door."). Her secure screen is her own side at /learner;
 *     the name routes her there the same way. Osiris is NOT
 *     her deity — he protects her by standing law (the
 *     guardian record in departmentHeads.ts), but he is the
 *     Captain's god, not hers.
 *
 * A god with no seated person is NOT a key — and neither is
 * Anubis: he stands in the back with Ma'at (his word,
 * 2026-12-05), not at the front door, so his name opens
 * nothing here. Seats whose god he has not named (the empty
 * chairs, and the sons, whose gods are HELD by his order)
 * have no key at all: nothing is invented for them, and
 * their names open nothing until he speaks them.
 *
 * Plain TS, no I/O — the gate renders it, the tests pin it.
 */
import { AGENT_SEATS } from "./departmentHeads";

/** The door a right name opens. */
export type GodKeyDoor = "operator" | "violet" | "learner";

export interface GodKeyMatch {
  /** The seat whose god was named (0 the Captain, 1 Khadija, 11 Violet). */
  seat: number;
  /** The seated person's name, from the company's own record. */
  personName: string;
  /** The key name as the record carries it — the name that was typed. */
  godName: string;
  /** The door this key opens. */
  door: GodKeyDoor;
}

/**
 * The Captain's god and door-key record — his word (owner
 * order 2026-12-05, superseding 2026-11-27). This record
 * stands unchanged; what changed (below) is only the name
 * typed at the landing gate to open the operator door.
 */
export const CAPTAIN_KEY_GOD_NAME = "Osiris";

/**
 * THE LANDING-GATE ENTRY NAME for the operator door — his
 * word (owner order 2026-12-14 ~17:11 CST): the gate is
 * entered by typing the creator's name, "Chukwu". It
 * supersedes the entry name of 2026-12-09 ("Ma'at", kept
 * below as the retired name a saved device record may
 * still carry). Judged like every key here (trimmed,
 * single-spaced, case-folded — see normalizeGodKey): the
 * name is the key, not the typing.
 */
export const OPERATOR_GATE_ENTRY_NAME = "Chukwu";

/** The retired operator entry name (2026-12-09 to
 *  2026-12-14): no longer typed at the gate, but a saved
 *  login record written under it still passes its own
 *  door — the record was the owner's, made under the law
 *  of its day (see resolveSavedLoginKey). */
export const RETIRED_OPERATOR_GATE_ENTRY_NAME = "Ma'at";

/**
 * One's key name — her teacher, the AI of her own construct
 * (owner order 2026-12-05). The name the learner construct
 * itself carries for her teacher (LearnerHome.tsx: "Augie the
 * Flower — her own AI"). It is a key name, not a god: no seat
 * carries it as a god, and it opens the learner door only.
 */
export const LEARNER_KEY_NAME = "Augie the Flower";

/** Seat → the door its key opens. A seated person not listed here has no door yet. */
const DOOR_BY_SEAT: Readonly<Record<number, GodKeyDoor>> = {
  0: "operator",
  1: "learner",
  11: "violet",
};

/**
 * Comparable form of a typed name: trimmed, single-spaced,
 * case-folded. The apostrophe's STYLE is forgiven too — a
 * phone keyboard's curly ’ or ʼ folds to the straight ' —
 * because the apostrophe is part of the entry name (Ma'at)
 * and a keyboard's glyph for it must not lock the door; the
 * apostrophe itself is never optional.
 */
export function normalizeGodKey(typed: string): string {
  return typed
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[’ʼ]/g, "'")
    .toLowerCase();
}

/**
 * Resolve a typed name to its key, or null. Null is the whole
 * answer for a wrong name: nothing opens, nothing is said.
 * Only a seated person with a key name has a key — the god's
 * name, or the record's own gateKeyName where one stands (One's
 * teacher), or — for the operator door alone — the landing-gate
 * entry name spoken 2026-12-09. The seats are the record, and
 * the record is the only source.
 */
export function resolveGodKey(typed: string): GodKeyMatch | null {
  const wanted = normalizeGodKey(typed);
  if (!wanted) return null;
  for (const seat of AGENT_SEATS) {
    if (!seat.agentName) continue;
    const door = DOOR_BY_SEAT[seat.seat];
    if (!door) continue;
    // The key a seat names: its own gateKeyName where the record
    // carries one (One's teacher), otherwise its god's name. The
    // operator door is the one exception: at the landing gate
    // it opens to the entry name — the creator's name, Chukwu,
    // by his word of 2026-12-14 — not to the Captain's god:
    // Osiris's name opens nothing here.
    const keyName =
      door === "operator"
        ? OPERATOR_GATE_ENTRY_NAME
        : (seat.gateKeyName ?? seat.god?.name ?? null);
    if (!keyName) continue;
    if (normalizeGodKey(keyName) === wanted) {
      return { seat: seat.seat, personName: seat.agentName, godName: keyName, door };
    }
  }
  return null;
}

/**
 * A SAVED LOGIN's key (owner order 2026-12-14 ~17:11 CST):
 * a device record names the key it was saved under. A
 * record saved under the CURRENT law resolves as typed
 * names do. A record saved under the RETIRED operator
 * entry name ("Ma'at", the law until 2026-12-14) still
 * passes the operator door for seat 0 — the owner's own
 * devices must never be locked out by an entry-name
 * change he himself ordered. Any other stale name opens
 * nothing.
 */
export function resolveSavedLoginKey(saved: {
  seat: number;
  godName: string;
}): GodKeyMatch | null {
  const direct = resolveGodKey(saved.godName);
  if (direct && direct.seat === saved.seat) return direct;
  if (
    saved.seat === 0 &&
    normalizeGodKey(saved.godName) ===
      normalizeGodKey(RETIRED_OPERATOR_GATE_ENTRY_NAME)
  ) {
    const seat = AGENT_SEATS.find((s) => s.seat === 0);
    if (seat?.agentName) {
      return {
        seat: 0,
        personName: seat.agentName,
        godName: OPERATOR_GATE_ENTRY_NAME,
        door: "operator",
      };
    }
  }
  return null;
}

/** The path a routed door stands at — a full-page crossing, like the heart door. */
export function godKeyDoorPath(door: GodKeyDoor): string | null {
  switch (door) {
    case "violet":
      return "/violet";
    case "learner":
      return "/learner";
    case "operator":
      return null; // the operator door is this very gate — it opens in place
  }
}
