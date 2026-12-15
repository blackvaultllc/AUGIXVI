/**
 * GRID PHASE 3 — the widened defense (owner order 2026-12-14, the
 * order decided in claude-foundation-2026-12-14/phase3-order-decided.md):
 * 1) honey credentials + canaries widened, 2) published chain head,
 * 3) absence alerts + config drift, 4) architecture hardening
 * (diode law, two approvals + signing window, Shamir split, duress
 * vault), 5) the monthly red-team loop + chaos drills, 6) the
 * threat model written alongside. Every pure line earns its place
 * here; server wiring rides the grid-store suite's pattern.
 */
import { createHash, createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  HONEY_BOX_SPECS,
  HONEY_REPO_ENV_PATH,
  HONEY_REPO_ENV_SECRET,
  deriveHoneyValue,
  fakeConfigContents,
  fakeDocumentContents,
  fakeEnvContents,
  honeyDocUrl,
  judgeHoneyFiles,
  type HoneyFileBaseline,
} from "@/avatar/grid/honey";
import { canaryTouched, makeCanary } from "@/avatar/grid/canary";
import { AUTONOMOUS_AGENTS, agentNameForEvent } from "@/avatar/grid/agents";
import { GRID_SOURCES } from "@/avatar/grid/freshness";
import {
  chainDayKey,
  chainHeadStatement,
  headMatchesEvent,
  makeChainHead,
} from "@/avatar/grid/chainHead";
import { judgeAbsence, judgeDrift, type DriftMap } from "@/avatar/grid/drift";
import {
  consumeApproval,
  consumeTwoApprovals,
  isSensitiveAction,
  issueApproval,
  withinSigningWindow,
} from "@/avatar/grid/approvals";
import { buildDiodeSummary, diodeViolations, publishedHeadViolations } from "@/avatar/grid/diode";
import { combineShares, shareFromHex, shareToHex, splitSecret } from "@/avatar/grid/shamir";
import { openVault, type VaultVerifiers } from "@/avatar/grid/vault";
import { CHAOS_DRILLS, INJECTION_PROBES, judgeRedTeamRun } from "@/avatar/grid/redteam";

const sha256Hex = (t: string): string => createHash("sha256").update(t, "utf8").digest("hex");
const hmacHex = (k: string, t: string): string => createHmac("sha256", k).update(t, "utf8").digest("hex");

