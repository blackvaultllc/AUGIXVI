/**
 * GRID STATISTICS — operational math, not decoration (Grid Phase 2,
 * from Claude's fix 5: baselines with rolling median/MAD, EWMA,
 * z-score / Poisson thresholds, time-of-day seasonality, and a
 * tracked false-positive rate — "3x normal for a Tuesday 2 a.m.").
 * Pure functions over plain number series; the store feeds them
 * real counts from the defense record, radar, sector events and
 * gate activity. Nothing here invents a number: an empty series
 * yields nulls, and the deck prints NO BASELINE YET.
 */

export function median(xs: number[]): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
}

/** Median absolute deviation around the median. */
export function mad(xs: number[]): number | null {
  const m = median(xs);
  if (m === null) return null;
  return median(xs.map((x) => Math.abs(x - m)));
}

/** Robust z-score (Claude's core.ts, tested here): |z| > 3.5 = anomalous. */
export function robustZ(x: number, med: number, madValue: number): number {
  return madValue === 0 ? 0 : (0.6745 * (x - med)) / madValue;
}

/** Exponentially weighted moving average; alpha in (0,1]. */
export function ewma(xs: number[], alpha = 0.3): number | null {
  if (!xs.length) return null;
  let acc = xs[0]!;
  for (let i = 1; i < xs.length; i++) acc = alpha * xs[i]! + (1 - alpha) * acc;
  return acc;
}

/** P(X >= k) for Poisson(lambda) — rare-event surprise (Claude's core.ts, tested). */
export function poissonTail(k: number, lambda: number): number {
  if (k <= 0) return 1;
  if (lambda <= 0) return k > 0 ? 1 : 1;
  let p = 0;
  let term = Math.exp(-lambda);
  for (let i = 0; i < k; i++) {
    p += term;
    term *= lambda / (i + 1);
  }
  return Math.min(1, Math.max(0, 1 - p));
}

/** Hour-of-week 0..167 (Mon 00:00 = 0) in local time — the seasonality key. */
export function hourOfWeek(atMs: number): number {
  const d = new Date(atMs);
  const day = (d.getDay() + 6) % 7; // Monday = 0
  return day * 24 + d.getHours();
}

export interface Baseline {
  median: number;
  mad: number;
  n: number;
}

/** Build one baseline per hour-of-week from timestamped counts. */
export function buildBaselines(
  samples: Array<{ atMs: number; value: number }>,
): Map<number, Baseline> {
  const byHour = new Map<number, number[]>();
  for (const s of samples) {
    const h = hourOfWeek(s.atMs);
    const arr = byHour.get(h) ?? [];
    arr.push(s.value);
    byHour.set(h, arr);
  }
  const out = new Map<number, Baseline>();
  for (const [h, xs] of byHour) {
    const m = median(xs);
    const d = mad(xs);
    if (m !== null && d !== null) out.set(h, { median: m, mad: d, n: xs.length });
  }
  return out;
}

export type AnomalyVerdict =
  | { kind: "no-baseline" }
  | { kind: "normal"; z: number }
  | { kind: "anomalous"; z: number; words: string };

/** Judge one fresh count against its hour-of-week baseline. */
export function judgeCount(
  value: number,
  atMs: number,
  baselines: Map<number, Baseline>,
): AnomalyVerdict {
  const b = baselines.get(hourOfWeek(atMs));
  if (!b || b.n < 3) return { kind: "no-baseline" };
  const z = robustZ(value, b.median, b.mad);
  if (Math.abs(z) > 3.5) {
    return {
      kind: "anomalous",
      z,
      words: `${value} against a baseline median of ${b.median} for this hour (robust z ${z.toFixed(1)})`,
    };
  }
  return { kind: "normal", z };
}

/** False-positive rate over judged incidents: fp / (fp + confirmed). Null until judged. */
export function falsePositiveRate(judged: Array<{ falsePositive: boolean }>): number | null {
  if (!judged.length) return null;
  return judged.filter((j) => j.falsePositive).length / judged.length;
}
