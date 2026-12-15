/**
 * THE ACCEPTED FORK — the owner's ruling on the seq-11 fork of
 * 2026-12-14, pinned against the LIVE record itself (the fixture
 * is the core's events.jsonl read off the Parrot on 2026-12-15,
 * before the ruling was entered): the chain carrying the fork
 * verifies whole under the ruling, annotated; the strict walk
 * still names the fork as a break; any OTHER divergence — a
 * tampered forked line, a missing forked line, a second fork —
 * still breaks; and the acceptance event itself chains onto the
 * record and verifies like any other line.
 */
import { createHash } from "node:crypto";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  ACCEPTED_CHAIN_FORKS,
  chainEvent,
  parseChainLine,
  verifyChain,
  verifyChainWithRulings,
  type GridEvent,
} from "@/avatar/grid/eventChain";
import { GridStore } from "@/avatar/grid/gridStore.server";

const sha256 = (text: string): string => createHash("sha256").update(text, "utf8").digest("hex");

const FIXTURE = join(process.cwd(), "src", "test", "fixtures", "grid-chain-fork-2026-12-14.jsonl");

async function liveRecord(): Promise<GridEvent[]> {
  const text = await readFile(FIXTURE, "utf8");
  const out: GridEvent[] = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    const e = parseChainLine(line);
    expect(e, `fixture line parses: ${line.slice(0, 60)}`).not.toBeNull();
    out.push(e!);
  }
  return out;
}