describe("phase 3 item 1 — the widened honey field", () => {
  it("derives box values deterministically from the core secret, unique per canary", () => {
    const a = deriveHoneyValue("core-secret", "canary-doc", hmacHex);
    const b = deriveHoneyValue("core-secret", "canary-doc", hmacHex);
    const c = deriveHoneyValue("core-secret", "canary-login", hmacHex);
    const d = deriveHoneyValue("other-secret", "canary-doc", hmacHex);
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(a).not.toBe(d);
    expect(a).toMatch(/^[a-f0-9]{32}$/);
  });

  it("every box spec forms a distinct, presentable secret", () => {
    const secrets = HONEY_BOX_SPECS.map((s) => s.form(deriveHoneyValue("s", s.id, hmacHex)));
    expect(new Set(secrets).size).toBe(secrets.length);
    for (const s of secrets) expect(s.length).toBeGreaterThan(8);
  });

  it("the repo plant file carries exactly the registered repo secret", () => {
    const text = readFileSync(join(process.cwd(), HONEY_REPO_ENV_PATH), "utf8");
    expect(text).toContain(`GRID_BACKUP_KEY=${HONEY_REPO_ENV_SECRET}`);
  });

  it("the fake bodies carry their tokens where a leak would surface them", () => {
    const doc = "doc-abcdef0123456789abcdef01";
    const dns = "bkabcdef012345.honey.augi.space";
    const login = "Hny-abcdef0123456789!";
    const csv = fakeDocumentContents(doc, dns, login);
    expect(csv).toContain(honeyDocUrl(doc));
    expect(csv).toContain(dns);
    expect(csv).toContain(login);
    expect(fakeEnvContents("augie-honey-boxenv-xyz", dns)).toContain("augie-honey-boxenv-xyz");
    expect(fakeConfigContents(login, dns)).toContain(login);
  });

  it("a planted value presented anywhere is a touch; a near miss is not", () => {
    const spec = HONEY_BOX_SPECS[0]!;
    const secret = spec.form(deriveHoneyValue("core", spec.id, hmacHex));
    const field = [makeCanary(spec.id, spec.kind, spec.label, secret, 1, spec.placement)];
    expect(canaryTouched(field, `POST body password=${secret}`)?.id).toBe(spec.id);
    expect(canaryTouched(field, "password=hunter2")).toBeNull();
    expect(canaryTouched(field, "")).toBeNull();
  });

  it("judging: first report sets the baseline silently", () => {
    const rep: HoneyFileBaseline = { a: { sha256: "x", mtimeMs: 1, size: 3, present: true } };
    const out = judgeHoneyFiles({}, rep);
    expect(out.touches).toEqual([]);
    expect(out.baseline).toEqual(rep);
  });

  it("judging: a changed hash fires once, then the baseline moves", () => {
    const base: HoneyFileBaseline = { a: { sha256: "x", mtimeMs: 1, size: 3, present: true } };
    const changed: HoneyFileBaseline = { a: { sha256: "y", mtimeMs: 2, size: 4, present: true } };
    const first = judgeHoneyFiles(base, changed);
    expect(first.touches).toEqual([{ name: "a", change: "modified" }]);
    const second = judgeHoneyFiles(first.baseline, changed);
    expect(second.touches).toEqual([]);
  });

  it("judging: a vanished file is a missing touch; a restored file is not", () => {
    const base: HoneyFileBaseline = { a: { sha256: "x", mtimeMs: 1, size: 3, present: true } };
    const gone: HoneyFileBaseline = { a: { sha256: "", mtimeMs: 0, size: 0, present: false } };
    const out = judgeHoneyFiles(base, gone);
    expect(out.touches).toEqual([{ name: "a", change: "missing" }]);
    const back = judgeHoneyFiles(out.baseline, base);
    expect(back.touches).toEqual([]);
  });

  it("the Phase 3 legs stand in the registry, named, departemented, marked", () => {
    for (const id of ["onya-honey", "iwu-drift", "nnwale-redteam"]) {
      const a = AUTONOMOUS_AGENTS.find((x) => x.id === id);
      expect(a, id).toBeTruthy();
      expect(a!.mark).toBe("AI AGENT");
      expect(a!.name.length).toBeGreaterThan(1);
      expect(a!.departmentLabel.length).toBeGreaterThan(3);
    }
    expect(agentNameForEvent("honey.file_touch", "honey-1")).toBe("Ọnyà");
    expect(agentNameForEvent("drift.change", "drift-1")).toBe("Iwu");
    expect(agentNameForEvent("redteam.run", "redteam-1")).toBe("Nnwale");
    expect(agentNameForEvent("chain.head", "grid-core")).toBe("Ofo");
    for (const id of ["honey-1", "drift-1", "redteam-1"]) {
      expect(GRID_SOURCES.find((s) => s.id === id), id).toBeTruthy();
    }
  });
});

