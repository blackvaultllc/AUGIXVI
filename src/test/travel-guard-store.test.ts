/**
 * TRAVEL GUARD STORE — the server half of the Security Defense
 * Map against a real temporary directory: the first read seeds
 * the Morocco record and keeps it, his edits outrank the seed,
 * a corrupt copy reads empty rather than resurrecting the seed,
 * and the file lands at mode 0600.
 */
import { mkdtemp, readFile, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import * as fs from "node:fs/promises";
import { FileTravelGuardStore } from "@/avatar/travelGuardStore.server";

async function tempStore(): Promise<{ store: FileTravelGuardStore; dir: string }> {
  const dir = await mkdtemp(join(tmpdir(), "augie-travel-guard-"));
  return { store: new FileTravelGuardStore(fs, dir), dir };
}

describe("travel guard store", () => {
  it("seeds Morocco on the first read and keeps the seeded copy", async () => {
    const { store, dir } = await tempStore();
    const first = await store.read();
    expect(first.cards[0]?.country).toBe("Morocco");
    expect(first.contacts).toEqual([]);
    const raw = JSON.parse(await readFile(join(dir, "travel-guard.json"), "utf8")) as {
      cards: Array<{ country: string }>;
    };
    expect(raw.cards[0]?.country).toBe("Morocco");
    const mode = (await stat(join(dir, "travel-guard.json"))).mode & 0o777;
    expect(mode).toBe(0o600);
    const second = await store.read();
    expect(second.updatedAtMs).toBe(first.updatedAtMs);
  });

  it("keeps his edits over the seed on the next read", async () => {
    const { store } = await tempStore();
    await store.read();
    const saved = await store.update((file) => ({
      ...file,
      contacts: [
        { id: "ct-1", name: "Amina", relation: "Aunt", address: "Rabat", phone: "+212 600-000000", note: "" },
      ],
      location: { lat: 34.0209, lon: -6.8416, label: "Family house", note: "", setAtMs: 7 },
    }));
    expect(saved.contacts).toHaveLength(1);
    const reread = await store.read();
    expect(reread.contacts[0]?.name).toBe("Amina");
    expect(reread.location?.label).toBe("Family house");
  });

  it("reads a corrupt copy as empty — the seed does not resurrect over it", async () => {
    const { store, dir } = await tempStore();
    await writeFile(join(dir, "travel-guard.json"), "{not json", "utf8");
    const out = await store.read();
    expect(out.cards).toEqual([]);
    expect(out.emergency).toEqual([]);
    expect(out.contacts).toEqual([]);
  });
});
