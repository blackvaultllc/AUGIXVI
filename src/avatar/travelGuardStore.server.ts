/**
 * TRAVEL GUARD STORE — node-only, server-side.
 *
 * The travel-guard record (the place he sets for his daughter,
 * the area's emergency numbers, the family and friends in the
 * area, the sourced area-intelligence cards) lives on the core
 * machine only:
 * ~/.local/share/augie/travel-guard/travel-guard.json — the
 * folder is 0700, the file 0600. It never stands in client code
 * and never on a public surface; the deck reaches it only
 * through the operator-gated travel-guard functions, and from
 * the public Worker only through the double-locked core bridge.
 *
 * The first read on a core that has no copy seeds the record
 * from the in-repo seed (travelGuard.ts — Morocco, the named
 * first case, every figure sourced) and keeps the seeded copy.
 * A copy that already stands is NEVER overwritten by the seed:
 * his record is his, and his edits outrank it. A copy that
 * exists but does not parse reads as an empty record — the
 * seed does not resurrect entries over a file that is there.
 *
 * Where there is no node filesystem (the Cloudflare Worker)
 * the store is unavailable and says so — the record is a
 * capability of the core machine, like the vault.
 */
import {
  emptyTravelGuardFile,
  sanitizeTravelGuardFile,
  seededTravelGuard,
  type TravelGuardFile,
} from "./travelGuard";

type TravelFs = typeof import("node:fs/promises");

const STORE_FILE = "travel-guard.json";

export interface TravelGuardStore {
  read(): Promise<TravelGuardFile>;
  /** Serialized read-modify-write; the mutator returns the next file. */
  update(mutator: (file: TravelGuardFile) => TravelGuardFile): Promise<TravelGuardFile>;
  readonly directory: string;
}

export class FileTravelGuardStore implements TravelGuardStore {
  private tail: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly fs: TravelFs,
    private readonly storeDirectory: string,
  ) {}

  get directory(): string {
    return this.storeDirectory;
  }

  private get filePath(): string {
    return `${this.storeDirectory}/${STORE_FILE}`;
  }

  private async persist(file: TravelGuardFile): Promise<void> {
    await this.fs.mkdir(this.storeDirectory, { recursive: true, mode: 0o700 });
    await this.fs.writeFile(this.filePath, JSON.stringify(file, null, 2), {
      encoding: "utf8",
      mode: 0o600,
    });
  }

  async read(): Promise<TravelGuardFile> {
    let raw: string;
    try {
      raw = await this.fs.readFile(this.filePath, "utf8");
    } catch {
      // No copy on this core yet — seed the record and keep the
      // seeded copy. A write failure leaves the in-memory seed
      // standing for this read.
      const seed = seededTravelGuard(Date.now());
      try {
        await this.persist(seed);
      } catch {
        // the seed still answers this read
      }
      return seed;
    }
    try {
      return sanitizeTravelGuardFile(JSON.parse(raw));
    } catch {
      // A copy stands but does not parse — read it as an empty
      // record rather than resurrecting the seed over it.
      return emptyTravelGuardFile();
    }
  }

  update(mutator: (file: TravelGuardFile) => TravelGuardFile): Promise<TravelGuardFile> {
    const job = async () => {
      const current = await this.read();
      const next = sanitizeTravelGuardFile(mutator(current));
      await this.persist(next);
      return next;
    };
    const run = this.tail.then(job, job);
    this.tail = run.catch(() => undefined);
    return run;
  }
}

let storePromise: Promise<TravelGuardStore | null> | null = null;

/** The one travel-guard store for this process. Null where unavailable (the Worker). */
export function getTravelGuardStore(): Promise<TravelGuardStore | null> {
  if (!storePromise) {
    storePromise = (async () => {
      try {
        const fs = await import("node:fs/promises");
        const { homedir } = await import("node:os");
        const { join } = await import("node:path");
        const dir =
          process.env["AUGIE_TRAVEL_GUARD_DIR"] ??
          join(homedir(), ".local", "share", "augie", "travel-guard");
        return new FileTravelGuardStore(fs, dir);
      } catch {
        return null;
      }
    })();
  }
  return storePromise;
}
