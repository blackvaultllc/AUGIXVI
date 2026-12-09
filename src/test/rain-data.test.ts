import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  RAIN_DATA_TOKEN_MAX,
  RAIN_DATA_TOKEN_MAX_LENGTH,
  RAIN_DATA_TOKEN_SHARE,
  applyRainDataToken,
  pickRainDataToken,
  rainTokensFromTexts,
  sanitizeRainToken,
} from "@/avatar/rainData";

/**
 * REAL DATA IN THE RAIN (owner order 2026-12-08): inside a
 * signed-in account, a share of the rain's word streams carry
 * the user's OWN records. These pins hold the model: records
 * become spellable tokens, only word streams take them, the
 * share is the standing share, and no records means no data
 * tokens — the standing rain stands whole.
 */

function ringRng(values: number[]): () => number {
  let i = 0;
  return () => values[i++ % values.length]!;
}

describe("rain data — a record becomes a token", () => {
  it("uppercases and keeps letters, digits and single spaces only", () => {
    expect(sanitizeRainToken("Gate knock recorded — 3rd today!")).toBe("GATE KNOCK RECORDED 3RD TODAY");
    expect(sanitizeRainToken("Violet: invoice #018 (Bellwood)")).toBe("VIOLET INVOICE 018 BELLWOOD");
    expect(sanitizeRainToken("café door")).toBe("CAFE DOOR");
  });

  it("a record with nothing spellable never rides", () => {
    expect(sanitizeRainToken("!!!")).toBeNull();
    expect(sanitizeRainToken("ab")).toBeNull();
    expect(sanitizeRainToken("")).toBeNull();
  });

  it("a long record is cut at a word boundary, never mid-word past the cap", () => {
    const token = sanitizeRainToken(
      "A very long announcement about the property and the people who watch over it every night",
    );
    expect(token).not.toBeNull();
    expect(token!.length).toBeLessThanOrEqual(RAIN_DATA_TOKEN_MAX_LENGTH);
    expect(token!.endsWith(" ")).toBe(false);
    expect("A VERY LONG ANNOUNCEMENT ABOUT THE PROPERTY AND THE PEOPLE WHO WATCH OVER IT EVERY NIGHT".startsWith(token!)).toBe(true);
  });

  it("records dedupe and cap, most recent first", () => {
    const texts = ["First record", "Second record", "First record", "!!!", "Third record"];
    expect(rainTokensFromTexts(texts)).toEqual(["FIRST RECORD", "SECOND RECORD", "THIRD RECORD"]);
    const many = Array.from({ length: RAIN_DATA_TOKEN_MAX + 5 }, (_, i) => `Record number ${i}`);
    expect(rainTokensFromTexts(many)).toHaveLength(RAIN_DATA_TOKEN_MAX);
  });

  it("no records means no tokens — the standing rain stands whole", () => {
    expect(rainTokensFromTexts([])).toEqual([]);
    expect(rainTokensFromTexts(["!!!", ""])).toEqual([]);
    expect(pickRainDataToken([])).toBeNull();
  });
});

describe("rain data — a stream takes a data token", () => {
  it("only a stream that already carries a word is eligible", () => {
    const plain: { token: string | null } = { token: null };
    applyRainDataToken(plain, ["HIS RECORD"], () => 0);
    expect(plain.token).toBeNull();
  });

  it("at the standing share a word stream takes a data token; above it, it keeps the standing code", () => {
    const under: { token: string | null } = { token: "OSIRIS" };
    applyRainDataToken(under, ["HIS RECORD"], ringRng([RAIN_DATA_TOKEN_SHARE - 0.01, 0]));
    expect(under.token).toBe("HIS RECORD");

    const over: { token: string | null } = { token: "OSIRIS" };
    applyRainDataToken(over, ["HIS RECORD"], ringRng([RAIN_DATA_TOKEN_SHARE + 0.01]));
    expect(over.token).toBe("OSIRIS");
  });

  it("with no data standing, a word stream keeps the standing code untouched", () => {
    const column: { token: string | null } = { token: "KING ZERO" };
    applyRainDataToken(column, [], () => 0);
    expect(column.token).toBe("KING ZERO");
  });
});

describe("rain data — the front door never carries it (owner order 2026-12-09)", () => {
  const rainSource = readFileSync(path.join(process.cwd(), "src/avatar/SandboxRain.tsx"), "utf8");
  const gateSource = readFileSync(path.join(process.cwd(), "src/avatar/OperatorGate.tsx"), "utf8");
  const stageSource = readFileSync(path.join(process.cwd(), "src/avatar/AvatarStage.tsx"), "utf8");

  it("the token feed only ever loads on the inside surface", () => {
    // The one gate on the only road to the record door: an
    // "outside" rain returns before any load is attempted, so
    // no record token can ever reach its canvas.
    expect(rainSource).toContain('if (surface !== "inside") return;');
    expect(rainSource).toContain("useRainDataTokens(surface)");
  });

  it("the landing and the sign-in stand in the outside rain — decorative only", () => {
    expect(gateSource).toContain('<SandboxRain surface="outside" variant="page"');
    expect(gateSource).not.toContain('surface="inside"');
  });

  it("the signed-in stage keeps the true-information rain behind her", () => {
    expect(stageSource).toContain('<SandboxRain surface="inside" variant="stage" />');
  });
});
