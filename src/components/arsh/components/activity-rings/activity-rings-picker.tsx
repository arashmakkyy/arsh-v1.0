"use client";

import { useRef, type CSSProperties, type KeyboardEvent } from "react";
import { LayoutGroup, motion } from "motion/react";
import styles from "./activity-rings.classes";
import { goalRatio } from "./format";
import { miniRadius } from "./geometry";
import { motionTokens, pickTransition } from "./motion";
import type { ActivityRingsDay, ActivityRingsMetric } from "./types";

export interface ActivityRingsPickerProps {
  days: ActivityRingsDay[];
  metrics: ActivityRingsMetric[];
  colors: string[];
  selectedId: string;
  reduced: boolean;
  label: string;
  indicatorId: string;
  onSelect: (dayId: string) => void;
}

/**
 * Week picker as a radiogroup with a roving tab stop. Arrow keys pick the previous or next day
 * (mirrored under RTL), Home and End jump to the ends, and the soft accent tint slides to the choice.
 */
export function ActivityRingsPicker({ days, metrics, colors, selectedId, reduced, label, indicatorId, onSelect }: ActivityRingsPickerProps) {
  const groupRef = useRef<HTMLDivElement>(null);
  const selectedIndex = Math.max(0, days.findIndex(day => day.id === selectedId));

  const move = (index: number) => {
    const day = days[index];
    if (!day) return;
    if (day.id !== selectedId) onSelect(day.id);
    groupRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[index]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (days.length === 0) return;
    const buttons = Array.from(groupRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]') ?? []);
    const focusedIndex = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const index = focusedIndex >= 0 ? focusedIndex : selectedIndex;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const count = days.length;
    let next: number;
    switch (event.key) {
      case "ArrowRight":
        next = (index + (rtl ? -1 : 1) + count) % count;
        break;
      case "ArrowLeft":
        next = (index + (rtl ? 1 : -1) + count) % count;
        break;
      case "ArrowDown":
        next = (index + 1) % count;
        break;
      case "ArrowUp":
        next = (index - 1 + count) % count;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = count - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    move(next);
  };

  const indicatorTransition = pickTransition(reduced, motionTokens.activity.indicator, motionTokens.reduced.instant);
  return (
    <div ref={groupRef} className={styles.week} role="radiogroup" aria-label={label} onKeyDown={onKeyDown}>
      <LayoutGroup id={indicatorId}>
        {days.map(day => {
          const selected = day.id === selectedId;
          return (
            <button
              key={day.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={day.label}
              tabIndex={selected ? 0 : -1}
              className={styles.day}
              onClick={() => { if (!selected) onSelect(day.id); }}
            >
              {selected && (
                <motion.span
                  className={styles.dayHighlight}
                  layoutId={indicatorId}
                  initial={false}
                  transition={indicatorTransition}
                  aria-hidden="true"
                />
              )}
              <svg className={styles.mini} viewBox="0 0 32 32" aria-hidden="true">
                {metrics.map((metric, index) => (
                  <g key={metric.id} style={{ "--ring-color": colors[index] ?? "var(--ring-1)" } as CSSProperties}>
                    <circle className={styles.miniTrack} cx="16" cy="16" r={miniRadius(index, metrics.length)} />
                    <circle
                      className={styles.miniArc}
                      cx="16"
                      cy="16"
                      r={miniRadius(index, metrics.length)}
                      pathLength={1}
                      strokeDasharray={`${Math.min(1, goalRatio(day.values[metric.id], metric.goal))} 1`}
                    />
                  </g>
                ))}
              </svg>
              <span className={styles.dayLabel}>{day.short}</span>
            </button>
          );
        })}
      </LayoutGroup>
    </div>
  );
}
