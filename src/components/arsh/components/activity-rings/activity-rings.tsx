"use client";

import { useEffect, useId, useRef, useState } from "react";
import { MotionConfig, useInView, useReducedMotion } from "motion/react";
import styles from "./activity-rings.classes";
import { cn } from "./cn";
import { ActivityRingsLegend } from "./activity-rings-legend";
import { ActivityRingsPicker } from "./activity-rings-picker";
import { ActivityRingsDial } from "./activity-rings-rings";
import { goalPercent, resolveMetricColors, safeAmount } from "./format";
import { DEFAULT_LABELS } from "./labels";
import type { ActivityRingsProps } from "./types";

const EMPTY_VALUES: Record<string, number> = {};

interface CloseSnapshot {
  dayId: string;
  values: Record<string, number>;
  goals: Map<string, number>;
}

/**
 * Daily goals as concentric tick rings. Arcs sweep to the selected day's values, a second lap
 * traces the inside edge past 100%, counters roll to the new amounts, and the legend isolates a goal.
 */
export function ActivityRings({ metrics, days, day, defaultDay, onDayChange, focused, defaultFocused, onFocusedChange, onRingClose, label = DEFAULT_LABELS.section, className }: ActivityRingsProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion() ?? false;
  const inView = useInView(rootRef, { once: true, amount: 0.35 });
  const live = inView || reduced;
  const instance = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  const lastDayId = days[days.length - 1]?.id ?? "";
  const knownDay = (id: string | null | undefined) => (id && days.some(entry => entry.id === id) ? id : null);
  const knownMetric = (id: string | null | undefined) => (id && metrics.some(entry => entry.id === id) ? id : null);

  const [innerDay, setInnerDay] = useState<string>(() => knownDay(defaultDay) ?? lastDayId);
  const selectedDayId = knownDay(day) ?? (day === undefined ? knownDay(innerDay) : null) ?? lastDayId;
  const selectedDay = days.find(entry => entry.id === selectedDayId);
  const values = selectedDay?.values ?? EMPTY_VALUES;

  const [innerFocused, setInnerFocused] = useState<string | null>(() => knownMetric(defaultFocused));
  const focusedId = knownMetric(focused === undefined ? innerFocused : focused);
  const [hovered, setHovered] = useState<string | null>(null);
  const [keyboard, setKeyboard] = useState<string | null>(null);
  const activeId = knownMetric(hovered) ?? knownMetric(keyboard) ?? focusedId;

  const selectDay = (id: string) => {
    if (id === selectedDayId) return;
    if (day === undefined) setInnerDay(id);
    onDayChange?.(id);
  };

  const toggleFocus = (metricId: string) => {
    const next = focusedId === metricId ? null : metricId;
    if (focused === undefined) setInnerFocused(next);
    onFocusedChange?.(next);
  };

  // A ring closes when its value rises across its goal on the same day; switching days or editing a goal never fires it.
  const previous = useRef<CloseSnapshot | null>(null);
  useEffect(() => {
    const before = previous.current;
    previous.current = { dayId: selectedDayId, values, goals: new Map(metrics.map(metric => [metric.id, metric.goal])) };
    if (!before || before.dayId !== selectedDayId || !onRingClose) return;
    for (const metric of metrics) {
      const priorGoal = before.goals.get(metric.id);
      if (priorGoal === undefined || priorGoal <= 0 || metric.goal <= 0) continue;
      const from = safeAmount(before.values[metric.id]);
      const to = safeAmount(values[metric.id]);
      if (from < priorGoal && to >= metric.goal && to > from) onRingClose(metric.id, selectedDayId);
    }
  }, [selectedDayId, metrics, values, onRingClose]);

  const colors = resolveMetricColors(metrics);
  const parts = metrics.map(metric => DEFAULT_LABELS.ringPart(metric.label, goalPercent(values[metric.id], metric.goal)));
  const summary = DEFAULT_LABELS.rings(selectedDay?.label ?? "", parts) || label;

  return (
    <MotionConfig reducedMotion="user">
      <section ref={rootRef} className={cn(styles.root, className)} aria-label={label}>
        <div className={styles.main}>
          <ActivityRingsDial
            metrics={metrics}
            colors={colors}
            values={values}
            activeId={activeId}
            summary={summary}
            live={live}
            reduced={reduced}
          />
          {metrics.length > 0 && (
            <ActivityRingsLegend
              metrics={metrics}
              colors={colors}
              values={values}
              activeId={activeId}
              focusedId={focusedId}
              live={live}
              reduced={reduced}
              onHover={setHovered}
              onFocusPreview={setKeyboard}
              onToggle={toggleFocus}
            />
          )}
        </div>
        {days.length > 0 && (
          <ActivityRingsPicker
            days={days}
            metrics={metrics}
            colors={colors}
            selectedId={selectedDayId}
            reduced={reduced}
            label={DEFAULT_LABELS.dayPicker}
            indicatorId={`arsh-activity-indicator-${instance}`}
            onSelect={selectDay}
          />
        )}
      </section>
    </MotionConfig>
  );
}

export default ActivityRings;
