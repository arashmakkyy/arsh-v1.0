import type { Ref } from "react";
import { formatFull, formatPct, segColor } from "./funnel-math";
import type { FunnelModel } from "./funnel-math";
import type { FunnelSegment, FunnelStage } from "./types";

export const STRINGS = {
  start: "Start",
  ofStart: (pct: string) => `${pct} of start`,
  total: "Total",
  keptFrom: (pct: string, prev: string) => `${pct} kept from ${prev.toLowerCase()}`,
  step: "Step",
  shownTotal: "Shown total",
  keptPrevious: "Kept from previous",
  ofFirst: "Of first step",
  reachLast: (pct: string) => `${pct} reach the last step.`,
  bySegment: "by segment",
  all: "all",
  instructions: "Use arrow keys to read each step.",
};

export function DropArrow() {
  return (
    <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true" className="flex-none">
      <path
        d="M4 1v5.2M1.6 4.4 4 6.8l2.4-2.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface HeadingsProps {
  stages: FunnelStage[];
  active: number | null;
  vertical: boolean;
  valueRefs: (index: number, el: HTMLElement | null) => void;
  rateRefs: (index: number, el: HTMLElement | null) => void;
}

/** Stage label / rolling count / share-of-start headings. */
export function Headings({ stages, active, vertical, valueRefs, rateRefs }: HeadingsProps) {
  if (vertical) return null;
  return (
    <div aria-hidden="true" className="flex pb-3">
      {stages.map((stage, i) => (
        <div
          key={stage.key}
          className="flex min-w-0 flex-1 flex-col gap-[1px] pe-2 transition-opacity duration-200"
          style={{ opacity: active === null || active === i ? 1 : 0.42 }}
        >
          <span className="block truncate text-xs leading-[1.3] text-secondary">
            <bdi>{stage.label}</bdi>
          </span>
          <span className="block text-sm font-medium leading-[1.3] text-foreground">
            <bdi ref={(el) => valueRefs(i, el)} />
          </span>
          <span className="block text-xs leading-[1.3] text-muted">
            <bdi ref={(el) => rateRefs(i, el)} />
          </span>
        </div>
      ))}
    </div>
  );
}

interface SideLabelsProps {
  stages: FunnelStage[];
  model: FunnelModel;
  active: number | null;
  rowHeight: number;
  valueRefs: (index: number, el: HTMLElement | null) => void;
}

/** Vertical orientation: step names listed down the side, drop-off under each. */
export function SideLabels({ stages, model, active, rowHeight, valueRefs }: SideLabelsProps) {
  const { shown } = model;
  return (
    <div aria-hidden="true" className="min-w-0 flex-1">
      {stages.map((stage, i) => {
        const kept = i > 0 && (shown[i - 1] ?? 0) > 0 ? (shown[i] ?? 0) / (shown[i - 1] ?? 1) : 1;
        return (
          <div
            key={stage.key}
            className="transition-opacity duration-200"
            style={{ height: rowHeight, opacity: active === null || active === i ? 1 : 0.42 }}
          >
            <div className="pt-[25px]">
              <span className="block truncate text-xs leading-[1.3] text-secondary">
                <bdi>{stage.label}</bdi>
              </span>
              <span className="block text-sm font-medium leading-[1.3] text-foreground">
                <bdi ref={(el) => valueRefs(i, el)} />
              </span>
              {i < stages.length - 1 ? (
                <span className="mt-5 flex items-center gap-[3px] text-xs leading-none text-muted">
                  <DropArrow />
                  <bdi>{formatPct(1 - ((shown[i + 1] ?? 0) / Math.max(1, shown[i] ?? 1)))}</bdi>
                </span>
              ) : null}
              <span className="sr-only">{formatPct(kept)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface TooltipProps {
  stage: FunnelStage;
  prevStage?: FunnelStage;
  model: FunnelModel;
  segments?: FunnelSegment[];
  index: number;
  unit: string;
  formatValue?: (value: number) => string;
  tipRef: Ref<HTMLDivElement>;
}

/** Floating reading card; the parent springs its transform every frame. */
export function Tooltip({
  stage,
  prevStage,
  model,
  segments,
  index,
  unit,
  formatValue,
  tipRef,
}: TooltipProps) {
  const full = formatValue ?? formatFull;
  const { shown, segValues, isolated, split } = model;
  const kept =
    index > 0 && (shown[index - 1] ?? 0) > 0
      ? (shown[index] ?? 0) / (shown[index - 1] ?? 1)
      : null;
  const rows =
    split && segments
      ? segments.map((seg, s) => ({
          key: seg.key,
          name: seg.label,
          value: segValues[s]?.[index] ?? 0,
          color: segColor(s),
        }))
      : [
          {
            key: "shown",
            name:
              isolated >= 0 && segments ? (segments[isolated]?.label ?? STRINGS.total) : STRINGS.total,
            value: shown[index] ?? 0,
            color: isolated >= 0 ? segColor(isolated) : segColor(0),
          },
        ];
  return (
    <div
      ref={tipRef}
      aria-hidden="true"
      className="pointer-events-none absolute start-0 top-0 z-10 min-w-[168px] rounded-[14px] border border-border bg-surface px-3 py-2.5 opacity-0 shadow-[0_16px_36px_-10px_oklch(0%_0_0/0.16),0_2px_6px_-2px_oklch(0%_0_0/0.05)]"
    >
      <p className="text-[13px] font-medium leading-[1.45] text-foreground">
        <bdi>{stage.label}</bdi>
      </p>
      {rows.map((row) => (
        <p key={row.key} className="flex items-baseline justify-between gap-6 text-[13px] leading-[1.45]">
          <span className="flex items-center gap-1.5 text-secondary">
            {split ? (
              <span
                className="h-2 w-2 flex-none rounded-full"
                style={{ background: row.color }}
              />
            ) : null}
            <bdi>{row.name}</bdi>
          </span>
          <span className="font-medium tabular-nums text-foreground">
            <bdi>{full(row.value)}</bdi>
          </span>
        </p>
      ))}
      {kept !== null && prevStage ? (
        <p className="text-xs leading-[1.45] text-muted">
          <bdi>{STRINGS.keptFrom(formatPct(kept), prevStage.label)}</bdi>
        </p>
      ) : null}
      {unit ? <span className="sr-only">{unit}</span> : null}
    </div>
  );
}

