import { Pause, Play, RotateCcw } from "lucide-react";
import { barFill, fill, seriesColor } from "./math";
import type { RaceBarChartLabels, RaceFrame, RaceGroup, RaceItem } from "./types";
import type { RowEls } from "./use-race";

export const ACCENT_TEXT =
  "text-accent dark:text-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]";
export const ACCENT_BG =
  "bg-accent dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]";

export function Row(props: {
  item: RaceItem;
  groupIndex: number;
  highlight: boolean;
  active: boolean;
  dimmed: boolean;
  register: (id: string, els: Partial<RowEls>) => void;
}) {
  const { item, groupIndex, highlight, active, dimmed, register } = props;
  const mix = active ? 60 : dimmed ? 16 : 40;
  return (
    <div
      ref={(el) => register(item.id, { row: el })}
      className="pointer-events-none absolute inset-x-0 top-0 h-9 opacity-0 transition-opacity duration-300 will-change-transform"
      aria-hidden="true"
    >
      <span
        ref={(el) => register(item.id, { label: el })}
        className={`absolute start-0 top-0 z-10 flex h-9 w-32 items-center justify-end pe-3 text-[13px] leading-[1.45] @max-[400px]:w-auto @max-[400px]:justify-start @max-[400px]:ps-2 @max-[400px]:pe-0 ${
          highlight ? "font-medium text-foreground" : "text-secondary"
        }`}
      >
        <bdi className="truncate">{item.label}</bdi>
      </span>
      <span
        ref={(el) => register(item.id, { bar: el })}
        className="absolute start-[140px] top-1.5 h-6 rounded-e-lg transition-[background-color] duration-300 @max-[400px]:start-0"
        style={{
          backgroundColor: barFill(groupIndex, mix),
          borderInlineEnd: `3px solid ${seriesColor(groupIndex)}`,
        }}
      />
      <span
        ref={(el) => register(item.id, { value: el })}
        className={`absolute start-0 top-0 z-10 flex h-9 items-center whitespace-nowrap text-[13px] tabular-nums leading-[1.45] text-foreground will-change-transform ${
          highlight ? "font-medium" : ""
        }`}
      />
    </div>
  );
}

export function Legend(props: { groups: RaceGroup[] }) {
  if (props.groups.length === 0) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5" aria-hidden="true">
      {props.groups.slice(0, 4).map((group, index) => (
        <li key={group.id} className="flex items-center gap-1.5 text-xs leading-[1.45] text-secondary">
          <span
            className="h-2.5 w-2.5 flex-none rounded-e-[3px]"
            style={{
              backgroundColor: barFill(index, 40),
              borderInlineEnd: `3px solid ${seriesColor(index)}`,
            }}
          />
          <bdi>{group.label}</bdi>
        </li>
      ))}
    </ul>
  );
}

