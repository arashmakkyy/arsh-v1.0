import { useEffect, useRef } from "react";
import { ChevronRight, MapPin } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { formatValue } from "./math";
import { motionTokens, pickTransition } from "./motion";
import type { ChoroplethMetric, ChoroplethRegion } from "./types";

export interface RankedRow {
  region: ChoroplethRegion;
  rank: number;
}

export function RankedList({
  rows,
  metric,
  noun,
  subNoun,
  rankedBy,
  noAccounts,
  hoveredId,
  focusedId,
  pinnedId,
  zoomed,
  onHover,
  onFocusRow,
  onOpen,
}: {
  rows: RankedRow[];
  metric: ChoroplethMetric;
  noun: string;
  subNoun: string;
  rankedBy: string;
  noAccounts: string;
  hoveredId: string | null;
  focusedId: string | null;
  pinnedId: string | null;
  zoomed: boolean;
  onHover: (id: string | null) => void;
  onFocusRow: (id: string | null) => void;
  onOpen: (region: ChoroplethRegion) => void;
}) {
  const reduced = useReducedMotion();
  const listRef = useRef<HTMLOListElement>(null);
  const max = Math.max(
    ...rows.map((r) => Math.abs(r.region.values[metric.id] ?? 0)),
    1,
  );

  useEffect(() => {
    if (!hoveredId) return;
    const el = listRef.current?.querySelector<HTMLElement>(
      `[data-row="${CSS.escape(hoveredId)}"]`,
    );
    el?.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
  }, [hoveredId, reduced]);

  const moveFocus = (index: number) => {
    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>("[data-row]");
    const target = buttons?.[Math.max(0, Math.min(index, rows.length - 1))];
    target?.focus();
  };

  return (
    <aside className="flex min-w-0 flex-col gap-2 @min-[820px]:w-[300px] @min-[820px]:shrink-0">
      <div className="flex items-baseline justify-between gap-3 px-0.5">
        <h3 className="text-[13px] font-medium leading-[14.3px] tracking-[-0.39px] text-foreground">
          <bdi dir="ltr">
            {rows.length} {noun}
          </bdi>
        </h3>
        <span className="text-xs leading-[17.4px] text-muted" dir="auto">
          {rankedBy}
        </span>
      </div>
      <div className="max-h-[248px] overflow-y-auto overscroll-contain @max-[819px]:max-h-[248px]">
        <ol ref={listRef} className="flex flex-col gap-[2px] pe-1">
          {rows.map(({ region, rank }, index) => {
            const value = region.values[metric.id] ?? null;
            const active =
              region.id === hoveredId || region.id === focusedId || region.id === pinnedId;
            const hasSubs = !!region.subregions?.length;
            const barPct =
              value === null ? 0 : Math.max(1.5, (Math.abs(value) / max) * 100);
            return (
              <motion.li
                key={region.id}
                layout={!reduced}
                transition={pickTransition(reduced, motionTokens.spring.smooth)}
              >
                <button
                  type="button"
                  data-row={region.id}
                  tabIndex={index === 0 ? 0 : -1}
                  aria-label={`${rank}${rank === 1 ? "st" : rank === 2 ? "nd" : rank === 3 ? "rd" : "th"}, ${region.name}, ${formatValue(value, metric, noAccounts)}.${
                    zoomed
                      ? ""
                      : hasSubs
                        ? ` Select to see ${region.subregions!.length} ${subNoun}`
                        : " Zoom in"
                  }`}
                  onMouseEnter={() => onHover(region.id)}
                  onMouseLeave={() => onHover(null)}
                  onFocus={() => onFocusRow(region.id)}
                  onBlur={() => onFocusRow(null)}
                  onClick={() => onOpen(region)}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowDown") {
                      event.preventDefault();
                      moveFocus(index + 1);
                    } else if (event.key === "ArrowUp") {
                      event.preventDefault();
                      moveFocus(index - 1);
                    } else if (event.key === "Home") {
                      event.preventDefault();
                      moveFocus(0);
                    } else if (event.key === "End") {
                      event.preventDefault();
                      moveFocus(rows.length - 1);
                    }
                  }}
                  className={`grid h-12 w-full content-center grid-cols-[16px_1fr_auto_16px] items-center gap-x-2 gap-y-[5px] rounded-[14px] px-2 py-[7px] text-start outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent ${
                    active ? "bg-surface-muted" : "hover:bg-surface-muted"
                  }`}
                >
                  <MapPin
                    size={16}
                    strokeWidth={1.5}
                    aria-hidden
                    className="row-span-2 self-center text-secondary"
                  />
                  <span className="min-w-0 truncate text-[13px] leading-[18.85px] text-secondary" dir="auto">
                    {region.name}
                  </span>
                  <span className="text-[13px] leading-[18.85px] text-secondary tabular-nums" dir="ltr">
                    {formatValue(value, metric, noAccounts)}
                  </span>
                  {hasSubs && !zoomed ? (
                    <ChevronRight
                      size={16}
                      strokeWidth={1.5}
                      aria-hidden
                      className="row-span-2 self-center text-muted rtl:-scale-x-100"
                    />
                  ) : (
                    <span className="row-span-2" aria-hidden />
                  )}
                  <span className="col-span-2 block h-[3px] overflow-hidden rounded-full bg-surface-muted">
                    <motion.span
                      className="block h-full rounded-full bg-accent"
                      initial={false}
                      animate={{ width: `${barPct}%` }}
                      transition={pickTransition(reduced, motionTokens.spring.smooth)}
                    />
                  </span>
                </button>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </aside>
  );
}
