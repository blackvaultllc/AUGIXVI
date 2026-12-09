/**
 * DEFENSE REGISTER — SERVER LOADER (owner order 2026-12-09).
 *
 * One road to Montu's knowledge, used by the unified search
 * and the brain pipe's recall:
 *
 *   1. THE LIVE FILE, where one is mounted beside the app:
 *      AUGIE_DEFENSE_REGISTER_PATH, or the register's standing
 *      home under the operator's workspace. The morning paper
 *      appends there, and a live read is the freshest knowledge
 *      there is — no deploy stands between Montu's pen and her
 *      memory.
 *   2. THE GENERATED SNAPSHOT (defenseRegisterData.ts),
 *      refreshed from that same file by
 *      scripts/refresh-defense-register.mjs and carried by the
 *      deploy to both surfaces — the Parrot and the Worker,
 *      where the workspace file does not live.
 *
 * The parsed knowledge is cached per process; a live file is
 * re-read when its mtime moves, so an appended entry is hers
 * on the next ask, not the next restart. Every failure is the
 * snapshot, never an error and never invented knowledge.
 */
import { homedir } from "node:os";
import { join } from "node:path";
import {
  parseDefenseRegister,
  snapshotKnowledge,
  buildDefenseRecallBlock,
  type DefenseKnowledge,
} from "./defenseRegister";
import type { SearchRecord } from "./unifiedSearch";

export function defenseRegisterPath(env: NodeJS.ProcessEnv = process.env): string {
  return (
    env["AUGIE_DEFENSE_REGISTER_PATH"] ??
    join(homedir(), "workspace/your_files/security-system/major-incidents-register.md")
  );
}

let cached: { knowledge: DefenseKnowledge; mtimeMs: number | null } | null = null;

export async function loadDefenseKnowledge(
  env: NodeJS.ProcessEnv = process.env,
): Promise<DefenseKnowledge> {
  const path = defenseRegisterPath(env);
  try {
    const fs = await import("node:fs/promises");
    const stat = await fs.stat(path);
    if (cached && cached.mtimeMs === stat.mtimeMs) return cached.knowledge;
    const text = await fs.readFile(path, "utf8");
    const knowledge = parseDefenseRegister(text, `Montu's register (live file, ${path})`);
    if (knowledge.entries.length >= 10) {
      cached = { knowledge, mtimeMs: stat.mtimeMs };
      return knowledge;
    }
  } catch {
    // No live file on this copy — the snapshot carries it.
  }
  if (cached) return cached.knowledge;
  const knowledge = snapshotKnowledge();
  cached = { knowledge, mtimeMs: null };
  return knowledge;
}

/** The register as unified-search records (room: Core memory). */
export async function defenseSearchRecords(
  env: NodeJS.ProcessEnv = process.env,
): Promise<SearchRecord[]> {
  const knowledge = await loadDefenseKnowledge(env);
  const records: SearchRecord[] = knowledge.entries.map((entry) => ({
    room: "Core memory" as const,
    title: entry.name,
    text: entry.text,
    at: null,
    label: "Montu's register — defense knowledge",
  }));
  for (const framework of knowledge.frameworks) {
    records.push({
      room: "Core memory" as const,
      title: `${framework.name} — agentic offensive framework (CISA)`,
      text:
        `${framework.name}: one of the agentic offensive frameworks CISA named. ` +
        `${framework.pattern ?? ""} Recorded in: ${framework.seenIn.join("; ")}. ` +
        "CISA's point: these frameworks do not change the tactics or the vulnerabilities targeted; they increase speed and scale. " +
        "Prevention per CISA: limit internet-facing assets, prompt patching prioritized by risk, phishing-resistant MFA, least privilege, network segmentation, centralized tamper-protected logging.",
      at: null,
      label: "Montu's register — defense knowledge",
    });
  }
  return records;
}

/**
 * The defense recall block for one ask — empty when the
 * register holds nothing for the question. Operator-gated by
 * the caller (the brain pipe's recall road), like core recall:
 * his security posture is not visitor knowledge.
 */
export async function defenseRecallForAsk(
  message: string,
  env: NodeJS.ProcessEnv = process.env,
): Promise<string> {
  try {
    const knowledge = await loadDefenseKnowledge(env);
    return buildDefenseRecallBlock(knowledge, message);
  } catch {
    return "";
  }
}
