/**
 * GHOST INVITATIONS STORE — node-only, server-side.
 *
 * The drafts' home on the core:
 * ~/.local/share/augie/ghost-invitations.json (0600, in the
 * 0700 data folder's keeping). Drafts only — there is no
 * send in this store and none anywhere on the ghost road:
 * an invitation goes out only when the owner sends the
 * email himself / says the word, and the record's "sent"
 * state is one he marks, never one a machine takes.
 *
 * Where there is no node filesystem (the Cloudflare
 * Worker) the store is unavailable and says so.
 */
import {
  sanitizeGhostInvitationFile,
  type GhostInvitationFile,
} from "./ghostAgents";

type GhostFs = typeof import("node:fs/promises");

const STORE_FILE = "ghost-invitations.json";

export interface GhostInvitationStore {
  read(): Promise<GhostInvitationFile>;
  write(file: GhostInvitationFile): Promise<void>;
  readonly dataDirectory: string;
}

export class FileGhostInvitationStore implements GhostInvitationStore {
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

  async read(): Promise<GhostInvitationFile> {
    try {
      const parsed: unknown = JSON.parse(await this.fs.readFile(this.filePath, "utf8"));
      return sanitizeGhostInvitationFile(parsed);
    } catch {
      return { invitations: [] };
    }
  }

  async write(file: GhostInvitationFile): Promise<void> {
    await this.fs.mkdir(this.directory, { recursive: true, mode: 0o700 });
    await this.fs.writeFile(this.filePath, JSON.stringify(sanitizeGhostInvitationFile(file), null, 2), {
      encoding: "utf8",
      mode: 0o600,
    });
  }
}

let storePromise: Promise<GhostInvitationStore | null> | null = null;

export function getGhostInvitationStore(): Promise<GhostInvitationStore | null> {
  storePromise ??= (async () => {
    try {
      const home = process.env["HOME"]?.trim();
      if (!home) return null;
      const fs = await import("node:fs/promises");
      return new FileGhostInvitationStore(fs, `${home}/.local/share/augie`);
    } catch {
      return null;
    }
  })();
  return storePromise;
}