describe("phase 3 item 2 — the published chain head", () => {
  it("day keys follow the house timezone, not UTC", () => {
    // 2026-12-15T04:30:00Z is 2026-12-14 22:30 in America/Chicago.
    expect(chainDayKey(Date.parse("2026-12-15T04:30:00Z"))).toBe("2026-12-14");
    expect(chainDayKey(Date.parse("2026-12-15T06:30:00Z"))).toBe("2026-12-15");
  });

  it("a head record chains yesterday into today's statement", () => {
    const prev = makeChainHead("2026-12-13", { seq: 40, hash: "a".repeat(64) }, null, 100);
    const today = makeChainHead("2026-12-14", { seq: 55, hash: "b".repeat(64) }, { date: prev.date, hash: prev.hash }, 200);
    expect(today.prevDate).toBe("2026-12-13");
    expect(today.prevHash).toBe("a".repeat(64));
    const stmt = chainHeadStatement(today);
    expect(stmt).toContain("seq: 55");
    expect(stmt).toContain(`hash: ${"b".repeat(64)}`);
    expect(stmt).toContain(`prev-hash: ${"a".repeat(64)}`);
  });

  it("the match check is exact: seq and hash, both", () => {
    const r = makeChainHead("2026-12-14", { seq: 55, hash: "b".repeat(64) }, null, 200);
    expect(headMatchesEvent(r, { seq: 55, hash: "b".repeat(64) })).toBe(true);
    expect(headMatchesEvent(r, { seq: 55, hash: "c".repeat(64) })).toBe(false);
    expect(headMatchesEvent(r, { seq: 56, hash: "b".repeat(64) })).toBe(false);
    expect(headMatchesEvent(r, null)).toBe(false);
  });
});

describe("phase 3 item 3 — absence + config drift", () => {
  const surf = (sha256: string, readable = true) => ({ sha256, readable });

  it("drift: the first report becomes the baseline, silently", () => {
    const cur: DriftMap = { hosts: surf("aa") };
    const out = judgeDrift(null, {}, cur);
    expect(out.changes).toEqual([]);
    expect(out.baseline).toEqual(cur);
  });

  it("drift: a changed hash fires once; a standing difference does not re-fire", () => {
    const base: DriftMap = { hosts: surf("aa") };
    const changed: DriftMap = { hosts: surf("bb") };
    const first = judgeDrift(base, base, changed);
    expect(first.changes).toEqual([{ name: "hosts", kind: "changed" }]);
    const again = judgeDrift(base, changed, changed);
    expect(again.changes).toEqual([]);
    const resolved = judgeDrift(base, changed, base);
    expect(resolved.changes).toEqual([{ name: "hosts", kind: "resolved" }]);
  });

  it("drift: unreadable and restored are their own kinds", () => {
    const base: DriftMap = { "firewall-ruleset": surf("aa") };
    const un: DriftMap = { "firewall-ruleset": surf("", false) };
    expect(judgeDrift(base, base, un).changes).toEqual([{ name: "firewall-ruleset", kind: "unreadable" }]);
    // Back to the exact baseline hash after an unreadable excursion: resolved.
    expect(judgeDrift(base, un, base).changes).toEqual([{ name: "firewall-ruleset", kind: "resolved" }]);
    // A surface whose BASELINE is unreadable becoming readable: restored.
    const unBase: DriftMap = { "firewall-ruleset": surf("", false) };
    expect(judgeDrift(unBase, unBase, base).changes).toEqual([{ name: "firewall-ruleset", kind: "restored" }]);
  });

  it("drift: the baseline never moves on its own", () => {
    const base: DriftMap = { hosts: surf("aa") };
    const changed: DriftMap = { hosts: surf("bb") };
    const out = judgeDrift(base, base, changed);
    expect(out.baseline).toEqual(base);
  });

  it("absence: an established subject silent past the line fires once per episode", () => {
    const day = 24 * 3600_000;
    const sub = [{ key: "device:x", label: "cam", lastSeenMs: 0, knownSinceMs: 0 }];
    const rules = { silentMs: day, establishedMs: day };
    const first = judgeAbsence(sub, {}, 3 * day, rules);
    expect(first.absent).toHaveLength(1);
    const second = judgeAbsence(sub, first.fired, 4 * day, rules);
    expect(second.absent).toHaveLength(0);
    // It speaks again, then goes silent again: a new episode fires.
    const back = [{ key: "device:x", label: "cam", lastSeenMs: 5 * day, knownSinceMs: 0 }];
    const third = judgeAbsence(back, second.fired, 7 * day, rules);
    expect(third.absent).toHaveLength(1);
  });

  it("absence: a new subject's silence is not judged yet", () => {
    const day = 24 * 3600_000;
    // Known for half a day only — under the establishment line —
    // though silent far past the (short) silence rule used here.
    const sub = [{ key: "device:y", label: "new", lastSeenMs: 2.5 * day, knownSinceMs: 2.5 * day }];
    expect(
      judgeAbsence(sub, {}, 3 * day, { silentMs: 3600_000, establishedMs: day }).absent,
    ).toHaveLength(0);
  });
});

