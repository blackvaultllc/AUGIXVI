import { describe, expect, it } from "vitest";
import {
  ATLAS_MAP,
  K30_APPLICATIONS,
  OWASP_MAP,
  RMF_MAP,
  applicationWords,
  coverageCounts,
  coverageWords,
} from "@/avatar/grid/applicationMap";
import { HACK_CLASSES } from "@/avatar/grid/hackClasses";
import { AUTONOMOUS_AGENTS } from "@/avatar/grid/agents";

/**
 * THE APPLICATION LAYER (owner order 2026-12-15): the MIT xPRO
 * logic judged against this house. The maps must carry the
 * frameworks whole (the study file's own sets), name only
 * coverage that stands in the tree, and leave every GAP
 * answered by nothing — with its reason written.
 */
const ATLAS_ORDER = [
  "AML.TA0002", "AML.TA0003", "AML.TA0001", "AML.TA0004",
  "AML.TA0000", "AML.TA0005", "AML.TA0006", "AML.TA0012",
  "AML.TA0007", "AML.TA0013", "AML.TA0008", "AML.TA0015",
  "AML.TA0009", "AML.TA0014", "AML.TA0010", "AML.TA0011",
];

const ALL_TEXT = [
  ...ATLAS_MAP.flatMap((m) => [m.tactic, m.goal, m.basis, ...m.answeredBy]),
  ...OWASP_MAP.flatMap((m) => [m.name, m.basis, ...m.answeredBy]),
  ...RMF_MAP.flatMap((m) => [m.basis, ...m.answeredBy]),
  ...K30_APPLICATIONS.flatMap((a) => [a.title, a.gives, a.standing]),
].join("\n");

describe("the ATLAS map — the study file's sixteen tactics, judged honestly", () => {
  it("carries exactly the sixteen tactics, in matrix order", () => {
    expect(ATLAS_MAP.map((m) => m.tacticId)).toEqual(ATLAS_ORDER);
  });

  it("counts 13 covered, 3 gap — Resource Development, Command and Control, Impact", () => {
    expect(coverageCounts(ATLAS_MAP)).toEqual({ covered: 13, gap: 3, total: 16 });
    expect(ATLAS_MAP.filter((m) => m.state === "gap").map((m) => m.tacticId)).toEqual([
      "AML.TA0003",
      "AML.TA0014",
      "AML.TA0011",
    ]);
  });
});

describe("the OWASP map — the ten risks, judged honestly", () => {
  it("carries exactly LLM01..LLM10 in order", () => {
    OWASP_MAP.forEach((m, i) => {
      expect(m.id).toBe(`LLM${String(i + 1).padStart(2, "0")}:2025`);
    });
  });

  it("counts 7 covered, 3 gap — System Prompt Leakage, Vector and Embedding Weaknesses, Unbounded Consumption", () => {
    expect(coverageCounts(OWASP_MAP)).toEqual({ covered: 7, gap: 3, total: 10 });
    expect(OWASP_MAP.filter((m) => m.state === "gap").map((m) => m.id)).toEqual([
      "LLM07:2025",
      "LLM08:2025",
      "LLM10:2025",
    ]);
  });
});

describe("the AI RMF map — the four functions over the house's governance", () => {
  it("carries GOVERN, MAP, MEASURE, MANAGE, each answered by a standing road", () => {
    expect(RMF_MAP.map((m) => m.fn)).toEqual(["GOVERN", "MAP", "MEASURE", "MANAGE"]);
    expect(coverageCounts(RMF_MAP)).toEqual({ covered: 4, gap: 0, total: 4 });
  });
});

describe("no invented coverage — the honesty law of the layer", () => {
  const maps = [...ATLAS_MAP, ...OWASP_MAP, ...RMF_MAP];

  it("a COVERED row names what answers it; a GAP row names nothing", () => {
    for (const m of maps) {
      if (m.state === "covered") expect(m.answeredBy.length).toBeGreaterThan(0);
      else expect(m.answeredBy).toEqual([]);
      expect(m.basis.length).toBeGreaterThan(60);
    }
  });

  it("every Hexo box the maps name is a real box in the record", () => {
    const boxes = new Set(HACK_CLASSES.map((c) => c.box));
    for (const m of maps) {
      for (const a of m.answeredBy) {
        for (const token of a.match(/HB-\d{2}/g) ?? []) {
          expect(boxes.has(token)).toBe(true);
        }
        if (a === "HB-01..HB-23") continue;
      }
    }
  });

  it("every agent the maps name stands on the roster", () => {
    const names = new Set(AUTONOMOUS_AGENTS.map((a) => a.name));
    for (const m of maps) {
      for (const a of m.answeredBy) {
        if (names.has(a)) continue;
        if (/^(The |This |HB-)/.test(a)) continue;
        throw new Error(`answeredBy names neither a roster agent nor a mechanism: ${a}`);
      }
    }
  });

  it("the chip words are the wall's own: COVERED / GAP, APPLIED / PROPOSED", () => {
    expect(coverageWords("covered")).toBe("COVERED");
    expect(coverageWords("gap")).toBe("GAP");
    expect(applicationWords("applied")).toBe("APPLIED");
    expect(applicationWords("proposed")).toBe("PROPOSED");
  });
});

describe("the K30 list — applied stands in the build, proposed names its need", () => {
  it("carries 4 applied and 5 proposed", () => {
    expect(K30_APPLICATIONS.filter((a) => a.state === "applied").length).toBe(4);
    expect(K30_APPLICATIONS.filter((a) => a.state === "proposed").length).toBe(5);
  });

  it("every applied item states how it stands in this build; every proposed item states its need", () => {
    for (const a of K30_APPLICATIONS) {
      expect(a.gives.length).toBeGreaterThan(40);
      if (a.state === "applied") expect(a.standing).toContain("this build");
      else expect(a.standing).toMatch(/^PROPOSED — needs/);
    }
  });
});

describe("house law on presented text", () => {
  it("no Egyptian words stand anywhere in the layer", () => {
    expect(ALL_TEXT).not.toMatch(/\b(osiris|isis|anubis|amun|pharaoh|egypt\w*|maat|ma'at)\b/i);
  });
});
