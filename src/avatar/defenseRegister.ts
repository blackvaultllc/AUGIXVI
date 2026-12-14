/**
 * DEFENSE REGISTER — MONTU'S KNOWLEDGE, IN HER HANDS
 * (owner order 2026-12-09: "make her faster than all the recent
 * attacks that we know publicly so far, and make sure she knows
 * how to deal with anything that comes our way").
 *
 * The register is Montu's morning newspaper file
 * (~/workspace/your_files/security-system/major-incidents-register.md):
 * every major incident on record, the prevention that answers it,
 * and how it maps to the Captain's own defenses. This module is
 * the pure half that turns that file into knowledge she can
 * answer and act from:
 *
 *   · per-framework recognition — the agentic offensive
 *     frameworks CISA named (ARTEX, Cairn, PentAGI, HexStrike,
 *     Cyber Strike AI), extracted from the register's own CISA
 *     entry, each with the pattern the register records for it;
 *   · per-incident-class counters — SSRF/metadata, rate limits
 *     and campaign detection, patch-then-rotate, default
 *     credentials, camera exposure, vendor isolation,
 *     phishing-resistant MFA, segmentation, logging, patch
 *     discipline — each counter stated once, in plain words,
 *     with the register entries that teach it attached;
 *   · the speed benchmarks — the documented timelines she is
 *     measured against, extracted from the register's own
 *     figures (the Cairn sweep at Perplexity, the FBI's ARTEX
 *     window, the patch-to-exploit windows, the DoorDash probe).
 *
 * REFRESH — the knowledge is never a frozen hand copy. The
 * server loader (defenseRegister.server.ts) parses the LIVE
 * register file wherever one is mounted beside the app
 * (AUGIE_DEFENSE_REGISTER_PATH); everywhere else it parses the
 * generated snapshot (defenseRegisterData.ts), which
 * scripts/refresh-defense-register.mjs regenerates from the
 * register after Montu's paper appends to it. Same parser,
 * same knowledge, both roads. A figure the register does not
 * state does not exist here — extraction returns null, never
 * a guess.
 *
 * Plain TS, no I/O — the parser, the answers, and the recall
 * block are unit-testable like the rest of the avatar rules.
 */
import { DEFENSE_REGISTER_SNAPSHOT } from "./defenseRegisterData";

/**
 * THE IC3 DOCTRINE (owner order 2026-12-14 13:30 CST —
 * presentation and register only): anything that touches
 * the walls is collected into this register in the form a
 * report to the FBI's Internet Crime Complaint Center
 * (IC3) takes — what happened, when it happened, the
 * vector it came by, and the evidence that stands. The
 * register is kept IC3-ready at all times so a report can
 * go out whole, without reassembly. NO submission is made
 * by the construct on its own: a report to IC3 goes out
 * only on the owner's word "engage", per his standing law
 * of sends.
 */
export const IC3_DOCTRINE = {
  office: "FBI Internet Crime Complaint Center (IC3)",
  fields: ["what", "when", "vector", "evidence"] as const,
  sendRule: "A report goes out only on the owner's word — engage.",
} as const;

/* ---------------- entries ---------------- */

export interface DefenseEntry {
  /** Stable id from the entry name. */
  id: string;
  /** The register's own entry name, as filed. */
  name: string;
  /** The entry's full text, whitespace-folded. */
  text: string;
  /** The prevention segment, when the entry states one. */
  prevention: string | null;
  /** The "His map" segment — how it maps to his defenses. */
  hisMap: string | null;
  /** The status segment, when the entry carries one. */
  status: string | null;
}

/**
 * The split rule — mirrored in scripts/refresh-defense-register.mjs
 * and pinned by tests: an entry starts at a "- NAME — …" line;
 * its text continues through wrapped lines; a blank line
 * followed by a flush non-entry line ends the entry.
 */