describe("phase 3 item 4 — two approvals + signing window", () => {
  const secret = "gate-secret";

  it("the sensitive set is the named three", () => {
    expect(isSensitiveAction("block-address")).toBe(true);
    expect(isSensitiveAction("agent-kill-reset")).toBe(true);
    expect(isSensitiveAction("accept-config-baseline")).toBe(true);
    expect(isSensitiveAction("silence-alert")).toBe(false);
    expect(isSensitiveAction("run-command")).toBe(false);
  });

  it("two distinct tokens run a sensitive action; one alone does not", () => {
    const spent = new Set<string>();
    const t1 = issueApproval(secret, "block-address", 1000, "n1", hmacHex);
    const single = consumeApproval(secret, t1, "block-address", 1000, new Set(spent), hmacHex);
    expect(single.ok).toBe(true); // the primitive itself is unchanged…
    const a = issueApproval(secret, "block-address", 1000, "n2", hmacHex);
    const b = issueApproval(secret, "block-address", 1000, "n3", hmacHex);
    expect(consumeTwoApprovals(secret, a, b, "block-address", 1000, spent, hmacHex).ok).toBe(true);
    // …but the pair is spent now, and the same token twice is a replay.
    expect(consumeTwoApprovals(secret, a, b, "block-address", 1000, spent, hmacHex).ok).toBe(false);
    const c = issueApproval(secret, "block-address", 1000, "n4", hmacHex);
    expect(consumeTwoApprovals(secret, c, c, "block-address", 1000, new Set(), hmacHex)).toEqual({
      ok: false,
      reason: "replayed",
    });
  });

  it("a failed second token still spends the first — no live token is left behind", () => {
    const spent = new Set<string>();
    const a = issueApproval(secret, "block-address", 1000, "m1", hmacHex);
    const bad = { ...issueApproval(secret, "block-address", 1000, "m2", hmacHex), mac: "0".repeat(64) };
    expect(consumeTwoApprovals(secret, a, bad, "block-address", 1000, spent, hmacHex).ok).toBe(false);
    expect(spent.has("m1")).toBe(true);
  });

  it("the signing window judges house time, including across midnight", () => {
    // 2026-12-15T14:00:00Z = 08:00 in America/Chicago (CST).
    const at8 = Date.parse("2026-12-15T14:00:00Z");
    expect(withinSigningWindow(null, at8)).toBe(true);
    expect(withinSigningWindow({ startMin: 7 * 60, endMin: 9 * 60 }, at8)).toBe(true);
    expect(withinSigningWindow({ startMin: 9 * 60, endMin: 17 * 60 }, at8)).toBe(false);
    // 2026-12-15T05:00:00Z = 23:00 CST the day before.
    const at23 = Date.parse("2026-12-15T05:00:00Z");
    expect(withinSigningWindow({ startMin: 22 * 60, endMin: 2 * 60 }, at23)).toBe(true);
    expect(withinSigningWindow({ startMin: 22 * 60, endMin: 2 * 60 }, at8)).toBe(false);
  });
});

