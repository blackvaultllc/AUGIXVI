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
