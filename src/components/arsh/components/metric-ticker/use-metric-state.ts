import { useEffect, useRef, useState } from "react";
import { buildDelta } from "./format";
import type { DeltaInfo, MetricTickerLabels, TickerMetric } from "./types";

/**
 * Watches metric values by id and derives the delta pill, rolling
 * direction and internal sparkline history for each change.
 */
export function useMetricState(
  metrics: readonly TickerMetric[],
  locale: string,
  labels: MetricTickerLabels,
  flashDuration: number,
  historyLength: number,
) {
  const [deltas, setDeltas] = useState<ReadonlyMap<string, DeltaInfo>>(new Map());
  const [directions, setDirections] = useState<ReadonlyMap<string, -1 | 0 | 1>>(new Map());
  const [histories, setHistories] = useState<ReadonlyMap<string, readonly number[]>>(
    () => new Map(metrics.map((metric) => [metric.id, metric.history ?? [metric.value]])),
  );
  const prevValues = useRef(new Map(metrics.map((metric) => [metric.id, metric.value])));
  const changeCounts = useRef(new Map<string, number>());
  const flashTimers = useRef(new Map<string, number>());
  const stateRef = useRef({ deltas, directions, histories });
  stateRef.current = { deltas, directions, histories };

  useEffect(() => {
    const current = stateRef.current;
    const nextDeltas = new Map(current.deltas);
    const nextDirections = new Map(current.directions);
    const nextHistories = new Map(current.histories);
    let changed = false;
    for (const metric of metrics) {
      const prev = prevValues.current.get(metric.id);
      prevValues.current.set(metric.id, metric.value);
      if (prev === undefined || prev === metric.value) continue;
      changed = true;
      const count = (changeCounts.current.get(metric.id) ?? 0) + 1;
      changeCounts.current.set(metric.id, count);
      const delta = buildDelta(metric, prev, metric.value, locale, labels, count);
      if (delta) nextDeltas.set(metric.id, delta);
      nextDirections.set(metric.id, metric.value > prev ? 1 : -1);
      if (!metric.history) {
        const history = [...(nextHistories.get(metric.id) ?? [prev]), metric.value];
        nextHistories.set(metric.id, history.slice(-historyLength));
      }
      window.clearTimeout(flashTimers.current.get(metric.id));
      flashTimers.current.set(
        metric.id,
        window.setTimeout(() => {
          setDeltas((existing) => {
            const entry = existing.get(metric.id);
            if (!entry || entry.count !== count) return existing;
            const copy = new Map(existing);
            copy.set(metric.id, { ...entry, flashing: false });
            return copy;
          });
        }, flashDuration),
      );
    }
    if (changed) {
      setDeltas(nextDeltas);
      setDirections(nextDirections);
      setHistories(nextHistories);
    }
  }, [metrics, locale, labels, flashDuration, historyLength]);

  return { deltas, directions, histories };
}
