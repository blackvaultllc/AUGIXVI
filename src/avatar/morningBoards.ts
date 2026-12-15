// THE MORNING BOARDS' SHAPING (owner order, voice call
// 2026-12-15 ~08:15 CST, with the login order made exact in
// the same call): the first things on his eyes at login are
// (1) THE HACK REPORTS — Akụkọ's filed round, ranked top to
// least; (2) THE LOCAL HACKING CHECK — the grid's local legs
// as one plain verdict; (3) SYSTEMS ALL RUNNING — every
// standing system and tool with a TRUE status light.
//
// This module is pure shaping over the one read the Grid
// Command Wall already makes (getGridWall). The honesty law
// governs every line: a light is green only when its leg is
// online and working; a leg that is down, unconfigured, or
// hardware-waiting reads its true state in words, never
// green; where a status has no live leg it reads UNAVAILABLE
// with the reason. Nothing here invents a reading.

import type { GridWallView } from "./grid/grid.server";
import type { FreshnessState } from "./grid/freshness";
import { hackNewsSourceWords } from "./grid/hackNews";

export type BoardLight = "on" | "warn" | "bad" | "off";

export interface BoardRow {
  key: string;
  label: string;
  state: string;
  light: BoardLight;
}

export function freshnessLight(state: FreshnessState): BoardLight {
  if (state === "fresh") return "on";
  if (state === "dead") return "bad";
  return "warn"; // stale, degraded
}

function sourceOf(view: GridWallView, id: string) {
  return view.sources.find((s) => s.id === id) ?? null;
}

// ----------------------------------------------------------------
// 1. THE HACK REPORTS
// ----------------------------------------------------------------

export interface HackReportLine {
  key: string;
  title: string;
  source: string;
  at: string | null;
  fresh: boolean;
}

export interface HackReportsShape {
  standing: string;
  lines: HackReportLine[];
  moreCount: number;
  sourceLines: string[];
}

export const HACK_REPORT_LINES_SHOWN = 10;

export function shapeHackReports(view: GridWallView | null): HackReportsShape {
  if (!view || !view.authorized || !view.available || !view.hackNews.file) {
    return {
      standing: !view
        ? "UNAVAILABLE — the grid record does not answer from this copy."
        : "UNAVAILABLE — the filed round does not stand on the core.",
      lines: [],
      moreCount: 0,
      sourceLines: [],
    };
  }
  const news = view.hackNews;
  const file = news.file!;
  // Ranked top to least by the round's own filed standing
  // order (government first, the top trade next, the trade
  // press after, the ceased last and labeled), newest first
  // inside each source — the order the file itself carries.
  const all: HackReportLine[] = [];
  for (const source of file.sources) {
    for (const item of source.items) {
      all.push({
        key: `${source.id}-${item.link}`,
        title: item.title,
        source: source.name,
        at: item.at,
        fresh: item.fresh,
      });
    }
  }
  return {
    standing: `${news.okCount} of ${news.totalCount} sources answered · ${news.headlineCount} headlines filed ${new Date(file.ranAt).toLocaleString()}`,
    lines: all.slice(0, HACK_REPORT_LINES_SHOWN),
    moreCount: Math.max(0, all.length - HACK_REPORT_LINES_SHOWN),
    sourceLines: file.sources.map((s) => hackNewsSourceWords(s)),
  };
}

// ----------------------------------------------------------------
// 2. THE LOCAL HACKING CHECK
// ----------------------------------------------------------------

export interface LocalCheckShape {
  verdict: string;
  light: BoardLight;
  activity: string[];
  rows: BoardRow[];
}

