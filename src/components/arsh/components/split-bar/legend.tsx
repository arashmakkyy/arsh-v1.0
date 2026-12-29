"use client";

import { motion } from "motion/react";
import { fillColor, seriesColor } from "./math";
import { RollingNumber } from "./number";
import type { SplitBarLabels } from "./types";

export interface LegendEntry {
  id: string;
  label: string;
  index: number;
  color?: string;
  shareText: string;
  share: number;
  hidden: boolean;
  highlighted: boolean;
}

export function Legend({
  entries,
  labels,
  title,
  reduced,
  shakeId,
  onToggle,
  onHighlight,
}: {
  entries: LegendEntry[];
  labels: SplitBarLabels;
  title: string;
  reduced: boolean;
  shakeId: string | null;
  onToggle: (id: string) => void;
  onHighlight: (id: string | null) => void;
}) {
  return (
    <ul
      aria-label={labels.legendLabel(title)}
      className="m-0 grid list-none gap-x-1 gap-y-0.5 p-0 @min-[560px]:-ms-2 @min-[560px]:w-[calc(100%+8px)]"
      style={{
        gridTemplateColumns: "repeat(auto-fill, minmax(min(240px, 45%), 1fr))",
      }}
    >
      {entries.map((entry) => (
        <li key={entry.id} className="min-w-0">
          <motion.button
            type="button"
            aria-pressed={!entry.hidden}
            aria-label={
              entry.hidden
                ? `${entry.label}, ${labels.hiddenSuffix}`
                : `${entry.label}, ${entry.shareText}`
            }
            onClick={() => onToggle(entry.id)}
            onMouseEnter={() => onHighlight(entry.hidden ? null : entry.id)}
            onMouseLeave={() => onHighlight(null)}
            onFocus={() => onHighlight(entry.hidden ? null : entry.id)}
            onBlur={() => onHighlight(null)}
            animate={
              shakeId === entry.id && !reduced
                ? { x: [0, -3, 3, -2, 2, 0] }
                : { x: 0 }
            }
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className={`flex h-8 w-full cursor-pointer items-center gap-2 rounded-[10px] py-1.5 pe-2.5 ps-2 text-[13px] leading-[1.45] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              entry.highlighted || entry.hidden
                ? "bg-surface-muted"
                : "hover:bg-surface-muted"
            }`}
          >
            <span className="flex min-w-0 items-center gap-2">
              <span
                aria-hidden="true"
                className="relative h-3 w-3 flex-none overflow-hidden rounded-[3px]"
                style={
                  entry.hidden
                    ? {
                        boxShadow:
                          "inset 0 0 0 1px color-mix(in oklab, var(--foreground) 22%, var(--surface))",
                      }
                    : { backgroundColor: fillColor(entry.index, entry.color) }
                }
              >
                {!entry.hidden ? (
                  <span
                    className="absolute end-0 top-0 h-full w-[3px]"
                    style={{
                      backgroundColor: seriesColor(entry.index, entry.color),
                    }}
                  />
                ) : null}
              </span>
              <span
                className={`truncate ${
                  entry.hidden ? "text-muted line-through" : "text-secondary"
                }`}
              >
                <bdi dir="ltr">{entry.label}</bdi>
              </span>
            </span>
            <span aria-hidden="true" className="ms-auto text-foreground">
              {entry.hidden ? (
                <span className="text-muted">{labels.off}</span>
              ) : (
                <RollingNumber text={entry.shareText} value={entry.share * 100} />
              )}
            </span>
          </motion.button>
        </li>
      ))}
    </ul>
  );
}