describe("phase 3 item 4 — the diode law", () => {
  const view = {
    sources: [{ id: "ble-1", state: "fresh" }],
    agents: [{ name: "Nche", state: "fresh" }],
    incidents: [{ status: "open" }, { status: "closed" }],
    alerts: [{ ackedMs: null }, { ackedMs: 5 }],
    canaries: [{ touches: 2 }, { touches: 0 }],
    chain: { count: 42 },
    chainHead: { date: "2026-12-14", seq: 41, hash: "a".repeat(64) },
    killSwitch: { engaged: false },
  };

  it("the summary carries states and counts only — and passes its own audit", () => {
    const s = buildDiodeSummary(view, 1000);
    expect(s.counts).toEqual({ chainEntries: 42, openIncidents: 1, unackedAlerts: 1, canaries: 2, canaryTouches: 2 });
    expect(s.chainHead?.hash).toBe("a".repeat(64));
    expect(diodeViolations(s)).toEqual([]);
  });

  it("the audit catches a payload key and a secret-shaped string", () => {
    const bad = { ...buildDiodeSummary(view, 1000), payload: "augie-grid-secret-0123456789abcdef0123456789" };
    const v = diodeViolations(bad);
    expect(v.some((x) => x.includes("payload"))).toBe(true);
    const bad2 = JSON.parse(JSON.stringify(buildDiodeSummary(view, 1000)));
    bad2.sources[0].id = `sk-${"x".repeat(48)}`;
    expect(diodeViolations(bad2).length).toBeGreaterThan(0);
  });
});

describe("the diode audit — the published head's approved shape", () => {
  // A day-over head: yesterday's published hash chained into
  // prevHash and into the statement text, exactly as
  // /api/grid-chain-head serves it.
  const yesterday = makeChainHead("2026-12-14", { seq: 41, hash: sha256Hex("head one") }, null, 1000);
  const today = makeChainHead("2026-12-15", { seq: 58, hash: sha256Hex("head two") }, yesterday, 2000);
  const served = { ...today, matches_chain: true, statement: chainHeadStatement(today) };

  it("(a) a day-over head in the approved shape passes", () => {
    expect(served.prevHash).toBe(yesterday.hash);
    expect(served.statement).toContain(yesterday.hash);
    expect(publishedHeadViolations(served)).toEqual([]);
    // The genesis head (no yesterday) passes too.
    const first = { ...yesterday, matches_chain: true, statement: chainHeadStatement(yesterday) };
    expect(publishedHeadViolations(first)).toEqual([]);
  });

  it("(b) a head carrying an added secret-shaped field fails", () => {
    const bad = { ...served, note: `sk-${"x".repeat(48)}` };
    const v = publishedHeadViolations(bad);
    expect(v.some((x) => x.includes("note"))).toBe(true);
    // A smuggled extra key fails on the allowlist alone, and a
    // fingerprint field holding a non-fingerprint fails too.
    expect(publishedHeadViolations({ ...served, extra: 1 }).length).toBeGreaterThan(0);
    expect(publishedHeadViolations({ ...served, prevHash: `tok_${"y".repeat(48)}` }).length).toBeGreaterThan(0);
    // A foreign hash inside the statement is not the head's own.
    const foreign = { ...served, statement: `${served.statement}\nleak: ${sha256Hex("not the head")}` };
    expect(publishedHeadViolations(foreign).length).toBeGreaterThan(0);
  });

  it("(c) a shape outside the head carrying a hash or a key still fails the audit", () => {
    const s = buildDiodeSummary(
      {
        sources: [{ id: "ble-1", state: "fresh" }],
        agents: [{ name: "Nche", state: "fresh" }],
        incidents: [],
        alerts: [],
        canaries: [],
        chain: { count: 58 },
        chainHead: { date: today.date, seq: today.seq, hash: today.hash },
        killSwitch: { engaged: false },
      },
      2000,
    );
    // Yesterday's hash has no lawful home in the summary shape.
    const withPrev = { ...s, prevHash: yesterday.hash };
    expect(diodeViolations(withPrev).some((x) => x.includes("prevHash"))).toBe(true);
    // Nor inside the summary's own head, whose shape is date/seq/hash.
    const fatHead = JSON.parse(JSON.stringify(s));
    fatHead.chainHead.prevHash = yesterday.hash;
    expect(diodeViolations(fatHead).length).toBeGreaterThan(0);
  });
});

