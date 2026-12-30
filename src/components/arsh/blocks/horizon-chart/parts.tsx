import { useId, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";

export interface SegmentOption<T extends string | number> {
  value: T;
  label: string;
}

interface SegmentedProps<T extends string | number> {
  label: string;
  ariaLabel: string;
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

/** Label plus a pill switch; arrow keys move the selection, roving tabindex. */
export function Segmented<T extends string | number>({
  label,
  ariaLabel,
  options,
  value,
  onChange,
}: SegmentedProps<T>) {
  const reduce = useReducedMotion();
  const pillId = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const selected = options.findIndex((option) => option.value === value);

  const move = (index: number) => {
    const next = (index + options.length) % options.length;
    const option = options[next];
    if (option) onChange(option.value);
    buttons.current[next]?.focus();
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-[12px] leading-[16.8px] text-muted">{label}</span>
      <div
        role="group"
        aria-label={ariaLabel}
        className="flex items-stretch gap-[2px] rounded-[14px] border border-border bg-surface-muted p-[3px]"
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" || event.key === "ArrowDown") {
            event.preventDefault();
            move(selected + 1);
          } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
            event.preventDefault();
            move(selected - 1);
          } else if (event.key === "Home") {
            event.preventDefault();
            move(0);
          } else if (event.key === "End") {
            event.preventDefault();
            move(options.length - 1);
          }
        }}
      >
        {options.map((option, index) => {
          const active = option.value === value;
          return (
            <button
              key={String(option.value)}
              ref={(node) => {
                buttons.current[index] = node;
              }}
              type="button"
              tabIndex={active ? 0 : -1}
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={`relative h-8 cursor-pointer rounded-[10px] px-3 text-[13px] leading-[18.2px] font-medium tracking-[-0.13px] whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [@media(pointer:coarse)]:h-9 ${
                active ? "text-foreground" : "text-muted hover:text-foreground"
              }`}
            >
              {active && (
                <motion.span
                  layoutId={pillId}
                  transition={pickTransition(reduce, motionTokens.spring.responsive)}
                  className="absolute inset-0 rounded-[10px] border border-border bg-surface shadow-resting"
                />
              )}
              <span className="relative">
                <bdi dir="ltr">{option.label}</bdi>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface LegendProps {
  bands: number;
  extent: number;
  baselineLabel: string;
  formatValue: (value: number) => string;
}

/** Fixed-width color scale: four swatches per side, only `bands` of them grown. */
export function Legend({ bands, extent, baselineLabel, formatValue }: LegendProps) {
  const alpha = 1 - Math.pow(0.08, 1 / bands);
  const levels = [4, 3, 2, 1];
  const step = extent / bands;
  const stepLabel = Number.isInteger(step) ? String(step) : step.toFixed(1);
  const caption =
    bands === 1
      ? `One band up to ${extent}% from the ${baselineLabel}.`
      : `${bands} bands of ${stepLabel}%. Intensity shows distance from the ${baselineLabel}.`;

  const swatch = (side: "below" | "above", level: number) => {
    const active = level <= bands;
    return (
      <span
        key={`${side}-${level}`}
        aria-hidden="true"
        style={{
          flexGrow: active ? 1 : 0,
          opacity: active ? 1 - Math.pow(1 - alpha, level) : 0,
        }}
        className={`relative h-[10px] min-w-0 basis-0 transition-[flex-grow,opacity] duration-[360ms] ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none before:absolute before:inset-x-[1px] before:inset-y-0 before:rounded-[2px] ${
          side === "below"
            ? "before:bg-[var(--hc-below)]"
            : "before:bg-[var(--hc-above)]"
        }`}
      />
    );
  };

  return (
    <div className="grid w-[300px] gap-2 @max-[559px]:w-full">
      <div
        role="img"
        aria-label={`Color scale from ${extent}% below to ${extent}% above the ${baselineLabel}, in ${bands} band${bands === 1 ? "" : "s"} per side.`}
        className="grid gap-1"
      >
        <div aria-hidden="true" className="flex h-[10px] items-center">
          {levels.map((level) => swatch("below", level))}
          <span className="mx-[3px] h-[14px] w-px shrink-0 bg-foreground opacity-50" />
          {[...levels].reverse().map((level) => swatch("above", level))}
        </div>
        <div
          aria-hidden="true"
          className="grid grid-cols-[auto_1fr_auto_1fr_auto] items-baseline text-[12px] leading-[16.8px] text-muted tabular-nums"
        >
          <span>
            <bdi dir="ltr">{formatValue(-extent)}</bdi>
          </span>
          <span className="text-center">Below</span>
          <span className="text-secondary">0</span>
          <span className="text-center">Above</span>
          <span>
            <bdi dir="ltr">{formatValue(extent)}</bdi>
          </span>
        </div>
      </div>
      <p dir="auto" className="min-h-[33.6px] max-w-[300px] text-[12px] leading-[16.8px] text-secondary">
        <bdi dir="ltr">{caption}</bdi>
      </p>
    </div>
  );
}

interface SummaryTableProps {
  title: string;
  baselineLabel: string;
  rows: { id: string; name: string; values: number[] }[];
  dayShort: (index: number) => string;
  formatValue: (value: number) => string;
}

/** Visually hidden table: latest, highest and lowest per row, in current order. */
export function SummaryTable({ title, baselineLabel, rows, dayShort, formatValue }: SummaryTableProps) {
  return (
    <div className="sr-only">
      <table>
        <caption>{`${title}, values against the ${baselineLabel}`}</caption>
        <thead>
          <tr>
            <th scope="col">Row</th>
            <th scope="col">Latest</th>
            <th scope="col">Highest</th>
            <th scope="col">Lowest</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const highest = Math.max(...row.values);
            const lowest = Math.min(...row.values);
            return (
              <tr key={row.id}>
                <th scope="row">{row.name}</th>
                <td>{formatValue(row.values.at(-1) ?? 0)}</td>
                <td>{`${formatValue(highest)} on ${dayShort(row.values.indexOf(highest))}`}</td>
                <td>{`${formatValue(lowest)} on ${dayShort(row.values.indexOf(lowest))}`}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
