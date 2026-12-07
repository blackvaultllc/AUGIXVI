/**
 * STOPLIGHT STORE — node-only, server-side.
 *
 * The durable half of the snapshot stoplight
 * (snapshotStoplight.ts): one JSON file on the core
 * (~/.local/share/augie/snapshot-stoplight.json),
 * owner-only (0600), holding each non-operator account's
 * reference snapshot ids and the grading log — account,
 * time, grade, reason, and the picture pairing. The
 * pictures themselves stay where the gate put them (the
 * gate photos directory); this store holds only ids,
 * grades, and words. No templates, no embeddings, nothing
 * biometric — by the owner's order.
 *
 * Where there is no node filesystem (the Cloudflare
 * Worker) the store is unavailable and says so — the
 * grading lives on the core machine, like the gate log
 * itself.
 */
import {
  sanitizeStoplightFile,
  type StoplightFile,
} from "./snapshotStoplight";

type StoplightFs = typeof import("node:fs/promises");

const STORE_FILE = "snapshot-stoplight.json";

export class FileStoplightStore {
  private tail: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly fs: StoplightFs,
    private readonly directory: string,
  ) {}

  private get filePath(): string {
    return `${this.directory}/${STORE_FILE}`;
  }

  async read(): Promise<StoplightFile> {
    try {
      const parsed: unknown = JSON.parse(await this.fs.readFile(this.filePath, "utf8"));
      return sanitizeStoplightFile(parsed);
    } catch {
      return sanitizeStoplightFile(null);
    }
  }

  private async writeAll(file: StoplightFile): Promise<void> {
    await this.fs.mkdir(this.directory, { recursive: true, mode: 0o700 });
    await this.fs.writeFile(this.filePath, JSON.stringify(file, null, 2), {
      encoding: "utf8",
      mode: 0o600,
    });
  }

  /** Replace the whole record in one serialized step — the
   *  runtime computes the next file from the current one
   *  through the pure law, so a grading can never lose
   *  another account's references to a race. */
  update(
    mutator: (file: StoplightFile) => StoplightFile,
  ): Promise<StoplightFile> {
    const job = async () => {
      const current = await this.read();
      const next = sanitizeStoplightFile(mutator(current));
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

let storePromise: Promise<FileStoplightStore | null> | null = null;

export function getStoplightStore(): Promise<FileStoplightStore | null> {
  storePromise ??= (async () => {
    const home = process.env["HOME"]?.trim();
    if (!home) return null;
    try {
      const fs = await import("node:fs/promises");
      return new FileStoplightStore(fs, `${home}/.local/share/augie`);
    } catch {
      return null;
    }
  })();
  return storePromise;
}
