/**
 * DEFENSE REGISTER (owner order 2026-12-09) — Montu's register
 * as Ma'at's working knowledge: the frameworks CISA named,
 * the counters per incident class, the documented speed
 * benchmarks — all extracted from the register's own text,
 * never from the model's memory. The fixture below is a
 * miniature register in the file's own format; the snapshot
 * tests then pin the SAME extraction against the real
 * generated snapshot, so the refresh road is proven end to
 * end: register file → snapshot → her answers.
 */
import { describe, expect, it } from "vitest";
import {
  answerDefenseQuestion,
  buildDefenseRecallBlock,
  knowledgeFromEntries,
  parseDefenseRegister,
  snapshotKnowledge,
  splitRegisterEntries,
} from "../avatar/defenseRegister";

const FIXTURE_REGISTER = `# Major Hacks Register — standing knowledge

Seed entries (public record):
- TARGET (2013) — entry through an HVAC vendor's credentials; ~40M cards. Prevention: vendor
  access isolated + segmented payment network. His map: permission law, isolated experiment net.
- EQUIFAX (2017) — unpatched Apache Struts flaw, known patch unapplied; 147M people.
  Prevention: patch discipline + inventory of what runs where. His map: update/version stamps.

## Morning newspaper entries

- CISA — AGENTIC OFFENSIVE FRAMEWORKS ALERT (CISA alert 2026-11-30) — CISA says it has
  observed agentic offensive frameworks across federal agencies. Five frameworks named:
  ARTEX, Cairn, PentAGI, HexStrike, and Cyber Strike AI. CISA's central point: AOFs do not
  change the tactics; they increase speed and scale. Prevention per CISA: limit
  internet-facing assets, prompt patching prioritized by risk, phishing-resistant MFA,
  least privilege, network segmentation, centralized tamper-protected logging. His map:
  the recycled-tooling pattern formalized.
- PERPLEXITY — AUTONOMOUS CAIRN AGENT ATTACK (disclosure 2026-12-02) — an autonomous
  LLM-driven agent ran for about two weeks; peak: ~48,000 requests in 13 minutes across
  ~28,000 guessed API routes, >200 req/sec, rotating 40+ disposable accounts and ~290
  proxies, testing SSRF against cloud metadata endpoints (including encoded forms of
  169.254.169.254), sweeping object storage for .env.production and .aws/credentials.
  Prevention: SSRF egress controls on link-fetching features, metadata-endpoint hardening,
  per-account rate limits plus cross-account campaign detection, deny-by-default
  object-storage policies. His map: no direct touch.
- DEVELOPMENT — ARTEX (New York Times 2026-12-04) — the FBI's Nov 13 bulletin said Artex
  intrusions can progress from targeting to privileged access in under three hours.
  Prevention: CISA AOF guidance. His map: no direct touch.
- DOORDASH (disclosed 2026-12-03) — unauthorized actors used automated AI tools to probe
  DoorDash's systems; investigators determined a 34-day probe window went undetected.
  Prevention: patch discipline on public-facing systems, detection for sustained
  automated probing. His map: no direct stack touch.
`;

describe("defense register — parsing", () => {
  const knowledge = parseDefenseRegister(FIXTURE_REGISTER, "fixture");

  it("splits the register into its named entries", () => {
    const names = knowledge.entries.map((entry) => entry.name);
    expect(names).toContain("TARGET (2013)");
    expect(names).toContain("EQUIFAX (2017)");
    expect(names).toContain("PERPLEXITY");
    expect(names).toContain("DOORDASH (disclosed 2026-12-03)");
    expect(knowledge.entries.length).toBe(6);
  });

  it("extracts prevention and his map per entry", () => {
    const target = knowledge.entries.find((entry) => entry.name === "TARGET (2013)")!;
    expect(target.prevention).toContain("vendor access isolated");
    expect(target.hisMap).toContain("permission law");
  });

  it("names the five frameworks from the register's own CISA entry", () => {
    expect(knowledge.frameworks.map((framework) => framework.name)).toEqual([
      "ARTEX",
      "Cairn",
      "PentAGI",
      "HexStrike",
      "Cyber Strike AI",
    ]);
  });

  it("extracts the documented speed benchmarks, figures and all", () => {
    const { cairn, artexWindowHours, doordashProbeDays } = knowledge.benchmarks;
    expect(cairn).toEqual({
      requests: 48000,
      minutes: 13,
      requestsPerSecond: 200,
      routes: 28000,
      accounts: 40,
      proxies: 290,
    });
    expect(artexWindowHours).toBe(3);
    expect(doordashProbeDays).toBe(34);
  });

  it("a register that does not state a figure yields no figure", () => {
    const thin = parseDefenseRegister(
      "- ONLY ENTRY — a thing happened. Prevention: patch discipline.",
      "thin",
    );
    expect(thin.frameworks).toEqual([]);
    expect(thin.benchmarks.cairn).toBeNull();
    expect(thin.benchmarks.artexWindowHours).toBeNull();
  });
});

