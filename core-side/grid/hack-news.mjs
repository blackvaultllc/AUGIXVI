#!/usr/bin/env node
/**
 * HACK NEWS INTAKE — Akụkọ's morning round (owner order
 * 2026-12-15 ~00:28 EST: "the daily news in the morning from
 * every site we can possibly get reports on for the newest
 * hacks, from the top news to the most least news — all that
 * working").
 *
 * Akụkọ (Knowledge department, AI AGENT) walks the standing
 * security-news feeds on the core's own clock — a morning run
 * (07:00 America/Chicago, systemd timer) and a midday refresh
 * (13:00) — and files ONE state file the wall folds at read
 * time. Every source is walked in standing order (top to
 * least); a source that fails stands in the file UNAVAILABLE
 * with its reason — never a silent gap, never a fabricated
 * headline. Headlines are sensor text: they are stored as
 * data only, titles stripped of control characters and capped,
 * links carried as plain text for the owner to open himself.
 *
 * Feed verification at wiring time (2026-12-15, live run from
 * this house's network): 10 of 12 sources answered with real
 * items — CISA, BleepingComputer, The Hacker News, Krebs,
 * Dark Reading, SecurityWeek, The Record, CyberScoop, Help
 * Net Security, Infosecurity Magazine. SC Media refused the
 * request (HTTP 403) and stands UNAVAILABLE with that reason
 * until the core's own road proves it. Threatpost's feed
 * answers but its newest item is dated 2022-08-31 (the
 * publication ceased) — it stands in the file labeled CEASED,
 * its stale items never shown as news.
 *
 * State: ~/.local/share/augie/grid/hack-news.json (atomic tmp +
 * rename). Heartbeat: this producer's own run record inside
 * the state file — the wall judges its freshness by the
 * morning cadence (expected 6h, stale 12h, dead 30h).
 */
import { mkdir, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

const DIR = join(homedir(), ".local", "share", "augie", "grid");
const OUT = join(DIR, "hack-news.json");
const MAX_PER_SOURCE = 6;
const MAX_TITLE = 240;

/** Standing order, top to least — the owner's ranking law. */
export const NEWS_SOURCES = [
  { id: "cisa", name: "CISA Advisories", url: "https://www.cisa.gov/cybersecurity-advisories/all.xml", standing: "GOVERNMENT — the official United States advisory record" },
  { id: "bleepingcomputer", name: "BleepingComputer", url: "https://www.bleepingcomputer.com/feed/", standing: "TOP TRADE — first with most breach and ransomware reporting" },
  { id: "hackernews", name: "The Hacker News", url: "https://feeds.feedburner.com/TheHackersNews", standing: "TOP TRADE — the widest daily hack wire" },
  { id: "krebs", name: "Krebs on Security", url: "https://krebsonsecurity.com/feed/", standing: "TOP TRADE — deep investigations, named actors" },
  { id: "darkreading", name: "Dark Reading", url: "https://www.darkreading.com/rss.xml", standing: "TRADE — enterprise defense reporting" },
  { id: "securityweek", name: "SecurityWeek", url: "https://www.securityweek.com/feed/", standing: "TRADE — wire-style security news" },
  { id: "therecord", name: "The Record (Recorded Future News)", url: "https://therecord.media/feed", standing: "TRADE — nation-state and policy reporting" },
  { id: "cyberscoop", name: "CyberScoop", url: "https://cyberscoop.com/feed/", standing: "TRADE — government and policy security news" },
  { id: "helpnetsecurity", name: "Help Net Security", url: "https://www.helpnetsecurity.com/feed/", standing: "TRADE — research and vulnerability reporting" },
  { id: "infosecurity", name: "Infosecurity Magazine", url: "https://www.infosecurity-magazine.com/rss/news/", standing: "TRADE — magazine reporting" },
  { id: "scmedia", name: "SC Media", url: "https://www.scworld.com/feed", standing: "TRADE — security industry reporting" },
  { id: "threatpost", name: "Threatpost", url: "https://threatpost.com/feed/", standing: "CEASED — publication ended in 2022; kept on the record, labeled, never shown as fresh news" },
];

/** Strip sensor text to safe plain data: no controls, capped, entities decoded. */
export function cleanTitle(raw) {
  if (typeof raw !== "string") return "";
  const decoded = raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n) || 32));
  // eslint-disable-next-line no-control-regex
  return decoded.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX_TITLE);
}

