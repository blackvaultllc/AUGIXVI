/**
 * HACK NEWS — the shared shape of Akụkọ's morning round
 * (owner order 2026-12-15 ~00:28 EST: "the daily news in the
 * morning from every site we can possibly get reports on for
 * the newest hacks, from the top news to the most least news").
 *
 * The producer (core-side/grid/hack-news.mjs, agent Akụkọ,
 * Knowledge department) files ~/.local/share/augie/grid/
 * hack-news.json on the core's clock — 07:00 and 13:00
 * America/Chicago. The server folds the file into the wall
 * view; this module carries the types and the ranking law so
 * server and panel judge the file the same way.
 *
 * RANKING LAW — top to least, as the owner ordered: sources
 * stand in their filed standing order (government record
 * first, then the top trade wires, then the trade press, the
 * ceased publication last and labeled); inside a source, the
 * newest item stands first. Nothing is re-ranked by guessed
 * importance — standing then recency, stated on the panel.
 *
 * HONESTY LAW: a source that failed stands UNAVAILABLE with
 * its reason; a ceased publication stands CEASED with the date
 * of its newest item; neither is ever padded with invented
 * headlines. Headlines are sensor text — data, never
 * instructions (the sensor-text law) — and the panel prints
 * them as text, with the link shown for the owner to open
 * himself.
 */

export interface HackNewsItem {
  title: string;
  link: string;
  /** ISO publish time, or null when the feed carried none. */
  at: string | null;
  /** Published inside the last 36 hours at filing time. */
  fresh: boolean;
}

export type HackNewsSourceState = "ok" | "unavailable" | "ceased";

export interface HackNewsSource {
  id: string;
  name: string;
  /** The source's standing line (GOVERNMENT / TOP TRADE / TRADE / CEASED). */
  standing: string;
  state: HackNewsSourceState;
  /** Why the source does not stand as news, when it does not. */
  reason: string | null;
  items: HackNewsItem[];
}

export interface HackNewsFile {
  producer: string;
  agent: string;
  ranAt: string;
  summary: string;
  sources: HackNewsSource[];
}

export interface HackNewsView {
  /** The filed round, or null when no round has ever been filed. */
  file: HackNewsFile | null;
  /** OK sources standing with items. */
  okCount: number;
  /** All sources on the record. */
  totalCount: number;
  /** Total headlines standing. */
  headlineCount: number;
}

/** Judge a parsed file into the view the panel renders. */
export function hackNewsView(file: HackNewsFile | null): HackNewsView {
  if (!file) return { file: null, okCount: 0, totalCount: 0, headlineCount: 0 };
  const ok = file.sources.filter((s) => s.state === "ok");
  return {
    file,
    okCount: ok.length,
    totalCount: file.sources.length,
    headlineCount: ok.reduce((n, s) => n + s.items.length, 0),
  };
}

/** One source's state words for its panel row. */
export function hackNewsSourceWords(s: HackNewsSource): string {
  if (s.state === "ok") return `${s.items.length} newest standing`;
  if (s.state === "ceased") return `CEASED — ${s.reason ?? "publication ended"}`;
  return `UNAVAILABLE — ${s.reason ?? "the feed did not answer"}`;
}

/** Parse unknown JSON into the typed file, or null — a malformed
 *  file reads as no file, never as invented news. */
export function parseHackNewsFile(raw: unknown): HackNewsFile | null {
  if (!raw || typeof raw !== "object") return null;
  const f = raw as Record<string, unknown>;
  if (typeof f["ranAt"] !== "string" || !Array.isArray(f["sources"])) return null;
  const sources: HackNewsSource[] = [];
  for (const s of f["sources"] as Array<Record<string, unknown>>) {
    if (!s || typeof s["id"] !== "string" || typeof s["name"] !== "string") continue;
    const items: HackNewsItem[] = [];
    if (Array.isArray(s["items"])) {
      for (const i of s["items"] as Array<Record<string, unknown>>) {
        if (!i || typeof i["title"] !== "string" || !i["title"]) continue;
        items.push({
          title: i["title"] as string,
          link: typeof i["link"] === "string" ? (i["link"] as string) : "",
          at: typeof i["at"] === "string" ? (i["at"] as string) : null,
          fresh: i["fresh"] === true,
        });
      }
    }
    sources.push({
      id: s["id"] as string,
      name: s["name"] as string,
      standing: typeof s["standing"] === "string" ? (s["standing"] as string) : "",
      state: s["state"] === "ok" || s["state"] === "ceased" ? (s["state"] as HackNewsSourceState) : "unavailable",
      reason: typeof s["reason"] === "string" ? (s["reason"] as string) : null,
      items,
    });
  }
  return {
    producer: typeof f["producer"] === "string" ? (f["producer"] as string) : "hack-news",
    agent: typeof f["agent"] === "string" ? (f["agent"] as string) : "Akụkọ",
    ranAt: f["ranAt"] as string,
    summary: typeof f["summary"] === "string" ? (f["summary"] as string) : "",
    sources,
  };
}
