/**
 * OWNER CHALLENGE STORE — node-only, server-side.
 *
 * The durable half of the owner breach challenge
 * (ownerChallenge.ts): one JSON file on the core
 * (~/.local/share/augie/owner-challenge.json), owner-only
 * (0600), holding the weighing record (each owner sign-in
 * snapshot's grade, in the stoplight's words) and the
 * challenges those red grades raised, with their standing.
 * The pictures themselves stay where the gate put them; this
 * store holds ids, grades, and standing — and NO answers:
 * what a challenge was answered with is judged in the moment
 * (ownerChallengeKnowledge.server.ts) and never written down.
 *
 * Where there is no node filesystem (the Cloudflare Worker)
 * the store is unavailable and says so — the weighing lives
 * on the core machine, like the gate log itself.
 */
import {
  sanitizeOwnerChallengeFile,
  type OwnerChallengeFile,
} from "./ownerChallenge";

type ChallengeFs = typeof import("node:fs/promises");

const STORE_FILE = "owner-challenge.json";

export class FileOwnerChallengeStore {
  private tail: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly fs: ChallengeFs,
    private readonly directory: string,
  ) {}

  private get filePath(): string {
    return `${this.directory}/${STORE_FILE}`;
  }

  async read(): Promise<OwnerChallengeFile> {
    try {
      const parsed: unknown = JSON.parse(await this.fs.readFile(this.filePath, "utf8"));
      return sanitizeOwnerChallengeFile(parsed);
    } catch {
      return sanitizeOwnerChallengeFile(null);
    }
  }

  private async writeAll(file: OwnerChallengeFile): Promise<void> {
    await this.fs.mkdir(this.directory, { recursive: true, mode: 0o700 });
    await this.fs.writeFile(this.filePath, JSON.stringify(file, null, 2), {
      encoding: "utf8",
      mode: 0o600,
    });
  }

  /** Replace the whole record in one serialized step, the
   *  stoplight store's discipline: a weighing can never lose
   *  a challenge's standing to a race. */
  update(
    mutator: (file: OwnerChallengeFile) => OwnerChallengeFile,
  ): Promise<OwnerChallengeFile> {
    const job = async () => {
      const current = await this.read();
      const next = sanitizeOwnerChallengeFile(mutator(current));
      await this.writeAll(next);
      return next;
    };
    const result = this.tail.then(job, job);
    this.tail = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }
}

let storePromise: Promise<FileOwnerChallengeStore | null> | null = null;

export function getOwnerChallengeStore(): Promise<FileOwnerChallengeStore | null> {
  storePromise ??= (async () => {
    const home = process.env["HOME"]?.trim();
    if (!home) return null;
    try {
      const fs = await import("node:fs/promises");
      return new FileOwnerChallengeStore(fs, `${home}/.local/share/augie`);
    } catch {
      return null;
    }
  })();
  return storePromise;
}
