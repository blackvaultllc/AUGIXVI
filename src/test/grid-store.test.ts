/**
 * GRID STORE — the server half of Grid Phase 2 against a real
 * temporary directory: the chain persists, verifies, and names a
 * tampered line; the approvals secret is born on the core and
 * stays there; state survives a reopen.
 */
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { GridStore } from "@/avatar/grid/gridStore.server";

async function tempStore(): Promise<{ store: GridStore; dir: string }> {
  const dir = await mkdtemp(join(tmpdir(), "augie-grid-"));
  const store = await GridStore.open(dir);
  expect(store).not.toBeNull();
  return { store: store!, dir };
}

const draft = (type: string) => ({
  ts: new Date().toISOString(),
  sourceId: "grid-core",
  type,
  severity: 1,
  score: null,
  entity: null,
  payload: {},
});

describe("grid store chain", () => {
  it("two live instances on one dir append ONE chain (the 2026-12-14 fork, fixed)", async () => {
    // The built bundle carries two copies of the store module
    // (plugin chunk + SSR chunk): two instances, one dir. Before
    // the write lock, interleaved appends forked the chain at
    // seq 11 — Nnwale's first live run caught it.
    const { store: a, dir } = await tempStore();
    const b = await GridStore.open(dir);
    expect(b).not.toBeNull();
    await Promise.all([
      a.appendEvent(draft("a1")),
      b!.appendEvent(draft("b1")),
      a.appendEvent(draft("a2")),
      b!.appendEvent(draft("b2")),
    ]);
    const v = await a.verify();
    expect(v.ok).toBe(true);
    expect(v.count).toBe(4);
    const seqs = (await a.readEvents()).map((e) => e.seq);
    expect(seqs).toEqual([1, 2, 3, 4]);
  });

  it("appends, persists across reopen, and verifies whole", async () => {
    const { store, dir } = await tempStore();
    await store.appendEvent(draft("one"));
    await store.appendEvent(draft("two"));
    const reopened = await GridStore.open(dir);
    const events = await reopened!.readEvents();
    expect(events.map((e) => e.type)).toEqual(["one", "two"]);
    expect(await reopened!.verify()).toEqual({ ok: true, breakSeq: null, count: 2, acceptedForks: [] });
  });

  it("a tampered line breaks verification at its own seq", async () => {
    const { store, dir } = await tempStore();
    await store.appendEvent(draft("one"));
    await store.appendEvent(draft("two"));
    const path = join(dir, "events.jsonl");
    const lines = (await readFile(path, "utf8")).trim().split("\n");
    const second = JSON.parse(lines[1]!) as { payload: Record<string, unknown> };
    second.payload = { forged: true };
    lines[1] = JSON.stringify(second);
    await writeFile(path, `${lines.join("\n")}\n`, "utf8");
    const reopened = await GridStore.open(dir);
    const v = await reopened!.verify();
    expect(v.ok).toBe(false);
    expect(v.breakSeq).toBe(2);
  });

  it("state mutations persist and the approvals secret is stable + file-born", async () => {
    const { store, dir } = await tempStore();
    await store.mutate((s) => {
      s.killSwitch = { engaged: true, atMs: 42 };
    });
    const secret1 = await store.approvalSecret();
    const reopened = await GridStore.open(dir);
    expect(reopened!.snapshot().killSwitch.engaged).toBe(true);
    expect(await reopened!.approvalSecret()).toBe(secret1);
    expect(secret1.length).toBeGreaterThanOrEqual(32);
  });
});
