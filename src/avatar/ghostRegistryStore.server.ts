/**
 * GHOST REGISTRY STORE — node-only, server-side.
 *
 * The registrations' home on the core:
 * ~/.local/share/augie/ghost-registry.json (0600, in the
 * 0700 data folder's keeping). The registry is the owner's
 * desk: applications recorded, seats and rotations marked
 * by his hand alone. Ghost agents never reach this store —
 * they never reach this construct at all; the registry
 * EXPORT is what goes to the IEM website for their sign
 * ins there.
 *
 * Where there is no node filesystem (the Cloudflare
 * Worker) the store is unavailable and says so.
 */
import {
  sanitizeGhostRegistryFile,
  type GhostRegistryFile,
} from "./ghostRegistry";

type GhostFs = typeof import("node:fs/promises");

const STORE_FILE = "ghost-registry.json";

export interface GhostRegistryStore {
  read(): Promise<GhostRegistryFile>;
  write(file: GhostRegistryFile): Promise<void>;
  readonly dataDirectory: string;
}

export class FileGhostRegistryStore implements GhostRegistryStore {
  constructor(
    private readonly fs: GhostFs,
    private readonly directory: string,
  ) {}

  private get filePath(): string {
    return `${this.directory}/${STORE_FILE}`;
  }

  get dataDirectory(): string {
    return this.directory;
  }

  async read(): Promise<GhostRegistryFile> {
    try {
      const parsed: unknown = JSON.parse(await this.fs.readFile(this.filePath, "utf8"));
      return sanitizeGhostRegistryFile(parsed);
    } catch {
      return { registrations: [] };
    }
  }

  async write(file: GhostRegistryFile): Promise<void> {
    await this.fs.mkdir(this.directory, { recursive: true, mode: 0o700 });
    await this.fs.writeFile(this.filePath, JSON.stringify(sanitizeGhostRegistryFile(file), null, 2), {
      encoding: "utf8",
      mode: 0o600,
    });
  }
}

let storePromise: Promise<GhostRegistryStore | null> | null = null;

export function getGhostRegistryStore(): Promise<GhostRegistryStore | null> {
  storePromise ??= (async () => {
    try {
      const home = process.env["HOME"]?.trim();
      if (!home) return null;
      const fs = await import("node:fs/promises");
      return new FileGhostRegistryStore(fs, `${home}/.local/share/augie`);
    } catch {
      return null;
    }
  })();
  return storePromise;
}
