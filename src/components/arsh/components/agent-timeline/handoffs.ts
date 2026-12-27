import { finiteNumber } from "./format";
import type { NormalizedAgent, NormalizedHandoff, NormalizedSpan } from "./normalize";
import type { AgentTimelineHandoff } from "./types";

/** Landing lag for a result: the returning dot lands slightly after the handoff time. */
export const RESULT_LAG = 0.3;

function findSpanAt(spans: NormalizedSpan[], time: number): NormalizedSpan | undefined {
  const inside = spans.find((span) => span.start <= time && time < span.end);
  if (inside) return inside;
  let latest: NormalizedSpan | undefined;
  for (const span of spans) {
    if (span.start <= time) latest = span;
    else break;
  }
  return latest;
}

function nextSpanAt(spans: NormalizedSpan[], time: number): NormalizedSpan | undefined {
  return spans.find((span) => span.start >= time - 0.0001) ?? spans[spans.length - 1];
}

export interface HandoffContext {
  agents: NormalizedAgent[];
  spansByRow: NormalizedSpan[][];
  rowById: Map<string, number>;
}

/**
 * Infers each connector shape from the times around it. A dispatch drops from the source row at
 * `at` and reaches the target's next span. A result leaves the source row at `at`, then lands on
 * the target row at `at + 0.3` and is drawn as a short, rising link.
 */
export function buildHandoffs(
  handoffsInput: AgentTimelineHandoff[],
  { agents, spansByRow, rowById }: HandoffContext,
): NormalizedHandoff[] {
  const handoffs: NormalizedHandoff[] = [];
  handoffsInput.forEach((raw, index) => {
    const fromRow = rowById.get(raw.from);
    const toRow = rowById.get(raw.to);
    if (fromRow === undefined || toRow === undefined || fromRow === toRow) return;
    const sourceRow = spansByRow[fromRow];
    const targetRow = spansByRow[toRow];
    if (!sourceRow || !targetRow || sourceRow.length === 0 || targetRow.length === 0) return;
    const at = Math.max(0, finiteNumber(raw.at, 0));
    const id = raw.label ? `handoff-${index}-${raw.label}` : `handoff-${index}`;
    const result = toRow === 0 && fromRow !== 0;

    if (result) {
      const sourceSpan = findSpanAt(sourceRow, at) ?? sourceRow[sourceRow.length - 1];
      const targetSpan = findSpanAt(targetRow, at + RESULT_LAG) ?? targetRow[targetRow.length - 1];
      if (!sourceSpan || !targetSpan) return;
      handoffs.push({
        id,
        from: raw.from,
        to: raw.to,
        fromRow,
        toRow,
        at,
        kind: "result",
        fromTime: at,
        toTime: at + RESULT_LAG,
        dotTime: at + RESULT_LAG,
        dotRow: toRow,
        fromSpanId: sourceSpan.id,
        toSpanId: targetSpan.id,
        color: agents[fromRow]?.color ?? "var(--foreground)",
        label: raw.label,
      });
      return;
    }

    const sourceSpan = findSpanAt(sourceRow, at) ?? sourceRow[0];
    const targetNext = nextSpanAt(targetRow, at);
    if (!sourceSpan || !targetNext) return;
    handoffs.push({
      id,
      from: raw.from,
      to: raw.to,
      fromRow,
      toRow,
      at,
      kind: "dispatch",
      fromTime: at,
      toTime: Math.max(at + 0.0001, targetNext.start),
      dotTime: at,
      dotRow: fromRow,
      fromSpanId: sourceSpan.id,
      toSpanId: targetNext.id,
      color: agents[toRow]?.color ?? "var(--foreground)",
      label: raw.label,
    });
  });
  return handoffs;
}