describe("the accepted seq-11 fork (owner's ruling, 2026-12-15)", () => {
  it("the ruling is keyed to the live record's own hashes", async () => {
    const events = await liveRecord();
    const ruling = ACCEPTED_CHAIN_FORKS.find((f) => f.id === "2026-12-14-seq-11");
    expect(ruling).toBeDefined();
    const parent = events.find((e) => e.seq === ruling!.forkSeq - 1);
    expect(parent?.hash).toBe(ruling!.parentHash);
    for (const w of ruling!.window) {
      const line = events.find((e) => e.hash === w.hash);
      expect(line, `window line ${w.hash.slice(0, 12)} stands in the record`).toBeDefined();
      expect(line!.seq).toBe(w.seq);
      expect(line!.prevHash).toBe(w.prevHash);
    }
    const tip = events.find((e) => e.hash === ruling!.trunkTipHash);
    expect(tip?.seq).toBe(ruling!.trunkTipSeq);
    const resumed = events.find((e) => e.seq === ruling!.trunkTipSeq + 1);
    expect(resumed?.prevHash).toBe(ruling!.trunkTipHash);
  });

  it("(a) the chain carrying the fork verifies whole, with the annotation", async () => {
    const events = await liveRecord();
    const verdict = verifyChainWithRulings(events, sha256);
    expect(verdict.break).toBeNull();
    expect(verdict.accepted.map((f) => f.id)).toEqual(["2026-12-14-seq-11"]);
  });

  it("(a) the strict walk still names the fork as a break — the ruling, not a weakening, carries it", async () => {
    const events = await liveRecord();
    const brk = verifyChain(events, sha256);
    expect(brk).not.toBeNull();
    expect(brk!.seq).toBe(11);
  });

  it("(a) the store verifies the forked record whole and names the accepted fork", async () => {
    const dir = await mkdtemp(join(tmpdir(), "augie-grid-fork-"));
    await writeFile(join(dir, "events.jsonl"), await readFile(FIXTURE, "utf8"), "utf8");
    const store = await GridStore.open(dir);
    expect(store).not.toBeNull();
    const v = await store!.verify();
    expect(v.ok).toBe(true);
    expect(v.breakSeq).toBeNull();
    expect(v.acceptedForks).toEqual(["2026-12-14-seq-11"]);
  });

  it("(b) a tampered forked line still breaks — the window is hash-checked, not waved through", async () => {
    const events = await liveRecord();
    const idx = events.findIndex((e) => e.hash === ACCEPTED_CHAIN_FORKS[0]!.window[1]!.hash);
    const tampered = events.map((e, i) =>
      i === idx ? { ...e, payload: { ...e.payload, forged: true } } : e,
    );
    const verdict = verifyChainWithRulings(tampered, sha256);
    expect(verdict.break).not.toBeNull();
    expect(verdict.break!.reason).toBe("hash-mismatch");
    expect(verdict.accepted).toEqual([]);
  });

  it("(b) a forked line struck from the record still breaks", async () => {
    const events = await liveRecord();
    const sideTip = ACCEPTED_CHAIN_FORKS[0]!.window[2]!.hash;
    const struck = events.filter((e) => e.hash !== sideTip);
    const verdict = verifyChainWithRulings(struck, sha256);
    expect(verdict.break).not.toBeNull();
    expect(verdict.accepted).toEqual([]);
  });

  it("(b) a second fork anywhere else still breaks", async () => {
    const events = await liveRecord();
    const head = events[events.length - 1]!;
    const draftA = {
      ts: "2026-12-15T06:00:00.000Z",
      sourceId: "grid-core",
      type: "canary.touch",
      severity: 1,
      score: null,
      entity: null,
      payload: { agent: "Isi Nche" },
    };
    const a = chainEvent(head, draftA, sha256);
    const b = chainEvent(head, { ...draftA, type: "redteam.run" }, sha256);
    const a2 = chainEvent(a, draftA, sha256);
    const b2 = chainEvent(b, { ...draftA, type: "redteam.run" }, sha256);
    const resumed = chainEvent(b2, draftA, sha256);
    const verdict = verifyChainWithRulings([...events, a, b, a2, b2, resumed], sha256);
    expect(verdict.break).not.toBeNull();
    // The one accepted fork was crossed; the second was not forgiven.
    expect(verdict.accepted.map((f) => f.id)).toEqual(["2026-12-14-seq-11"]);
  });

  it("(c) the acceptance event chains onto the record and verifies like any other line", async () => {
    const events = await liveRecord();
    const head = events[events.length - 1]!;
    const acceptance = chainEvent(
      head,
      {
        ts: "2026-12-15T05:14:00.000Z",
        sourceId: "grid-core",
        type: "chain.fork_accepted",
        severity: 1,
        score: null,
        entity: null,
        payload: {
          agent: "Ofo",
          forkId: "2026-12-14-seq-11",
          ruling: "owner accepted the fork as recorded history",
          ruledDate: "2026-12-15",
        },
      },
      sha256,
    );
    expect(acceptance.seq).toBe(head.seq + 1);
    expect(acceptance.prevHash).toBe(head.hash);
    const verdict = verifyChainWithRulings([...events, acceptance], sha256);
    expect(verdict.break).toBeNull();
    expect(verdict.accepted.map((f) => f.id)).toEqual(["2026-12-14-seq-11"]);
  });

  it("the mechanism is general: an injected ruling carries a synthetic fork, and only that fork", () => {
    const draft = (type: string) => ({
      ts: "2026-12-15T00:00:00.000Z",
      sourceId: "grid-core",
      type,
      severity: 1,
      score: null,
      entity: null,
      payload: {},
    });
    const e1 = chainEvent(null, draft("one"), sha256);
    const e2 = chainEvent(e1, draft("two"), sha256);
    const a3 = chainEvent(e2, draft("three-a"), sha256);
    const b3 = chainEvent(e2, draft("three-b"), sha256);
    const b4 = chainEvent(b3, draft("four"), sha256);
    const ruling = {
      id: "synthetic",
      forkSeq: 3,
      parentHash: e2.hash,
      window: [
        { seq: a3.seq, prevHash: a3.prevHash, hash: a3.hash },
        { seq: b3.seq, prevHash: b3.prevHash, hash: b3.hash },
      ],
      trunkTipSeq: b3.seq,
      trunkTipHash: b3.hash,
      note: "synthetic",
    };
    // File order interleaved as the live fork was: trunk line of
    // the next seq rides the OTHER branch in between.
    const a4 = chainEvent(a3, draft("four-a"), sha256);
    const chain = [e1, e2, a3, b3, a4, b4];
    const withRuling = verifyChainWithRulings(chain, sha256, [ruling]);
    expect(withRuling.break).not.toBeNull(); // a4 is not in this ruling's window — strict
    const exact = verifyChainWithRulings([e1, e2, a3, b3, b4], sha256, [ruling]);
    expect(exact.break).toBeNull();
    expect(exact.accepted.map((f) => f.id)).toEqual(["synthetic"]);
    // Without the ruling, the same chain is a break.
    expect(verifyChainWithRulings([e1, e2, a3, b3, b4], sha256, []).break).not.toBeNull();
  });
});