export function Timeline(props: {
  frames: RaceFrame[];
  periodIdx: number;
  playing: boolean;
  atEnd: boolean;
  label: string;
  labels: RaceBarChartLabels;
  thumbRef: React.RefObject<HTMLSpanElement | null>;
  progressRef: React.RefObject<HTMLSpanElement | null>;
  onToggle: () => void;
  onScrub: (ratio: number) => void;
  onSeek: (index: number) => void;
}) {
  const { frames, periodIdx, playing, atEnd, labels } = props;
  const last = Math.max(0, frames.length - 1);
  const scrubFromEvent = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const ratio = (event.clientX - rect.left - 8) / Math.max(rect.width - 16, 1);
    props.onScrub(rtl ? 1 - ratio : ratio);
  };
  return (
    <div className="mt-[13px] flex items-start gap-3">
      <button
        type="button"
        aria-label={playing ? labels.pause : atEnd ? labels.replay : labels.play}
        onClick={props.onToggle}
        className={`flex h-9 w-9 flex-none cursor-pointer items-center justify-center rounded-[13px] border border-border bg-surface transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${ACCENT_TEXT}`}
      >
        {playing ? (
          <Pause size={16} aria-hidden="true" />
        ) : atEnd ? (
          <RotateCcw size={16} aria-hidden="true" />
        ) : (
          <Play size={16} aria-hidden="true" className="ms-0.5" />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <div
          role="slider"
          tabIndex={0}
          aria-label={fill(labels.period, { label: props.label })}
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={periodIdx}
          aria-valuetext={frames[periodIdx]?.period}
          className="relative h-9 cursor-pointer touch-none rounded-[13px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            scrubFromEvent(event);
          }}
          onPointerMove={(event) => {
            if (event.buttons > 0) scrubFromEvent(event);
          }}
          onKeyDown={(event) => {
            const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
            if (event.key === "ArrowRight") props.onSeek(periodIdx + (rtl ? -1 : 1));
            else if (event.key === "ArrowLeft") props.onSeek(periodIdx + (rtl ? 1 : -1));
            else if (event.key === "Home") props.onSeek(0);
            else if (event.key === "End") props.onSeek(last);
            else return;
            event.preventDefault();
          }}
        >
          <span className="absolute inset-x-0 top-4 h-1 rounded-full bg-surface-muted" />
          <span
            ref={props.progressRef}
            className={`absolute start-0 top-4 h-1 rounded-full ${ACCENT_BG}`}
            style={{ width: "0%" }}
          />
          {frames.map((frame, index) => (
            <span
              key={frame.period + index}
              aria-hidden="true"
              className="absolute top-[17px] h-0.5 w-0.5 -translate-x-1/2 rounded-full bg-muted opacity-60 rtl:translate-x-1/2"
              style={{ insetInlineStart: `${last > 0 ? (index / last) * 100 : 0}%` }}
            />
          ))}
          <span
            ref={props.thumbRef}
            aria-hidden="true"
            className="absolute start-0 top-2.5 h-4 w-4 rounded-full border border-border bg-surface shadow-[0_1px_3px_oklch(0%_0_0/0.14)] will-change-transform"
          />
        </div>
        <div className="mt-0.5 flex justify-between text-xs leading-[1.45] text-muted" aria-hidden="true">
          <bdi>{frames[0]?.period}</bdi>
          <bdi>{frames[last]?.period}</bdi>
        </div>
      </div>
    </div>
  );
}

export function Tooltip(props: {
  name: string;
  value: string;
  lines: string[];
  x: number;
  y: number;
  flip: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute z-20 min-w-36 rounded-[14px] border border-border bg-surface px-3 py-2.5 shadow-[0_20px_48px_oklch(0%_0_0/0.105),0_3px_10px_oklch(0%_0_0/0.045)]"
      style={{
        insetInlineStart: props.x,
        top: props.y,
        transform: props.flip ? "translateX(calc(-100% - 28px))" : "translateX(28px)",
      }}
    >
      <p className="text-xs leading-[1.45] text-muted"><bdi>{props.name}</bdi></p>
      <p className="text-[15px] font-medium leading-[1.35] tabular-nums text-foreground">
        <bdi dir="ltr">{props.value}</bdi>
      </p>
      {props.lines.map((line) => (
        <p key={line} className="text-xs leading-[1.45] tabular-nums text-muted">
          <bdi dir="ltr">{line}</bdi>
        </p>
      ))}
    </div>
  );
}

export function SrTable(props: {
  items: RaceItem[];
  frames: RaceFrame[];
  label: string;
  itemLabel: string;
  format: (value: number) => string;
}) {
  return (
    <table className="sr-only">
      <caption>{props.label}</caption>
      <thead>
        <tr>
          <th scope="col">{props.itemLabel}</th>
          {props.frames.map((frame, index) => (
            <th key={frame.period + index} scope="col">{frame.period}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {props.items.map((item) => (
          <tr key={item.id}>
            <th scope="row">{item.label}</th>
            {props.frames.map((frame, index) => (
              <td key={frame.period + index}>{props.format(frame.values[item.id] ?? 0)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
