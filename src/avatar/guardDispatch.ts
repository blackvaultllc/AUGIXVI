/**
 * GUARD DISPATCH — the seat sends the house's real guard, by its real
 * name (owner correction 2026-12-14 ~21:13 EST: "fix all that and
 * make sure it learns from its corrections and mistakes").
 *
 * THE FAULT THIS REPLACES: the old familiars module (owner order
 * 2026-11-10, retired by the correction above) named two wolves —
 * Demon Wolf and Thunder Wolf — and a bare "go check" defaulted to
 * the Thunder Wolf, so when the owner said "check status" the seat
 * answered "Thunder Wolf goes to check…". There is no wolf in his
 * people's record: true wolves never lived in Igboland, no wolf
 * stands in the Odinani record or the verified symbols register,
 * and the predator seat is the leopard (agu). Thunder belongs to
 * Amadioha, the deity of thunder who stands over security. And no
 * demon words stand in this house.
 *
 * THE STANDING RULE: a check, scout, or guard order goes to AGAMOSS
 * — head of security under Amadioha — or to the sentinel on post,
 * named as what it is. No invented animal carries a house order.
 * The retired wolf names, if spoken from old habit, are answered
 * with the correction and the order still goes to Agamoss.
 *
 * Protection law carries over whole: the guard is NEVER turned on
 * the operator, his daughter, or anyone the operator marks safe.
 * Offense stands sealed under Protocol X — a spoken "attack" order
 * is answered with that law, never dispatched.
 */

export type GuardOrder = "check" | "scout" | "protect" | "come" | "stay" | "attack";

export type GuardDispatch = {
  order: GuardOrder;
  target: string | null;
  /** Set when the order arrived under a retired wolf name. */
  retiredName: "demon" | "thunder" | null;
};

const SAFE_TITLES = /\b(anubis|operator|my daughter|daughter)\b/i;

const ORDER_WORDS = "(attack|protect|scout|check|come|stay)";

/**
 * Parse a guard order: "go check the door", "check status",
 * "protect the house" — and the retired forms "thunder wolf, scout
 * ahead" / "demon wolf go attack", which parse with retiredName set
 * so the seat can speak the correction while Agamoss takes the order.
 */
export function parseGuardCommand(text: string): GuardDispatch | null {
  const named = text.match(
    new RegExp(
      `\\b(demon|thunder)\\s+wolf\\s*,?\\s+(?:go\\s+)?${ORDER_WORDS}(?:\\s+(?:to|on|that|the|at))?\\s*([\\s\\S]*)$`,
      "i",
    ),
  );
  if (named) {
    return {
      order: named[2]!.toLowerCase() as GuardOrder,
      target: named[3]?.trim().replace(/^(?:the|that|to)\s+/i, "") || null,
      retiredName: named[1]!.toLowerCase() as "demon" | "thunder",
    };
  }
  const bare = text.match(
    new RegExp(
      `^(?:please\\s+)?(?:go\\s+)?${ORDER_WORDS}\\b(?:[\\s,:]+(?:that|the|to))?\\s*([\\s\\S]*)$`,
      "i",
    ),
  );
  if (!bare) return null;
  return {
    order: bare[1]!.toLowerCase() as GuardOrder,
    target: bare[2]?.trim() || null,
    retiredName: null,
  };
}

/** Refusal rule: protected names are never targets. */
export function isProtectedTarget(
  target: string | null,
  safeNames: readonly string[] = [],
): boolean {
  if (!target) return false;
  if (SAFE_TITLES.test(target)) return true;
  return safeNames.some(
    (name) => name.length > 1 && target.toLowerCase().includes(name.toLowerCase()),
  );
}

export function evaluateGuardCommand(
  dispatch: GuardDispatch,
  safeNames: readonly string[] = [],
): { accepted: boolean; reason: string | null } {
  if (isProtectedTarget(dispatch.target, safeNames)) {
    return {
      accepted: false,
      reason: "That is family or marked safe. The guard will never turn on them.",
    };
  }
  if (dispatch.order === "attack") {
    return {
      accepted: false,
      reason:
        "This house defends. Offense stands sealed under Protocol X, for the dire emergency only — it does not open on a spoken order.",
    };
  }
  return { accepted: true, reason: null };
}

/** The correction spoken when an order arrives under a retired wolf name. */
export function retiredNameCorrection(retiredName: "demon" | "thunder"): string {
  return retiredName === "thunder"
    ? "There is no Thunder Wolf in this house — thunder is Amadioha's, and no wolf stands in my people's record. The guard is Agamoss."
    : "There is no Demon Wolf in this house — no demon words stand here, and no wolf stands in my people's record. The guard is Agamoss.";
}

/** Verbal confirmation the seat speaks when the guard is dispatched. */
export function guardDispatchLine(dispatch: GuardDispatch): string {
  const target = dispatch.target;
  const line =
    dispatch.order === "check"
      ? target
        ? `Agamoss goes to check ${target}.`
        : "Agamoss goes to check."
      : dispatch.order === "scout"
        ? target
          ? `Agamoss scouts ${target}.`
          : "Agamoss scouts the perimeter."
        : dispatch.order === "protect"
          ? target
            ? `Agamoss stands guard over ${target}.`
            : "Agamoss stands guard."
          : dispatch.order === "come"
            ? "Agamoss falls in at post."
            : "Agamoss holds post.";
  return dispatch.retiredName
    ? `${retiredNameCorrection(dispatch.retiredName)} ${line}`
    : line;
}