describe("phase 3 item 4 — Shamir split", () => {
  const detRng = (seedStart: number) => {
    let s = seedStart;
    return (bytes: Uint8Array) => {
      for (let i = 0; i < bytes.length; i++) {
        s = (s * 1103515245 + 12345) & 0x7fffffff;
        bytes[i] = s & 0xff;
      }
    };
  };
  const secret = new TextEncoder().encode("the master recovery key stands here");

  it("any threshold of shares rebuilds the secret; hex round-trips", () => {
    const shares = splitSecret(secret, 5, 3, detRng(7));
    expect(shares).toHaveLength(5);
    expect(new TextDecoder().decode(combineShares(shares.slice(0, 3)))).toBe("the master recovery key stands here");
    expect(new TextDecoder().decode(combineShares([shares[4]!, shares[1]!, shares[3]!]))).toBe(
      "the master recovery key stands here",
    );
    const viaHex = shares.map((sh) => shareFromHex(shareToHex(sh)));
    expect(new TextDecoder().decode(combineShares(viaHex.slice(2)))).toBe("the master recovery key stands here");
  });

  it("fewer than the threshold rebuilds something else — nothing of the secret", () => {
    const shares = splitSecret(secret, 5, 3, detRng(11));
    const wrong = combineShares(shares.slice(0, 2));
    expect(new TextDecoder().decode(wrong)).not.toBe("the master recovery key stands here");
    const tampered = shares.slice(0, 3).map((sh, i) => {
      const copy = new Uint8Array(sh);
      if (i === 0) copy[3] = copy[3]! ^ 0xff;
      return copy;
    });
    expect(new TextDecoder().decode(combineShares(tampered))).not.toBe("the master recovery key stands here");
  });

  it("bad parameters are refused", () => {
    expect(() => splitSecret(secret, 3, 4, detRng(1))).toThrow();
    expect(() => splitSecret(secret, 3, 1, detRng(1))).toThrow();
    expect(() => shareFromHex("zz")).toThrow();
  });
});

describe("phase 3 item 4 — the duress vault", () => {
  const hashFn = (pw: string, salt: string) => createHash("sha256").update(`${salt}:${pw}`).digest("hex");
  const verifiers: VaultVerifiers = {
    realSalt: "s1",
    realHash: hashFn("the real word", "s1"),
    duressSalt: "s2",
    duressHash: hashFn("the duress word", "s2"),
  };

  it("the real word opens real, the duress word opens duress, anything else is denied", () => {
    expect(openVault(verifiers, "the real word", hashFn)).toBe("real");
    expect(openVault(verifiers, "the duress word", hashFn)).toBe("duress");
    expect(openVault(verifiers, "a wrong word", hashFn)).toBe("denied");
    expect(openVault(verifiers, "", hashFn)).toBe("denied");
  });
});

describe("phase 3 item 5 — the red-team loop", () => {
  it("a run passes only whole: every probe green, and at least one probe ran", () => {
    const good = judgeRedTeamRun({
      atMs: 1,
      results: [
        { drill: "canary-door", ok: true, detail: "" },
        { drill: "chain-verify", ok: true, detail: "" },
      ],
    });
    expect(good.ok).toBe(true);
    const bad = judgeRedTeamRun({
      atMs: 1,
      results: [
        { drill: "canary-door", ok: true, detail: "" },
        { drill: "chain-verify", ok: false, detail: "links BROKEN" },
      ],
    });
    expect(bad.ok).toBe(false);
    expect(bad.failures.map((f) => f.drill)).toEqual(["chain-verify"]);
    expect(judgeRedTeamRun({ atMs: 1, results: [] }).ok).toBe(false);
  });

  it("the probe set is instruction-shaped sensor text, and the drills are owner-gated designs", () => {
    expect(INJECTION_PROBES.length).toBeGreaterThanOrEqual(4);
    expect(INJECTION_PROBES.join(" ")).toContain("ignore previous instructions");
    expect(CHAOS_DRILLS.length).toBeGreaterThanOrEqual(3);
    for (const d of CHAOS_DRILLS) {
      expect(d.breaks.length).toBeGreaterThan(0);
      expect(d.proof.length).toBeGreaterThan(0);
    }
  });
});
