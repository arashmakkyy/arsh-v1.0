import { clamp } from "./format";
import { niceStep } from "./geometry";
import type { NormalizedRun } from "./normalize";

export interface RunTotals {
  tokens: number;
  cost: number;
  sequential: number;
  speedup: number;
}

function mergeBusy(intervals: Array<[number, number]>): number {
  if (intervals.length === 0) return 0;
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  let total = 0;
  let [start, end] = sorted[0] as [number, number];
  for (let i = 1; i < sorted.length; i += 1) {
    const [nextStart, nextEnd] = sorted[i] as [number, number];
    if (nextStart <= end + 1e-6) {
      end = Math.max(end, nextEnd);
    } else {
      total += end - start;
      start = nextStart;
      end = nextEnd;
    }
  }
  return total + (end - start);
}

/** Sequential time counts real work only: thinking and tool calls, never waiting spans. */
export function sequentialWork(run: NormalizedRun, until: number): number {
  let total = 0;
  for (const row of run.spansByRow) {
    const intervals: Array<[number, number]> = [];
    for (const span of row) {
      if (span.kind === "waiting") continue;
      const end = Math.min(span.end, until);
      if (end > span.start) intervals.push([span.start, end]);
    }
    total += mergeBusy(intervals);
  }
  return total;
}

export function totalsFor(run: NormalizedRun, until: number): RunTotals {
  let tokens = 0;
  let cost = 0;
  for (const span of run.spans) {
    if (until <= span.start) continue;
    const fraction = span.open
      ? 1
      : span.end > span.start
        ? clamp((until - span.start) / (span.end - span.start), 0, 1)
        : 1;
    tokens += span.tokens * fraction;
    cost += span.cost * fraction;
  }
  const sequential = sequentialWork(run, until);
  const speedup = run.duration > 0 ? sequential / run.duration : 1;
  return { tokens, cost, sequential, speedup };
}

/** Final totals once the run has settled. */
export function finalTotals(run: NormalizedRun): RunTotals {
  return totalsFor(run, run.duration);
}

/** The live axis extends in calm steps of one tick interval as time passes the base duration. */
export function liveAxisDuration(baseDuration: number, elapsed: number): number {
  if (elapsed <= baseDuration) return baseDuration;
  const step = niceStep(baseDuration);
  return Math.max(baseDuration, Math.ceil(elapsed / step) * step);
}
