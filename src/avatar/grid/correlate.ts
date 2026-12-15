/**
 * CORRELATION — one incident, not four alerts (Grid Phase 2, from
 * Claude's core.ts correlate()). Events from different sources
 * inside one window fold into a single incident when their combined
 * weight crosses the line; the incident carries the timeline, a
 * notes field for the owner, and an evidence export (the chained
 * entries themselves, hashes riding with them).
 */
import type { GridEvent } from "./eventChain";

export const CORRELATION_WINDOW_MS = 300_000;

export const EVENT_WEIGHTS: Record<string, number> = {
  "ble.suspect": 1,
  "wifi.deauth_flood": 2,
  "wifi.evil_twin": 3,
  "wifi.beacon_flood": 1,
  "gate.forced": 3,
  "gate.knock": 1,
  "cam.motion": 1,
  "cam.tamper": 3,
  "net.new_device": 1,
  "net.rogue_dhcp": 3,
  "canary.touch": 4,
  "ids.block": 1,
};

export interface Incident {
  id: string;
  openedAtMs: number;
  severity: number;
  title: string;
  status: "open" | "ack" | "resolved" | "false_positive";
  eventSeqs: number[];
  notes: string;
}

export function correlateEvents(events: GridEvent[], nowMs: number): Incident | null {
  const since = nowMs - CORRELATION_WINDOW_MS;
  const recent = events.filter((e) => Date.parse(e.ts) >= since);
  if (!recent.length) return null;
  const kinds = new Set(recent.map((e) => e.type));
  const score = [...kinds].reduce((a, t) => a + (EVENT_WEIGHTS[t] ?? 0), 0);
  if (kinds.size < 3 || score < 6) return null;
  const severity = Math.min(4, Math.max(...recent.map((e) => e.severity), score >= 9 ? 4 : 3) /* recent non-empty here */);
  return {
    id: `inc-${nowMs.toString(36)}-${recent[recent.length - 1]!.seq}`,
    openedAtMs: nowMs,
    severity,
    title: `Multi-vector activity: ${[...kinds].join(" + ")}`,
    status: "open",
    eventSeqs: recent.map((e) => e.seq),
    notes: "",
  };
}

/** Evidence export: the incident plus its chained entries, hashes intact. */
export function evidenceExport(incident: Incident, events: GridEvent[]): string {
  const mine = events.filter((e) => incident.eventSeqs.includes(e.seq));
  return JSON.stringify(
    {
      incident,
      exportedAt: new Date().toISOString(),
      entries: mine.map((e) => ({
        seq: e.seq,
        ts: e.ts,
        sourceId: e.sourceId,
        type: e.type,
        severity: e.severity,
        score: e.score,
        entity: e.entity,
        payload: e.payload,
        prevHash: e.prevHash,
        hash: e.hash,
      })),
    },
    null,
    2,
  );
}
