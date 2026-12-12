/**
 * THE PHONE DECK LOCK — THE WORD, SERVER-SIDE ONLY
 * (owner orders, voice call 2026-12-11 ~11:07–11:10 CST).
 *
 * On the phone form the command deck stands locked: the
 * King Zero presence, his plate, and the talk bar stand,
 * and every option stays hidden until he types his command
 * word in the talk area. A stranger holding his phone sees
 * a presence, not a command deck.
 *
 * THE WORD'S SECRECY, by his standing pattern (the ghost
 * intake key, the breach-challenge keys): the word lives
 * ONLY in the server-side secret store — the env name
 * DECK_UNLOCK_WORD, set by the owner on the core (the
 * Worker's secrets / the Parrot's .env.server). It never
 * appears in client code, the bundle, any repo file, or
 * any log. The comparison happens here, server-side, in
 * constant time. Where no word is set on a core, the door
 * is CLOSED — every attempt is refused, exactly as the
 * intake door refuses unkeyed calls.
 *
 * WHERE THE WORD IS READ FROM (fix, owner field report
 * 2026-12-12 ~01:37 CST — he typed his word at the locked
 * deck on augi.space and the deck "didn't know what I was
 * talking about"): the first build of this door read
 * process.env ONLY. On the home core (the Parrot's node
 * server) that is the whole road — but on the Cloudflare
 * Worker a secret binding does NOT reach a server handler
 * through process.env in this stack; the codebase's other
 * server modules (connections.server, the brain pipe) read
 * bindings through the request's Cloudflare env for
 * exactly this reason. So on the Worker the word always
 * read as UNSET — the door stood closed no matter what
 * was typed, and the deck answered as if it had never
 * heard the word. The read now follows the house pattern:
 * the request's Cloudflare env binding first, then
 * process.env for the home core. The binding's name is
 * the same on both surfaces: DECK_UNLOCK_WORD.
 *
 * THE BALANCE ON THE LOCK (his word, same call): this lock
 * gates the phone deck's PANELS only. It never touches his
 * sign-in (his email + password open his door always — the
 * owner override stands apart), never the gate, never the
 * seat, never the bar, never his speech with the construct.
 * The PC form carries no lock at all. He can never be
 * locked out of his own construct by this mechanism — the
 * panels wait; the house stands open to him.
 *
 * PROBING IS A SECURITY EVENT: every attempt at the locked
 * deck is written to the deck-unlock log on the core
 * (~/.local/share/augie/deck-unlock-log.json, owner-only) —
 * the time and the outcome, NEVER the attempted text (a
 * mistyped word must not land in a log either). The
 * construct's standing watch reads the same ground as the
 * Gate Log; the seat's own test pattern — slick,
 * conversational, never an interrogation — is how the
 * house answers hands it does not know.
 */
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

const UNLOCK_WORD_ENV = "DECK_UNLOCK_WORD";
const LOG_FILE = "deck-unlock-log.json";
const MAX_LOG_ENTRIES = 200;

type RequestWithCloudflareEnv = Request & {
  runtime?: { cloudflare?: { env?: Record<string, unknown> } };
};

/** The word, picked from the two server-side stores: the
 *  request's Cloudflare env (the Worker secret binding)
 *  first, then the process environment (the home core's
 *  .env.server). A blank or non-string value is no word —
 *  the door reads as unconfigured, never as an empty key. */
export function deckUnlockWordFromSources(
  runtimeEnv: Record<string, unknown> | undefined,
  processEnv: Record<string, string | undefined>,
): string | undefined {
  const value = runtimeEnv?.[UNLOCK_WORD_ENV] ?? processEnv[UNLOCK_WORD_ENV];
  return typeof value === "string" && value.trim() ? value : undefined;
}

/** The word as this surface holds it — the same read the
 *  connections area and the brain pipe make. Outside a
 *  request (the home core's plain calls), the process
 *  environment alone answers. */
function readDeckUnlockWord(): string | undefined {
  try {
    const request = getRequest() as RequestWithCloudflareEnv;
    return deckUnlockWordFromSources(request.runtime?.cloudflare?.env, process.env);
  } catch {
    return deckUnlockWordFromSources(undefined, process.env);
  }
}

/** Case and spacing forgiven, as he ordered: the match is
 *  on the normalized line. */
export function normalizeDeckWord(value: string): string {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

/** The comparison itself — constant time where lengths
 *  allow, and closed where no word stands on the core. */
export function deckUnlockWordMatches(candidate: string, expected: string | undefined): boolean {
  if (!expected) return false;
  const wanted = Buffer.from(normalizeDeckWord(expected), "utf8");
  const offered = Buffer.from(normalizeDeckWord(candidate), "utf8");
  if (wanted.length === 0 || wanted.length !== offered.length) return false;
  return timingSafeEqual(wanted, offered);
}

type UnlockLogEntry = { at: string; opened: boolean };
type UnlockLogFile = { attempts: UnlockLogEntry[] };

async function recordAttempt(opened: boolean): Promise<void> {
  try {
    const dir = join(homedir(), ".local", "share", "augie");
    await mkdir(dir, { recursive: true, mode: 0o700 });
    const path = join(dir, LOG_FILE);
    let file: UnlockLogFile = { attempts: [] };
    try {
      const raw = await readFile(path, "utf8");
      const parsed = JSON.parse(raw) as Partial<UnlockLogFile>;
      if (Array.isArray(parsed.attempts)) file = { attempts: parsed.attempts };
    } catch {
      /* no log yet — the first attempt opens it */
    }
    file.attempts.push({ at: new Date().toISOString(), opened });
    if (file.attempts.length > MAX_LOG_ENTRIES) {
      file.attempts = file.attempts.slice(-MAX_LOG_ENTRIES);
    }
    await writeFile(path, JSON.stringify(file, null, 2), { mode: 0o600 });
  } catch {
    /* the log is a record, never a gate: a failed write
       never changes the answer */
  }
}

export type DeckUnlockResult = {
  /** The word opened the deck. */
  opened: boolean;
  /** A word stands on this core at all — where none is set,
   *  the deck tells him plainly instead of pretending. */
  configured: boolean;
};

export const attemptDeckUnlock = createServerFn({ method: "POST" })
  .validator((input: unknown): { word: string } => {
    if (typeof input !== "object" || input === null) {
      throw new Error("Invalid deck unlock request.");
    }
    const word = (input as { word?: unknown }).word;
    if (typeof word !== "string" || word.length > 200) {
      throw new Error("Invalid deck unlock request.");
    }
    return { word };
  })
  .handler(async ({ data }): Promise<DeckUnlockResult> => {
    const expected = readDeckUnlockWord();
    const configured = typeof expected === "string" && expected.trim().length > 0;
    const opened = configured && deckUnlockWordMatches(data.word, expected);
    await recordAttempt(opened);
    return { opened, configured };
  });