export function shapeLocalCheck(view: GridWallView | null): LocalCheckShape {
  if (!view) {
    return {
      verdict: "UNAVAILABLE",
      light: "off",
      activity: ["The grid record does not answer from this copy — no local verdict can be read."],
      rows: [],
    };
  }
  if (!view.authorized || !view.available) {
    return {
      verdict: "UNAVAILABLE",
      light: "off",
      activity: ["The grid core does not answer this seat — no local verdict can be read."],
      rows: [],
    };
  }
  const activity: string[] = [];
  const suspects = view.ble.devices.filter((d) => d.suspect);
  for (const d of suspects) {
    activity.push(`A flagged Bluetooth presence stands near: ${d.name ?? "an unnamed device"} — ${d.signature ?? "under watch"}.`);
  }
  const openIncidents = view.incidents.filter((i) => i.status === "open" || i.status === "ack");
  for (const i of openIncidents) {
    activity.push(`A standing incident: ${i.title}.`);
  }
  if (view.net.dhcpServers.length > 1) {
    activity.push(`More than one DHCP server answers on the home network: ${view.net.dhcpServers.join(", ")}.`);
  }
  const rows: BoardRow[] = [];
  const ble = sourceOf(view, "ble-1");
  rows.push({
    key: "ble",
    label: "Bluetooth presence — Nche",
    state: ble ? `${ble.words} · ${view.ble.devices.length} device${view.ble.devices.length === 1 ? "" : "s"} in reach` : "UNAVAILABLE — no reading stands",
    light: ble ? freshnessLight(ble.state) : "off",
  });
  rows.push({
    key: "wifi",
    label: "WiFi monitor — Nche Ikuku",
    state: view.wifi.monitorPresent
      ? view.wifi.words
      : "HARDWARE WAIT — no monitor-mode adapter is fitted, so this leg cannot watch",
    light: view.wifi.monitorPresent ? "on" : "off",
  });
  const net = sourceOf(view, "net-1");
  rows.push({
    key: "net",
    label: "Network watch — Nche Ụlọ",
    state: net ? `${net.words} · gateway ${view.net.gateway ?? "not read"}` : "UNAVAILABLE — no reading stands",
    light: net ? freshnessLight(net.state) : "off",
  });
  const sector = sourceOf(view, "sector-watch");
  rows.push({
    key: "sector",
    label: "Sector Watch — the cameras",
    state: sector ? sector.words : "UNAVAILABLE — no reading stands",
    light: sector ? freshnessLight(sector.state) : "off",
  });
  const gate = sourceOf(view, "gate-log");
  rows.push({
    key: "gate",
    label: "The gate log",
    state: gate ? gate.words : "UNAVAILABLE — no reading stands",
    light: gate ? freshnessLight(gate.state) : "off",
  });
  return {
    verdict: activity.length > 0 ? "ACTIVITY — NAMED BELOW" : "LOCAL AREA QUIET",
    light: activity.length > 0 ? "bad" : "on",
    activity,
    rows,
  };
}

// ----------------------------------------------------------------
// 3. SYSTEMS ALL RUNNING
// ----------------------------------------------------------------

export interface SystemsBoardExtras {
  coreLabel: string;
  coreLive: boolean;
  aiOffline: boolean;
  phoneBrainLabel: string;
  phoneBrainLive: boolean;
  defenseWords: string;
  cleanerWords: string;
  cleanerLive: boolean;
  cleanerLinkWords: string;
}

export interface SystemsBoardShape {
  sections: Array<{ key: string; title: string; rows: BoardRow[] }>;
  downCount: number;
}

