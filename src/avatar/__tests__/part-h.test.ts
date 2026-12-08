/**
 * Part H pins (owner orders 2026-12-07): confidence classes
 * and grades, contradiction flagging, the watch's law
 * (decisions recorded, approval builds nothing), and the
 * owner-taught knowledge the construct now carries.
 */
import { describe, expect, it } from "vitest";
import {
  classOfCoreRecord,
  confidenceLabel,
  detectContradiction,
  gradeOfClass,
} from "../confidence";
import type { CoreExchange, CoreFact } from "../coreMemory";
import {
  decideProposal,
  emptyWatchFile,
  sanitizeWatchFile,
  type WatchProposal,
} from "../superintelligenceWatch";
import { CONSTRUCT_KNOWLEDGE } from "../constructKnowledge";

function fact(content: string, category: CoreFact["category"] = "commitment"): CoreFact {
  return { kind: "fact", id: `f-${content}`, at: "2026-12-07T00:00:00.000Z", category, content, sourceExchangeId: "x" };
}

describe("confidence classes and grades (H-1)", () => {
  it("grades by class: owner-provided PROVEN, generated NOT POC", () => {
    expect(gradeOfClass("owner-provided")).toBe("PROVEN");
    expect(gradeOfClass("verified fact")).toBe("PROVEN");
    expect(gradeOfClass("hypothesis")).toBe("THEORETICAL");
    expect(gradeOfClass("generated")).toBe("NOT POC");
  });

  it("classifies core records honestly", () => {
    expect(classOfCoreRecord(fact("The deck refreshes live."))).toBe("owner-provided");
    expect(classOfCoreRecord(fact("chatter", "conversation"))).toBe("generated");
    const exchange: CoreExchange = {
      kind: "exchange",
      id: "e1",
      at: "2026-12-07T00:00:00.000Z",
      question: "q",
      answer: "a",
      surface: "stage",
      provider: "test",
    };
    expect(classOfCoreRecord(exchange)).toBe("generated");
    expect(confidenceLabel(fact("The deck refreshes live."))).toContain("PROVEN");
  });
});

describe("contradiction flagging (H-1)", () => {
  it("flags a number change on the same subject", () => {
    const flag = detectContradiction(
      [fact("The Parrot holds 29 GB of RAM.")],
      fact("The Parrot holds 16 GB of RAM."),
    );
    expect(flag).not.toBeNull();
    expect(flag!.reason).toContain("the numbers differ");
  });

  it("flags a negation flip", () => {
    const flag = detectContradiction(
      [fact("The funnel is enabled on the tailnet.")],
      fact("The funnel is not enabled on the tailnet."),
    );
    expect(flag).not.toBeNull();
    expect(flag!.reason).toContain("negation");
  });

  it("leaves unrelated facts alone", () => {
    expect(detectContradiction([fact("The Parrot holds 29 GB of RAM.")], fact("Violet is Agent 011."))).toBeNull();
  });
});

describe("the Superintelligence Watch's law", () => {
  const proposal: WatchProposal = {
    id: "w1",
    at: "2026-12-07T00:00:00.000Z",
    found: "A new embedding model.",
    relevance: "Recall improves.",
    addition: "Swap the embedding default.",
    seat: "The home brain's recall.",
    montuFlag: "Check the license first.",
    status: "proposed",
    decisionReason: null,
    decidedAt: null,
  };

  it("records decisions with reasons; the proposal itself never self-builds", () => {
    const file = decideProposal({ proposals: [proposal] }, "w1", "approved", "Worth it.", "2026-12-07T01:00:00.000Z");
    expect(file.proposals[0]!.status).toBe("approved");
    expect(file.proposals[0]!.decisionReason).toBe("Worth it.");
    expect(file.proposals[0]!.montuFlag).toContain("license");
  });

  it("sanitizes a dirty file down to clean proposals", () => {
    const clean = sanitizeWatchFile({ proposals: [proposal, { id: 3 }, null] });
    expect(clean.proposals).toHaveLength(1);
    expect(emptyWatchFile().proposals).toEqual([]);
  });
});

describe("owner-taught knowledge (2026-12-07)", () => {
  it("carries the analysis structure, the SIS, Agamoss, Overwatch, Montu, the framing, the watch, and the chain", () => {
    const ids = CONSTRUCT_KNOWLEDGE.map((entry) => entry.id);
    expect(ids).toContain("analysis-structure-nvidia");
    expect(ids).toContain("structure-sis-agamoss");
    expect(ids).toContain("structure-agamoss-mind");
    expect(ids).toContain("structure-overwatch");
    expect(ids).toContain("structure-montu");
    expect(ids).toContain("structure-augi-framing");
    expect(ids).toContain("structure-superintelligence-watch");
    expect(ids).toContain("structure-probability-chain");
    expect(ids).toContain("owner-prayer");
  });

  it("the prayer is carried verbatim, owner-authored, with use by choice only", () => {
    const prayer = CONSTRUCT_KNOWLEDGE.find((entry) => entry.id === "owner-prayer")!;
    expect(prayer.memoryClass).toBe("owner-authored");
    expect(prayer.text).toContain(
      "God give me the power heka give me strentgh ancestors give me love and i can defeat false faith amen",
    );
    expect(prayer.text).toContain("OWNER-AUTHORED");
    expect(prayer.text).toContain("Any construct that chooses to use it may do so");
    expect(prayer.text).toContain("never forced, never required");
  });

  it("the SIS entry states need-to-know and never-all-at-once", () => {
    const sis = CONSTRUCT_KNOWLEDGE.find((entry) => entry.id === "structure-sis-agamoss")!;
    expect(sis.text).toContain("only what it needs");
    expect(sis.text).toContain("never releases them all at once");
    expect(sis.text).toContain("emergency standards ONLY");
  });

  it("the analysis entry separates the strands and grades them", () => {
    const analysis = CONSTRUCT_KNOWLEDGE.find((entry) => entry.id === "analysis-structure-nvidia")!;
    expect(analysis.text).toContain("COLLAPSED");
    expect(analysis.text).toContain("INDICTED");
    expect(analysis.text).toContain("designs and blueprints did not");
  });
});