export function splitRegisterEntries(
  text: string,
): { name: string; text: string }[] {
  const entries: { name: string; text: string }[] = [];
  let current: { name: string; text: string } | null = null;
  let blankPending = false;
  for (const rawLine of text.split("\n")) {
    const line = rawLine.replace(/\s+$/, "");
    const entryStart = line.match(/^- (.+?) — (.*)$/);
    if (entryStart) {
      if (current) entries.push(current);
      current = { name: entryStart[1]!.trim(), text: entryStart[2]!.trim() };
      blankPending = false;
      continue;
    }
    if (!current) continue;
    if (line.trim() === "") {
      blankPending = true;
      continue;
    }
    const indented = /^ {2,}\S/.test(line);
    if (blankPending && !indented) {
      entries.push(current);
      current = null;
      blankPending = false;
      continue;
    }
    blankPending = false;
    current.text += `\n${line.trim()}`;
  }
  if (current) entries.push(current);
  return entries
    .map((entry) => ({
      name: entry.name,
      text: entry.text.replace(/\s+/g, " ").trim(),
    }))
    .filter((entry) => entry.name.length > 0 && entry.text.length > 0);
}

function segment(text: string, from: RegExp, to: RegExp[]): string | null {
  const start = text.search(from);
  if (start < 0) return null;
  const rest = text.slice(start).replace(from, "");
  let end = rest.length;
  for (const marker of to) {
    const at = rest.search(marker);
    if (at >= 0 && at < end) end = at;
  }
  const out = rest.slice(0, end).trim().replace(/\s+/g, " ");
  return out.length > 0 ? out : null;
}

const PREVENTION_FROM = /^.*?Prevention(?: per CISA)?:\s*/;
const HIS_MAP_FROM = /^.*?His map:\s*/;
const STATUS_FROM = /^.*?Status:\s*/;
const SEGMENT_ENDS = [/ Prevention(?: per CISA)?: /, / His map: /, / Status: /];

export function parseDefenseEntry(name: string, text: string): DefenseEntry {
  return {
    id: name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60),
    name,
    text,
    prevention: segment(text, PREVENTION_FROM, SEGMENT_ENDS),
    hisMap: segment(text, HIS_MAP_FROM, SEGMENT_ENDS),
    status: segment(text, STATUS_FROM, SEGMENT_ENDS),
  };
}

/* ---------------- benchmarks ---------------- */

export interface DefenseBenchmarks {
  /** Cairn at Perplexity, per the register's entry. */
  cairn: {
    requests: number;
    minutes: number;
    requestsPerSecond: number;
    routes: number;
    accounts: number;
    proxies: number;
  } | null;
  /** ARTEX: targeting to privileged access, per the FBI via the register. */
  artexWindowHours: number | null;
  /** DoorDash: days of automated probing before detection. */
  doordashProbeDays: number | null;
  /** Entries recording exploitation within a day of disclosure/fix. */
  fastExploitEntries: string[];
}

function numberFrom(text: string, pattern: RegExp): number | null {
  const match = text.match(pattern);
  if (!match?.[1]) return null;
  const value = Number(match[1].replace(/,/g, ""));
  return Number.isFinite(value) ? value : null;
}

export function extractBenchmarks(entries: readonly DefenseEntry[]): DefenseBenchmarks {
  const perplexity = entries.find((entry) => /perplexity/i.test(entry.name));
  const cairn = perplexity
    ? (() => {
        const requests = numberFrom(perplexity.text, /([\d,]+) requests in [\d,]+ minutes/);
        const minutes = numberFrom(perplexity.text, /[\d,]+ requests in ([\d,]+) minutes/);
        const requestsPerSecond = numberFrom(perplexity.text, />([\d,]+) req\/sec/);
        const routes = numberFrom(perplexity.text, /~?([\d,]+) guessed API routes/);
        const accounts = numberFrom(perplexity.text, /([\d,]+)\+ disposable accounts/);
        const proxies = numberFrom(perplexity.text, /~?([\d,]+) proxies/);
        if (
          requests === null ||
          minutes === null ||
          requestsPerSecond === null ||
          routes === null ||
          accounts === null ||
          proxies === null
        ) {
          return null;
        }
        return { requests, minutes, requestsPerSecond, routes, accounts, proxies };
      })()
    : null;

  const artexEntry = entries.find(
    (entry) => /artex/i.test(entry.text) && /under three hours/i.test(entry.text),
  );
  const artexWindowHours = artexEntry ? 3 : null;

  const doordash = entries.find((entry) => /doordash/i.test(entry.name));
  const doordashProbeDays = doordash
    ? numberFrom(doordash.text, /([\d,]+)-day probe/)
    : null;

  const fastExploitEntries = entries
    .filter((entry) =>
      /exploitation began one day after disclosure|exploited within hours|exploitation attempts observed/i.test(
        entry.text,
      ),
    )
    .map((entry) => entry.name);

  return { cairn, artexWindowHours, doordashProbeDays, fastExploitEntries };
}