describe("defense register — her answers", () => {
  const knowledge = parseDefenseRegister(FIXTURE_REGISTER, "fixture");

  it("recognizes a named framework and answers from the register", () => {
    const answer = answerDefenseQuestion(knowledge, "What is Cairn?")!;
    expect(answer).toContain("Cairn");
    expect(answer).toContain("CISA");
    expect(answer).toContain("48,000");
    expect(answer).toContain("metadata");
  });

  it("names all five frameworks when asked which CISA named", () => {
    const answer = answerDefenseQuestion(
      knowledge,
      "Which agentic offensive frameworks did CISA name?",
    )!;
    for (const name of ["ARTEX", "Cairn", "PentAGI", "HexStrike", "Cyber Strike AI"]) {
      expect(answer).toContain(name);
    }
  });

  it("answers the SSRF question with the egress + metadata counter", () => {
    const answer = answerDefenseQuestion(
      knowledge,
      "How do we stop SSRF against the metadata endpoint?",
    )!;
    expect(answer).toContain("SSRF egress controls");
    expect(answer).toContain("169.254.169.254");
  });

  it("answers 'we patched it' with patch-then-rotate", () => {
    const answer = answerDefenseQuestion(
      knowledge,
      "We patched the server, are we done?",
    )!;
    expect(answer).toContain("does not revoke");
    expect(answer).toContain("authorized_keys");
  });

  it("answers the speed question with the documented timelines", () => {
    const answer = answerDefenseQuestion(knowledge, "How fast are these attacks?")!;
    expect(answer).toContain("under 3 hours");
    expect(answer).toContain("48,000");
    expect(answer).toContain("34 days");
  });

  it("answers from a named entry with its prevention and map", () => {
    const answer = answerDefenseQuestion(knowledge, "What happened at Target?")!;
    expect(answer).toContain("TARGET");
    expect(answer).toContain("vendor");
  });

  it("holds nothing for a question the register does not touch", () => {
    expect(answerDefenseQuestion(knowledge, "What is the capital of France?")).toBeNull();
    expect(buildDefenseRecallBlock(knowledge, "What is the capital of France?")).toBe("");
  });

  it("builds a recall block carrying counters and entries for the brain", () => {
    const block = buildDefenseRecallBlock(knowledge, "Tell me about Cairn and SSRF");
    expect(block).toContain("MONTU'S REGISTER");
    expect(block).toContain("Cairn");
    expect(block).toContain("SSRF");
    expect(block).toContain("PERPLEXITY");
  });
});

describe("defense register — the real snapshot", () => {
  const knowledge = snapshotKnowledge();

  it("carries the register's entries (100+ on record)", () => {
    expect(knowledge.entries.length).toBeGreaterThan(100);
  });

  it("extracts the five frameworks from the real CISA entry", () => {
    expect(knowledge.frameworks.map((framework) => framework.name)).toEqual([
      "ARTEX",
      "Cairn",
      "PentAGI",
      "HexStrike",
      "Cyber Strike AI",
    ]);
    const cairn = knowledge.frameworks.find((framework) => framework.name === "Cairn")!;
    expect(cairn.seenIn.length).toBeGreaterThan(0);
  });

  it("extracts the real benchmarks: Cairn's sweep, ARTEX's window, DoorDash's probe", () => {
    expect(knowledge.benchmarks.cairn).toEqual({
      requests: 48000,
      minutes: 13,
      requestsPerSecond: 200,
      routes: 28000,
      accounts: 40,
      proxies: 290,
    });
    expect(knowledge.benchmarks.artexWindowHours).toBe(3);
    expect(knowledge.benchmarks.doordashProbeDays).toBe(34);
    expect(knowledge.benchmarks.fastExploitEntries.length).toBeGreaterThan(0);
  });

  it("attaches register entries to the counter classes", () => {
    expect(knowledge.classSupport["ssrf-metadata"]!.length).toBeGreaterThan(0);
    expect(knowledge.classSupport["patch-discipline"]!.length).toBeGreaterThan(0);
    expect(knowledge.classSupport["camera-exposure"]!.length).toBeGreaterThan(0);
  });

  it("answers the framework question from the real register", () => {
    const answer = answerDefenseQuestion(knowledge, "What is ARTEX?")!;
    expect(answer).toContain("ARTEX");
    expect(answer).toContain("under three hours");
  });

  it("knowledgeFromEntries and the splitter agree on the fixture", () => {
    const raw = splitRegisterEntries(FIXTURE_REGISTER);
    const rebuilt = knowledgeFromEntries(raw, "fixture");
    expect(rebuilt.entries.length).toBe(6);
    expect(rebuilt.frameworks.length).toBe(5);
  });
});
