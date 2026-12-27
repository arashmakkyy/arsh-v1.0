import type { NormalizedRun, NormalizedSpan } from "./normalize";

export type NavDirection = "prev" | "next" | "up" | "down" | "first" | "last";

export interface HandoffPath {
  spans: Set<string>;
  handoffs: Set<string>;
}

/**
 * Pinning keeps one story on screen:
 * - a lead span keeps itself plus the endpoints of the handoffs attached to it;
 * - a subagent span keeps its whole row plus the lead endpoints of every handoff that agent took
 *   part in, which is the exact dimming the reference shows for subagent pins.
 */
export function pinnedPath(run: NormalizedRun, pinnedId: string): HandoffPath | null {
  const pinned = run.spansById.get(pinnedId);
  if (!pinned) return null;
  const spans = new Set<string>([pinned.id]);
  const handoffs = new Set<string>();
  const onLeadRow = pinned.rowIndex === 0;

  if (!onLeadRow) {
    for (const span of run.spansByRow[pinned.rowIndex] ?? []) spans.add(span.id);
  }

  for (const handoff of run.handoffs) {
    const attachesToPinned = onLeadRow
      ? handoff.kind === "dispatch"
        ? handoff.fromSpanId === pinned.id
        : handoff.toSpanId === pinned.id
      : handoff.from === pinned.agentId || handoff.to === pinned.agentId;
    if (!attachesToPinned) continue;
    handoffs.add(handoff.id);
    if (onLeadRow) {
      const other = handoff.kind === "dispatch" ? handoff.toSpanId : handoff.fromSpanId;
      if (other) spans.add(other);
      continue;
    }
    for (const endpoint of [handoff.fromSpanId, handoff.toSpanId]) {
      if (!endpoint) continue;
      const span = run.spansById.get(endpoint);
      if (span && span.rowIndex !== pinned.rowIndex) spans.add(span.id);
    }
  }

  return { spans, handoffs };
}

function isStarted(span: NormalizedSpan, time: number): boolean {
  return span.start <= time + 0.0001;
}

/** Resolves the span that a keyboard move should land on, skipping spans that have not started yet. */
export function findSpanTarget(
  run: NormalizedRun,
  span: NormalizedSpan,
  direction: NavDirection,
  time: number,
): NormalizedSpan | null {
  if (direction === "up" || direction === "down") {
    const rowIndex = span.rowIndex + (direction === "down" ? 1 : -1);
    const candidates = (run.spansByRow[rowIndex] ?? []).filter((item) => isStarted(item, time));
    if (candidates.length === 0) return null;
    const midpoint = (item: NormalizedSpan) => (item.start + Math.min(item.end, time)) / 2;
    const target = midpoint(span);
    let best = candidates[0] as NormalizedSpan;
    let bestDistance = Math.abs(midpoint(best) - target);
    for (const candidate of candidates) {
      const distance = Math.abs(midpoint(candidate) - target);
      if (distance < bestDistance - 0.000001) {
        best = candidate;
        bestDistance = distance;
      }
    }
    return best;
  }

  const row = (run.spansByRow[span.rowIndex] ?? []).filter((item) => isStarted(item, time));
  if (row.length === 0) return null;
  if (direction === "first") return row[0] ?? null;
  if (direction === "last") return row[row.length - 1] ?? null;
  const index = row.findIndex((item) => item.id === span.id);
  if (index < 0) return null;
  return row[index + (direction === "next" ? 1 : -1)] ?? null;
}