export function shapeSystemsBoard(
  view: GridWallView | null,
  extras: SystemsBoardExtras,
): SystemsBoardShape {
  const sections: SystemsBoardShape["sections"] = [];

  // The standing autonomous watch — the agent registry the
  // wall itself reads, each with its live state in words.
  const agentRows: BoardRow[] = view && view.authorized && view.available
    ? view.agents.map((a) => ({
        key: `agent-${a.id}`,
        label: `${a.name} — ${a.departmentLabel} · AI AGENT`,
        state: a.stateWords,
        light: (a.state === "running" ? "on" : a.state === "dead" ? "bad" : a.state === "stale" ? "warn" : "off") as BoardLight,
      }))
    : [{
        key: "agents-down",
        label: "The autonomous watch",
        state: "UNAVAILABLE — the grid record does not answer from this copy",
        light: "off" as BoardLight,
      }];
  sections.push({ key: "watch", title: "THE WATCH — AUTONOMOUS AGENTS", rows: agentRows });

  // The roads the watch stands on.
  const roadRows: BoardRow[] = [];
  if (view && view.authorized && view.available) {
    roadRows.push({
      key: "alert-channel",
      label: "The alert road — Oti Mkpu",
      state: view.alertChannel.configured
        ? view.alertChannel.words
        : "NOT CONFIGURED — alerts queue in the outbox and show on the wall; no outside road is set",
      light: view.alertChannel.configured ? "on" : "off",
    });
    roadRows.push({
      key: "wifi-leg",
      label: "The WiFi monitor leg",
      state: view.wifi.monitorPresent ? view.wifi.words : "HARDWARE WAIT — no monitor-mode adapter is fitted",
      light: view.wifi.monitorPresent ? "on" : "off",
    });
    roadRows.push({
      key: "chain",
      label: "The record chain — Ofo",
      state: view.chain.lastVerify
        ? view.chain.lastVerify.ok
          ? `Verified whole — ${view.chain.count} entries stand in the chain`
          : `A BREAK STANDS at entry ${view.chain.lastVerify.breakSeq ?? "—"} — the chain does not verify`
        : "No verification stands yet",
      light: view.chain.lastVerify ? (view.chain.lastVerify.ok ? "on" : "bad") : "off",
    });
    roadRows.push({
      key: "kill-switch",
      label: "The agent kill switch",
      state: view.killSwitch.engaged
        ? "ENGAGED — the autonomous watch stands halted by the switch"
        : "Disengaged — the watch runs",
      light: view.killSwitch.engaged ? "bad" : "on",
    });
  } else {
    roadRows.push({
      key: "roads-down",
      label: "The grid roads",
      state: "UNAVAILABLE — the grid record does not answer from this copy",
      light: "off",
    });
  }
  roadRows.push({
    key: "core",
    label: "The core link",
    state: extras.coreLabel,
    light: extras.coreLive ? "on" : "bad",
  });
  roadRows.push({
    key: "brain",
    label: "The brain road",
    state: extras.aiOffline
      ? "OFFLINE — the floor answers in the construct's own words until a road returns"
      : "A brain road answers",
    light: extras.aiOffline ? "bad" : "on",
  });
  roadRows.push({
    key: "phone-brain",
    label: "The phone brain",
    state: extras.phoneBrainLabel,
    light: extras.phoneBrainLive ? "on" : "off",
  });
  sections.push({ key: "roads", title: "THE ROADS", rows: roadRows });

  // Defense and offense tools, each with its true state.
  const toolRows: BoardRow[] = [];
  if (view && view.authorized && view.available) {
    const sector = sourceOf(view, "sector-watch");
    const gate = sourceOf(view, "gate-log");
    const worst = !sector || !gate
      ? null
      : sector.state === "dead" || gate.state === "dead"
        ? "dead"
        : sector.state === "fresh" && gate.state === "fresh"
          ? "fresh"
          : "stale";
    toolRows.push({
      key: "agamoss",
      label: "Agamoss — head of security",
      state: worst ? `The watch legs read: ${sector!.words}; ${gate!.words}` : "UNAVAILABLE — a watch leg does not answer",
      light: worst ? freshnessLight(worst as FreshnessState) : "off",
    });
    toolRows.push({
      key: "wall",
      label: "The Grid Command Wall — the defense charts",
      state: "The wall stands and reads from the core",
      light: "on",
    });
  } else {
    toolRows.push({
      key: "agamoss",
      label: "Agamoss — head of security",
      state: "UNAVAILABLE — the grid record does not answer from this copy",
      light: "off",
    });
  }
  toolRows.push({
    key: "defense-record",
    label: "The defense record",
    state: extras.defenseWords,
    light: "on",
  });
  toolRows.push({
    key: "cleaner",
    label: "The Cleaner Desk",
    state: extras.cleanerWords,
    light: extras.cleanerLive ? "on" : "off",
  });
  toolRows.push({
    key: "cleaner-link",
    label: "The Cleaner Link",
    state: extras.cleanerLinkWords,
    light: "off",
  });
  toolRows.push({
    key: "protocol-x",
    label: "Protocol X — the offense road",
    state: "SEALED — dire emergency only, opened by his word alone; it does not stand open",
    light: "off",
  });
  sections.push({ key: "tools", title: "DEFENSE AND OFFENSE", rows: toolRows });

  const downCount = sections
    .flatMap((s) => s.rows)
    .filter((r) => r.light === "bad").length;
  return { sections, downCount };
}
