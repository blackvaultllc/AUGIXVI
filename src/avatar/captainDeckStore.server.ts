/**
 * CAPTAIN'S DECK STORE — node-only, server-side.
 *
 * The Juggernaut record, kept with the operator's other
 * protected local state (~/.local/share/augie/juggernaut.json):
 * its state, its activation times, and the defense pictures
 * and IC3 packages each activation assembled. Mutations are
 * read-modify-write serialized on a promise chain, the vault's
 * pattern. A malformed file reads as the empty record rather
 * than crashing.
 *
 * Like the case room and core memory, this is a LOCAL core
 * feature: where there is no node filesystem (the Cloudflare
 * Worker), the store is unavailable and the deck says so on
 * its face — Juggernaut's record lives on the home core.
 */
import {
  emptyJuggernautFile,
  parseJuggernautFile,
  serializeJuggernautFile,
  type JuggernautFile,
} from "./captainDeck";

type DeckFs = typeof import("node:fs/promises");

export interface CaptainDeckStore {
  readJuggernaut(): Promise<JuggernautFile>;
  saveJuggernaut(file: JuggernautFile): Promise<JuggernautFile>;
}

class FileCaptainDeckStore implements CaptainDeckStore {
  private tail: Promise<void> = Promise.resolve();

  constructor(
    private readonly fs: DeckFs,
    private readonly indexPath: string,
  ) {}

  private async readFile(): Promise<JuggernautFile> {
    try {
      return parseJuggernautFile(await this.fs.readFile(this.indexPath, "utf8"));
    } catch {
      return emptyJuggernautFile();
    }
  }

  readJuggernaut(): Promise<JuggernautFile> {
    return this.readFile();
  }

  saveJuggernaut(file: JuggernautFile): Promise<JuggernautFile> {
    const run = this.tail.then(async () => {
      await this.fs.mkdir(this.indexPath.replace(/\/[^/]+$/, ""), { recursive: true });
      await this.fs.writeFile(this.indexPath, serializeJuggernautFile(file), "utf8");
      return file;
    });
    this.tail = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }
}

let storePromise: Promise<CaptainDeckStore | null> | null = null;

async function createCaptainDeckStore(dir: string): Promise<CaptainDeckStore | null> {
  try {
    const fs = await import("node:fs/promises");
    return new FileCaptainDeckStore(fs, `${dir}/juggernaut.json`);
  } catch {
    return null;
  }
}

export function getCaptainDeckStore(): Promise<CaptainDeckStore | null> {
  storePromise ??= (() => {
    const home = process.env["HOME"]?.trim();
    if (!home) return Promise.resolve(null);
    return createCaptainDeckStore(`${home}/.local/share/augie`);
  })();
  return storePromise;
}

/** The deck's read-side sources live beside the store. */
export function captainDeckDataDir(): string | null {
  const home = process.env["HOME"]?.trim();
  return home ? `${home}/.local/share/augie` : null;
}