/* ---------------- frameworks ---------------- */

export interface FrameworkProfile {
  name: string;
  /** Register entries that record this framework at work. */
  seenIn: string[];
  /** The pattern the register records for it, in plain words. */
  pattern: string | null;
}

/**
 * The frameworks CISA named, extracted from the register's own
 * CISA AOF entry ("Five frameworks named: …"). When the entry
 * does not state them, there are none here — never a list from
 * memory.
 */
export function extractFrameworks(
  entries: readonly DefenseEntry[],
  benchmarks?: DefenseBenchmarks,
): FrameworkProfile[] {
  const cisa = entries.find((entry) => /Five frameworks named:/i.test(entry.text));
  if (!cisa) return [];
  const match = cisa.text.match(/Five frameworks named:\s*([^.]+)\./i);
  if (!match?.[1]) return [];
  const names = match[1]
    .split(/,\s*/)
    .map((name) => name.trim().replace(/^and\s+/i, ""))
    .filter((name) => name.length > 0);
  return names.map((name) => {
    const seenIn = entries
      .filter((entry) => new RegExp(`\\b${escapeRegExp(name)}\\b`, "i").test(entry.text))
      .map((entry) => entry.name);
    let pattern: string | null = null;
    if (/cairn/i.test(name)) {
      const cairn = benchmarks?.cairn;
      pattern = cairn
        ? `At Perplexity, the Cairn agent ran ${cairn.requests.toLocaleString("en-US")} requests in ${cairn.minutes} minutes — over ${cairn.requestsPerSecond} requests a second — across ~${cairn.routes.toLocaleString("en-US")} guessed API routes, hunting credentials: SSRF against the cloud metadata endpoint, object-storage sweeps for .env and credential files, rotating ${cairn.accounts}+ disposable accounts and ~${cairn.proxies} proxies (the Perplexity entry).`
        : "An autonomous agent running a credential hunt at machine speed: tens of thousands of guessed API routes, SSRF against the cloud metadata endpoint, object-storage sweeps for .env and credential files, rotating disposable accounts and proxies (the Perplexity entry).";
    } else if (/artex/i.test(name)) {
      pattern =
        "A red-teaming framework repurposed for live intrusions; per the FBI it can progress from targeting to privileged access in under three hours, and officials attribute intrusions at federal agencies to it (the ARTEX entries).";
    }
    return { name, seenIn, pattern };
  });
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/* ---------------- counter classes ---------------- */

export interface CounterClass {
  id: string;
  title: string;
  /** The counter, stated once, in plain words. */
  counter: string;
  /** Words that attach register entries to this class. */
  attachTerms: readonly string[];
  /** Words in a question that ask for this class. */
  askTerms: readonly string[];
}

/**
 * The counters, one per incident class the register teaches.
 * The words are the register's prevention language condensed —
 * each class carries the entries that teach it, attached by
 * their own text, so a new entry Montu files joins the class
 * it belongs to without this list being re-taught.
 */
export const DEFENSE_COUNTER_CLASSES: readonly CounterClass[] = [
  {
    id: "ssrf-metadata",
    title: "SSRF and the cloud metadata endpoint",
    counter:
      "Anything that fetches a link or URL gets SSRF egress controls; the cloud metadata endpoint (169.254.169.254) is hardened so no fetched URL can ever reach it, in plain or encoded form; object storage is deny-by-default.",
    attachTerms: ["ssrf", "metadata endpoint", "169.254"],
    askTerms: ["ssrf", "metadata", "169.254", "server side request", "fetch a link", "fetch url"],
  },
  {
    id: "rate-limit-campaign",
    title: "Rate limits and campaign detection",
    counter:
      "Per-account rate limits PLUS cross-account campaign detection. One agent rotating disposable accounts and proxies walks through per-account limits alone — detect the campaign (one signature, many accounts and addresses), not the account.",
    attachTerms: ["rate limit", "campaign detection", "disposable accounts", "proxies"],
    askTerms: ["rate limit", "rotating", "many accounts", "campaign", "proxies", "brute force", "sweep"],
  },
  {
    id: "patch-then-rotate",
    title: "Patch, then rotate",
    counter:
      "Patching closes the hole; it does not revoke what was already stolen or remove what was planted. After patching any exposed system: rotate every secret it held, and audit authorized_keys for planted SSH keys.",
    attachTerms: ["rotate", "authorized_keys", "planted ssh"],
    askTerms: ["patched", "patch", "rotate", "already stolen", "ssh key", "are we done", "is that enough"],
  },
  {
    id: "default-credentials",
    title: "Default credentials",
    counter:
      "Default credentials are killed on every install before it faces anything, and the ones already standing are inventoried. It is the oldest weakness in the register and still one of the most used.",
    attachTerms: ["default credential", "default administrator", "default password"],
    askTerms: ["default credential", "default password", "factory password", "admin admin"],
  },
  {
    id: "camera-exposure",
    title: "Camera and device interfaces",
    counter:
      "Camera management and web interfaces never sit on the public internet — VPN or trusted addresses only — and the camera software stays patched. In the GeoVision entry an exposed camera interface became SYSTEM on the Windows host behind it.",
    attachTerms: ["camera", "geovision"],
    askTerms: ["camera", "geovision", "doorbell", "nvr", "dvr"],
  },
  {
    id: "vendor-isolation",
    title: "Vendor and contractor isolation",
    counter:
      "Vendor and contractor systems are isolated, their access controlled, short-lived where possible, and revocable at once. A vendor's credentials must never be a road into the house — Target came in through an HVAC vendor; Monex through a contractor-run system.",
    attachTerms: ["vendor", "contractor"],
    askTerms: ["vendor", "contractor", "third party", "supplier"],
  },
  {
    id: "phishing-resistant-mfa",
    title: "Phishing-resistant MFA",
    counter:
      "Phishing-resistant MFA on the accounts that matter — developer, admin, and email first. Stolen passwords and phishable codes are the register's most repeated first step (Colonial's legacy VPN account had no MFA at all).",
    attachTerms: ["phishing-resistant mfa", "mfa everywhere", "without mfa", "no mfa"],
    askTerms: ["mfa", "phishing", "two factor", "2fa", "authenticator"],
  },
  {
    id: "segmentation",
    title: "Segmentation",
    counter:
      "Segment the house: payment from general traffic, client records from operations, the control plane from everything. A breach in one room must not be a breach of the whole house, and the public face holds the least power.",
    attachTerms: ["segment", "isolat"],
    askTerms: ["segment", "isolat", "flat network", "one room"],
  },
  {
    id: "logging-detection",
    title: "Logging and detection",
    counter:
      "Centralized, tamper-protected logging, and detection tuned for sustained low-grade automated probing — not only for the exploit itself. DoorDash was probed for 34 days before anyone saw it; the probing is the signal.",
    attachTerms: ["tamper-protected logging", "probing", "logging"],
    askTerms: ["logging", "detection", "would we see", "would we know", "monitor"],
  },
  {
    id: "patch-discipline",
    title: "Patch discipline",
    counter:
      "Patch on the vendor advisory, not on the CVE number, prioritized by risk — and verify the fix actually closes the path. The patch-to-exploit window is now hours to a day; Equifax's known patch sat unapplied, and a fix that does not close the path is recycled exposure.",
    attachTerms: ["patch discipline", "patching prioritized", "verify the fix"],
    askTerms: ["patch first", "what do we patch", "patch priority", "unpatched"],
  },
  {
    id: "internet-facing-minimum",
    title: "The internet-facing minimum",
    counter:
      "Limit what faces the internet at all, keep the inventory of it current, and watch public signup and recovery flows first — known tooling is pointed there first, because that is where it has worked.",
    attachTerms: ["limit internet-facing", "internet-facing assets", "minimized + monitored"],
    askTerms: ["internet facing", "public facing", "attack surface", "exposed"],
  },
];

/* ---------------- the knowledge ---------------- */

export interface DefenseKnowledge {
  entries: DefenseEntry[];
  frameworks: FrameworkProfile[];
  benchmarks: DefenseBenchmarks;
  /** Entry names attached to each counter class, by class id. */
  classSupport: Record<string, string[]>;
  /** Where this knowledge came from, stated honestly. */
  source: string;
}

export function knowledgeFromEntries(
  rawEntries: readonly { name: string; text: string }[],
  source: string,
): DefenseKnowledge {
  const entries = rawEntries.map((entry) => parseDefenseEntry(entry.name, entry.text));
  const classSupport: Record<string, string[]> = {};
  for (const counterClass of DEFENSE_COUNTER_CLASSES) {
    classSupport[counterClass.id] = entries
      .filter((entry) =>
        counterClass.attachTerms.some((term) =>
          entry.text.toLowerCase().includes(term.toLowerCase()),
        ),
      )
      .map((entry) => entry.name);
  }
  const benchmarks = extractBenchmarks(entries);
  return {
    entries,
    frameworks: extractFrameworks(entries, benchmarks),
    benchmarks,
    classSupport,
    source,
  };
}

/** The knowledge parsed from a full register file's text. */
export function parseDefenseRegister(text: string, source: string): DefenseKnowledge {
  return knowledgeFromEntries(splitRegisterEntries(text), source);
}

/** The knowledge from the committed generated snapshot. */
export function snapshotKnowledge(): DefenseKnowledge {
  return knowledgeFromEntries(
    DEFENSE_REGISTER_SNAPSHOT.entries,
    `Montu's register snapshot of ${DEFENSE_REGISTER_SNAPSHOT.generatedAt.slice(0, 10)}`,
  );
}

/* ---------------- recall and answers ---------------- */

function normalize(text: string): string {
  return text
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function queryTerms(query: string): string[] {
  return normalize(query)
    .split(" ")
    .filter((term) => term.length > 2);
}

/** Entries ranked against a question, on their own words only. */
export function defenseEntriesForQuery(
  knowledge: DefenseKnowledge,
  query: string,
  limit = 4,
): DefenseEntry[] {
  const terms = queryTerms(query);
  if (terms.length === 0) return [];
  const scored = knowledge.entries
    .map((entry) => {
      const haystack = normalize(`${entry.name} ${entry.text}`);
      const hits = terms.filter((term) => haystack.includes(term)).length;
      return { entry, score: hits / terms.length, hits };
    })
    .filter((scoredEntry) => scoredEntry.hits > 0 && scoredEntry.score >= 0.34);
  scored.sort((a, b) => b.score - a.score || b.hits - a.hits);
  return scored.slice(0, limit).map((scoredEntry) => scoredEntry.entry);
}

const RECALL_CLIP = 420;

function clip(text: string): string {
  return text.length > RECALL_CLIP ? `${text.slice(0, RECALL_CLIP)}…` : text;
}

/**
 * The defense recall block — the shape the brain paths put in
 * front of the model, beside core recall. Carries the matched
 * entries' preventions and maps, the matching counter classes,
 * and any named framework's profile. Empty in, empty out.
 */
export function buildDefenseRecallBlock(
  knowledge: DefenseKnowledge,
  query: string,
  limit = 4,
): string {
  const lowered = query.toLowerCase();
  const lines: string[] = [];

  for (const framework of knowledge.frameworks) {
    if (lowered.includes(framework.name.toLowerCase())) {
      lines.push(
        `- (framework · ${framework.name}) ${framework.pattern ?? "One of the agentic offensive frameworks CISA named."} Recorded in: ${framework.seenIn.slice(0, 4).join("; ") || "the CISA entry"}.`,
      );
    }
  }
  for (const counterClass of DEFENSE_COUNTER_CLASSES) {
    if (counterClass.askTerms.some((term) => lowered.includes(term))) {
      lines.push(`- (counter · ${counterClass.title}) ${counterClass.counter}`);
    }
  }
  for (const entry of defenseEntriesForQuery(knowledge, query, limit)) {
    const parts = [`- (register · ${entry.name})`];
    if (entry.prevention) parts.push(`Prevention: ${clip(entry.prevention)}`);
    else parts.push(clip(entry.text));
    if (entry.hisMap) parts.push(`His map: ${clip(entry.hisMap)}`);
    lines.push(parts.join(" "));
  }
  if (lines.length === 0) return "";
  return (
    "[MONTU'S REGISTER — the major hacks on record and the counters that answer them, " +
    `from ${knowledge.source}. Use it; name the entry a counter comes from.]\n` +
    lines.join("\n")
  );
}

/**
 * The deterministic defense answer — for the questions with a
 * register answer, stated from the register, never invented.
 * Returns null when the register holds nothing for the question,
 * so the caller falls through to the brain exactly as before.
 */
export function answerDefenseQuestion(
  knowledge: DefenseKnowledge,
  query: string,
): string | null {
  const lowered = query.toLowerCase();

  // A named framework.
  for (const framework of knowledge.frameworks) {
    if (lowered.includes(framework.name.toLowerCase())) {
      const parts = [
        `${framework.name} is one of the ${knowledge.frameworks.length} agentic offensive frameworks CISA named in its 2026-11-30 alert, on record in Montu's register.`,
      ];
      if (framework.pattern) parts.push(framework.pattern);
      parts.push(
        "CISA's point stands for all five: they do not change the tactics or the vulnerabilities — they increase the speed and the scale. The counters are the old ones, done at machine pace: limit what faces the internet, patch prioritized by risk, phishing-resistant MFA, least privilege, segmentation, tamper-protected logging.",
      );
      return parts.join(" ");
    }
  }

  // The framework list itself.
  if (
    knowledge.frameworks.length > 0 &&
    /(framework|agentic|aof)/.test(lowered) &&
    /(which|what|name|list|cisa)/.test(lowered)
  ) {
    return (
      `CISA named five agentic offensive frameworks in its 2026-11-30 alert, on record in Montu's register: ${knowledge.frameworks.map((framework) => framework.name).join(", ")}. ` +
      "Legitimate and red-team frameworks repurposed for live intrusions — they change the speed and the scale of an attack, not its tactics."
    );
  }

  // The speed benchmarks.
  if (/(how fast|how quickly|speed|benchmark|timeline|how long (do|does|until)|window)/.test(lowered)) {
    const { cairn, artexWindowHours, doordashProbeDays, fastExploitEntries } =
      knowledge.benchmarks;
    const parts: string[] = ["The documented timelines in Montu's register:"];
    if (artexWindowHours !== null) {
      parts.push(
        `ARTEX intrusions can progress from targeting to privileged access in under ${artexWindowHours} hours (the FBI's figure).`,
      );
    }
    if (cairn) {
      parts.push(
        `The Cairn agent at Perplexity ran ${cairn.requests.toLocaleString("en-US")} requests in ${cairn.minutes} minutes — over ${cairn.requestsPerSecond} requests a second — across ~${cairn.routes.toLocaleString("en-US")} guessed routes, rotating ${cairn.accounts}+ accounts and ~${cairn.proxies} proxies, hunting credentials.`,
      );
    }
    if (fastExploitEntries.length > 0) {
      parts.push(
        `Patch-to-exploit now runs in hours to a day (${fastExploitEntries.slice(0, 3).join("; ")}).`,
      );
    }
    if (doordashProbeDays !== null) {
      parts.push(
        `And the quiet end: DoorDash was probed by automated tools for ${doordashProbeDays} days before anyone saw it.`,
      );
    }
    if (parts.length > 1) return parts.join(" ");
  }

  // A counter class.
  for (const counterClass of DEFENSE_COUNTER_CLASSES) {
    if (counterClass.askTerms.some((term) => lowered.includes(term))) {
      const support = knowledge.classSupport[counterClass.id] ?? [];
      const supportLine =
        support.length > 0
          ? ` On record in: ${support.slice(0, 3).join("; ")}.`
          : "";
      return `${counterClass.title} — ${counterClass.counter}${supportLine}`;
    }
  }

  // An entry named outright in the question ("what happened
  // at Target?") — the name's head word, matched whole.
  const entryAnswer = (entry: DefenseEntry): string => {
    const parts = [`From Montu's register — ${entry.name}:`];
    parts.push(entry.prevention ? `Prevention: ${entry.prevention}` : clip(entry.text));
    if (entry.hisMap) parts.push(`His map: ${entry.hisMap}`);
    if (entry.status) parts.push(`Status: ${entry.status}`);
    return parts.join(" ");
  };
  const normalizedQuery = ` ${normalize(query)} `;
  const named = knowledge.entries.filter((entry) => {
    const head = normalize(entry.name).split(" ")[0] ?? "";
    return head.length >= 4 && normalizedQuery.includes(` ${head} `);
  });
  if (named.length === 1) return entryAnswer(named[0]!);

  // A strongly matching entry.
  const [top] = defenseEntriesForQuery(knowledge, query, 1);
  if (top) {
    const terms = queryTerms(query);
    const haystack = normalize(`${top.name} ${top.text}`);
    const hits = terms.filter((term) => haystack.includes(term)).length;
    if (terms.length > 0 && hits / terms.length >= 0.5) return entryAnswer(top);
  }
  return null;
}
