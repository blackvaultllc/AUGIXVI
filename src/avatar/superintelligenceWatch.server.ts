/**
 * THE WATCH'S ENDPOINTS (owner order 2026-12-07):
 * operator-only, the proposals kept in the core data
 * directory beside the Deck's records. Off the core, the
 * list reads empty with the honest note — the watch's
 * record lives at home.
 */
import { createServerFn } from "@tanstack/react-start";
import { verifySupabaseOperatorSession } from "./operatorAuth.server";
import { captainDeckDataDir } from "./captainDeckStore.server";
import {
  decideProposal,
  emptyWatchFile,
  sanitizeWatchFile,
  type WatchFile,
  type WatchProposal,
} from "./superintelligenceWatch";

type TokenInput = { accessToken: string };

function isTokenInput(input: unknown): input is TokenInput {
  return (
    typeof input === "object" &&
    input !== null &&
    "accessToken" in input &&
    typeof (input as TokenInput).accessToken === "string" &&
    (input as TokenInput).accessToken.length > 0 &&
    (input as TokenInput).accessToken.length <= 16_384
  );
}

async function authorized(accessToken: string): Promise<boolean> {
  const verification = await verifySupabaseOperatorSession({ data: { accessToken } });
  return verification.authorized;
}

async function readWatch(): Promise<WatchFile | null> {
  const dir = captainDeckDataDir();
  if (!dir) return null;
  try {
    const fs = await import("node:fs/promises");
    return sanitizeWatchFile(JSON.parse(await fs.readFile(`${dir}/superintelligence-watch.json`, "utf8")));
  } catch {
    return emptyWatchFile();
  }
}

async function writeWatch(file: WatchFile): Promise<boolean> {
  const dir = captainDeckDataDir();
  if (!dir) return false;
  try {
    const fs = await import("node:fs/promises");
    await fs.writeFile(`${dir}/superintelligence-watch.json`, JSON.stringify(file, null, 2), "utf8");
    return true;
  } catch {
    return false;
  }
}

export interface WatchView {
  authorized: boolean;
  storageAvailable: boolean;
  proposals: WatchProposal[];
}

export const getWatchProposals = createServerFn({ method: "POST" })
  .validator((input: unknown): TokenInput => {
    if (!isTokenInput(input)) throw new Error("Invalid watch request.");
    return input;
  })
  .handler(async ({ data }): Promise<WatchView> => {
    if (!(await authorized(data.accessToken))) {
      return { authorized: false, storageAvailable: false, proposals: [] };
    }
    const file = await readWatch();
    if (!file) return { authorized: true, storageAvailable: false, proposals: [] };
    return { authorized: true, storageAvailable: true, proposals: file.proposals };
  });

type FileInput = TokenInput & {
  found: string;
  relevance: string;
  addition: string;
  seat: string;
  montuFlag: string | null;
};

export const fileWatchProposal = createServerFn({ method: "POST" })
  .validator((input: unknown): FileInput => {
    if (!isTokenInput(input)) throw new Error("Invalid proposal.");
    const d = input as FileInput;
    for (const field of ["found", "relevance", "addition", "seat"] as const) {
      if (typeof d[field] !== "string" || d[field].length === 0 || d[field].length > 2_000) {
        throw new Error("Invalid proposal.");
      }
    }
    return {
      accessToken: d.accessToken,
      found: d.found,
      relevance: d.relevance,
      addition: d.addition,
      seat: d.seat,
      montuFlag: typeof d.montuFlag === "string" ? d.montuFlag.slice(0, 2_000) : null,
    };
  })
  .handler(async ({ data }): Promise<WatchView> => {
    if (!(await authorized(data.accessToken))) {
      return { authorized: false, storageAvailable: false, proposals: [] };
    }
    const file = await readWatch();
    if (!file) return { authorized: true, storageAvailable: false, proposals: [] };
    const proposal: WatchProposal = {
      id: `watch-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
      at: new Date().toISOString(),
      found: data.found,
      relevance: data.relevance,
      addition: data.addition,
      seat: data.seat,
      montuFlag: data.montuFlag,
      status: "proposed",
      decisionReason: null,
      decidedAt: null,
    };
    const next = { proposals: [...file.proposals, proposal] };
    await writeWatch(next);
    return { authorized: true, storageAvailable: true, proposals: next.proposals };
  });

type DecideInput = TokenInput & { id: string; decision: "approved" | "denied"; reason: string };

export const decideWatchProposal = createServerFn({ method: "POST" })
  .validator((input: unknown): DecideInput => {
    if (!isTokenInput(input)) throw new Error("Invalid decision.");
    const d = input as DecideInput;
    if (typeof d.id !== "string" || (d.decision !== "approved" && d.decision !== "denied")) {
      throw new Error("Invalid decision.");
    }
    return {
      accessToken: d.accessToken,
      id: d.id,
      decision: d.decision,
      reason: typeof d.reason === "string" ? d.reason.slice(0, 1_000) : "",
    };
  })
  .handler(async ({ data }): Promise<WatchView> => {
    if (!(await authorized(data.accessToken))) {
      return { authorized: false, storageAvailable: false, proposals: [] };
    }
    const file = await readWatch();
    if (!file) return { authorized: true, storageAvailable: false, proposals: [] };
    const next = decideProposal(file, data.id, data.decision, data.reason, new Date().toISOString());
    await writeWatch(next);
    return { authorized: true, storageAvailable: true, proposals: next.proposals };
  });