function tag(block, name) {
  const m = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"));
  return m ? m[1] : "";
}

function linkOf(block) {
  const plain = tag(block, "link").trim();
  if (plain && /^https?:\/\//.test(plain)) return plain.slice(0, 500);
  const atom = block.match(/<link[^>]*rel="alternate"[^>]*href="([^"]+)"/i) ?? block.match(/<link[^>]*href="([^"]+)"[^>]*rel="alternate"/i) ?? block.match(/<link[^>]*href="([^"]+)"/i);
  return atom ? atom[1].slice(0, 500) : "";
}

/** Parse one RSS/Atom document into items (newest first as published). */
export function parseFeed(xml, nowMs) {
  const items = [];
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>|<entry[\s>][\s\S]*?<\/entry>/gi) ?? [];
  for (const b of blocks) {
    const title = cleanTitle(tag(b, "title"));
    if (!title) continue;
    const whenRaw = tag(b, "pubDate") || tag(b, "published") || tag(b, "updated") || tag(b, "dc:date");
    const whenMs = Date.parse(cleanTitle(whenRaw));
    items.push({
      title,
      link: linkOf(b),
      at: Number.isFinite(whenMs) ? new Date(whenMs).toISOString() : null,
    });
    if (items.length >= MAX_PER_SOURCE * 2) break;
  }
  items.sort((a, b) => (Date.parse(b.at ?? 0) || 0) - (Date.parse(a.at ?? 0) || 0));
  return items.slice(0, MAX_PER_SOURCE).map((i) => ({ ...i, fresh: i.at ? nowMs - Date.parse(i.at) < 36 * 3600_000 : false }));
}

async function fetchSource(src, nowMs) {
  const base = { id: src.id, name: src.name, standing: src.standing, url: src.url };
  try {
    const res = await fetch(src.url, {
      signal: AbortSignal.timeout(20_000),
      headers: { "user-agent": "AugieGrid/1.0 (house security news intake)", accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" },
      redirect: "follow",
    });
    if (!res.ok) return { ...base, state: "unavailable", reason: `the feed answered HTTP ${res.status} to the core's request`, items: [] };
    const xml = await res.text();
    if (!/<rss|<feed|<rdf/i.test(xml.slice(0, 2000))) {
      return { ...base, state: "unavailable", reason: "the answer was not a feed document", items: [] };
    }
    const items = parseFeed(xml, nowMs);
    if (items.length === 0) return { ...base, state: "unavailable", reason: "the feed answered with no items", items: [] };
    const newestMs = Math.max(...items.map((i) => Date.parse(i.at ?? 0) || 0));
    if (src.id === "threatpost" || (newestMs > 0 && nowMs - newestMs > 365 * 24 * 3600_000)) {
      return { ...base, state: "ceased", reason: `publication ceased — newest item on the feed is dated ${new Date(newestMs).toISOString().slice(0, 10)}`, items: [] };
    }
    return { ...base, state: "ok", reason: null, items };
  } catch (e) {
    return { ...base, state: "unavailable", reason: `the fetch failed (${e?.name === "TimeoutError" ? "timed out at 20s" : String(e?.message ?? e).slice(0, 120)})`, items: [] };
  }
}

async function main() {
  const nowMs = Date.now();
  const sources = [];
  for (const src of NEWS_SOURCES) {
    // Sequential on purpose: a polite guest on every feed, one at a time.
    sources.push(await fetchSource(src, nowMs));
  }
  const okCount = sources.filter((s) => s.state === "ok").length;
  const state = {
    producer: "hack-news",
    agent: "Akụkọ",
    ranAt: new Date(nowMs).toISOString(),
    summary: `${okCount} of ${sources.length} sources answered`,
    sources,
  };
  await mkdir(DIR, { recursive: true });
  const tmp = `${OUT}.tmp`;
  await writeFile(tmp, JSON.stringify(state, null, 1));
  await rename(tmp, OUT);
  console.log(`[hack-news] ${state.summary} — filed ${OUT}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => {
    console.error("[hack-news] run failed:", e);
    process.exit(1);
  });
}
