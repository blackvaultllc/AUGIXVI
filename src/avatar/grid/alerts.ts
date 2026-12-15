/**
 * ALERT OUTBOX — the out-of-band leg's pure core (Grid Phase 2,
 * from Claude's core.ts alert()): severity 0..4, a 10-minute dedup
 * window per key, sent/acked state, and escalation for high
 * severity left unacknowledged. The channel itself (ntfy/Pushover)
 * is drained server-side on the core; the deck page is never the
 * only road an alert travels.
 */

export interface AlertRow {
  id: number;
  createdMs: number;
  severity: number;
  dedupKey: string;
  body: string;
  sentMs: number | null;
  ackedMs: number | null;
  escalateAfterS: number;
}

export const ALERT_DEDUP_WINDOW_MS = 10 * 60 * 1000;

/** May a new alert with this key be raised now? (dedup window per key) */
export function alertAllowed(rows: AlertRow[], dedupKey: string, nowMs: number): boolean {
  return !rows.some((r) => r.dedupKey === dedupKey && nowMs - r.createdMs < ALERT_DEDUP_WINDOW_MS);
}

export function makeAlert(
  id: number,
  severity: number,
  dedupKey: string,
  body: string,
  nowMs: number,
): AlertRow {
  return {
    id,
    createdMs: nowMs,
    severity,
    dedupKey,
    body,
    sentMs: null,
    ackedMs: null,
    escalateAfterS: 300,
  };
}

/** Rows due for escalation: severity >= 3, sent, unacked past their window. */
export function dueEscalations(rows: AlertRow[], nowMs: number): AlertRow[] {
  return rows.filter(
    (r) =>
      r.severity >= 3 &&
      r.sentMs !== null &&
      r.ackedMs === null &&
      nowMs - r.sentMs > r.escalateAfterS * 1000,
  );
}

export function severityWords(severity: number): string {
  return ["INFO", "LOW", "GUARDED", "HIGH", "CRITICAL"][Math.max(0, Math.min(4, severity))] ?? "INFO";
}
