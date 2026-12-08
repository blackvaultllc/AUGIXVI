/**
 * HER INITIATIVE — THE GATE (owner order 2026-12-08: "if she has
 * a suggestion or wants to say something, she can").
 *
 * The construct already raises suggestions — the proactive
 * engine's watchers (proactive.ts) and idle life's report lines
 * (idleLife.ts). Until this pass those lines were only ever
 * WRITTEN into the record (notify); her seat never said one out
 * loud. This gate is the measured road from a raised suggestion
 * to her voice, and it is deliberately narrow:
 *
 *  - ONE unprompted line at a time: after she speaks up once,
 *    the gate stays shut until HE speaks — his next sent line
 *    re-arms her. Never two in a row unprompted, ever.
 *  - Never while he is recording or his clip is transcribing —
 *    she does not talk over his own voice being taken down.
 *  - Never while she is already speaking (a reply is in her
 *    mouth) or thinking a reply through.
 *  - Never while a god stands called at the front — the seat
 *    channel is not hers to interrupt then (the same rule the
 *    seat line keeps).
 *  - A standing silence: his toggle on the stage shuts her
 *    initiative without muting her answers. Suggestions still
 *    land in the record exactly as before; they simply are
 *    not spoken.
 *
 * Pure decisions, no DOM — unit-testable like the avatar rules.
 * The stage keeps the state; this module keeps the law.
 */

export interface InitiativeGateState {
  /** His standing silence for her initiative (the stage toggle). */
  muted: boolean;
  /** She has spoken unprompted since his last sent line. */
  spentSinceHisLine: boolean;
  /** The ear is taking his voice down (starting/listening/transcribing). */
  earBusy: boolean;
  /** Her mouth is busy: speaking or thinking a reply through. */
  seatBusy: boolean;
  /** A god stands called at the front of the stage. */
  frontOccupied: boolean;
}

export type InitiativeVerdict =
  | { speak: true }
  | {
      speak: false;
      reason: "muted" | "already-spoke" | "ear-busy" | "seat-busy" | "front-occupied";
    };

export function initiativeVerdict(state: InitiativeGateState): InitiativeVerdict {
  if (state.muted) return { speak: false, reason: "muted" };
  if (state.spentSinceHisLine) return { speak: false, reason: "already-spoke" };
  if (state.earBusy) return { speak: false, reason: "ear-busy" };
  if (state.seatBusy) return { speak: false, reason: "seat-busy" };
  if (state.frontOccupied) return { speak: false, reason: "front-occupied" };
  return { speak: true };
}

/** The localStorage key for his standing initiative silence. */
export const INITIATIVE_MUTED_KEY = "augi.maat-initiative-muted.v1";

export function loadInitiativeMuted(storage: Pick<Storage, "getItem"> | null | undefined): boolean {
  try {
    return storage?.getItem(INITIATIVE_MUTED_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveInitiativeMuted(
  storage: Pick<Storage, "setItem"> | null | undefined,
  muted: boolean,
): void {
  try {
    storage?.setItem(INITIATIVE_MUTED_KEY, muted ? "1" : "0");
  } catch {
    // best effort — a storage failure never breaks the stage
  }
}
