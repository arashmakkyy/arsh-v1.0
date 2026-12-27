import { motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { categoryColor } from "./beeswarm-math";
import type { BeeswarmCategory, BeeswarmDatum, BeeswarmLabels, BeeswarmMetric } from "./types";

export function Legend(props: {
  categories: BeeswarmCategory[];
  counts: Map<string, number>;
  hidden: Set<string>;
  onToggle: (key: string) => void;
  onIsolate: (key: string | null) => void;
}) {
  return (
    <div className="-ms-2 flex flex-wrap gap-x-1 gap-y-0.5">
      {props.categories.map((cat, i) => {
        const off = props.hidden.has(cat.key);
        return (
          <button
            key={cat.key}
            type="button"
            aria-pressed={!off}
            onClick={() => props.onToggle(cat.key)}
            onMouseEnter={() => props.onIsolate(cat.key)}
            onMouseLeave={() => props.onIsolate(null)}
            onFocus={() => props.onIsolate(cat.key)}
            onBlur={() => props.onIsolate(null)}
            className="flex h-8 cursor-pointer items-center gap-2 rounded-full ps-2 pe-2.5 text-[13px] leading-[1.45] text-secondary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span
              aria-hidden="true"
              className="size-2 flex-none rounded-full transition-all duration-300"
              style={{
                background: categoryColor(i, cat.color),
                opacity: off ? 0.35 : 1,
                transform: off ? "scale(0.55)" : "scale(1)",
              }}
            />
            <bdi className={off ? "line-through opacity-60" : undefined}>{cat.label}</bdi>
            <span dir="auto" className="text-muted">{props.counts.get(cat.key) ?? 0}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Tooltip(props: {
  datum: BeeswarmDatum;
  metric: BeeswarmMetric;
  metrics: BeeswarmMetric[];
  category: BeeswarmCategory | undefined;
  categoryIndex: number;
  x: number;
  y: number;
  width: number;
  reduced: boolean | null;
}) {
  const { datum, metric, metrics, category } = props;
  const format = (m: BeeswarmMetric, v: number) => (m.format ? m.format(v) : v.toLocaleString());
  const others = metrics.filter((m) => m.key !== metric.key);
  const groupValues = datum.groups ? Object.values(datum.groups) : [];
  const sub = [category?.label, ...groupValues.filter((g) => g !== category?.label)]
    .filter(Boolean)
    .join(", ");
  const left = Math.min(Math.max(props.x - 8, 0), Math.max(props.width - 176, 0));
  return (
    <motion.div
      role="tooltip"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1, x: left, y: Math.max(props.y - 138, 0) }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={pickTransition(props.reduced, motionTokens.spring.responsive)}
      // x/y are physical plot coordinates, so anchor at the physical origin;
      // the tooltip interior still lays out with logical properties.
      style={{ left: 0, top: 0 }}
      className="pointer-events-none absolute z-10 grid min-w-[168px] gap-[3px] rounded-[14px] border border-border bg-surface px-3 py-2.5 shadow-[0_16px_36px_-10px_oklch(0%_0_0/0.16),0_2px_6px_-2px_oklch(0%_0_0/0.05)]"
    >
      <p dir="auto" className="text-xs leading-[1.45] text-secondary">{datum.label}</p>
      <p dir="auto" className="text-sm font-medium leading-[1.3] text-foreground">
        {format(metric, datum.values[metric.key] ?? 0)} {metric.label}
      </p>
      {sub ? (
        <p className="flex items-center gap-1.5 text-xs leading-[1.45] text-secondary">
          <span
            aria-hidden="true"
            className="size-[7px] flex-none rounded-full"
            style={{ background: categoryColor(props.categoryIndex, category?.color) }}
          />
          <bdi>{sub}</bdi>
        </p>
      ) : null}
      {others.length ? (
        <div className="mt-1 grid gap-[3px]">
          {others.map((m) => (
            <p key={m.key} className="flex items-baseline justify-between gap-3 text-xs leading-[1.45]">
              <bdi className="text-muted">{m.label}</bdi>
              <span dir="auto" className="text-foreground">{format(m, datum.values[m.key] ?? 0)}</span>
            </p>
          ))}
        </div>
      ) : null}
    </motion.div>
  );
}

export function HiddenTable(props: {
  data: BeeswarmDatum[];
  metrics: BeeswarmMetric[];
  metric: BeeswarmMetric;
  categories: BeeswarmCategory[];
  label: string;
  labels: BeeswarmLabels;
}) {
  const sorted = [...props.data].sort(
    (a, b) => (a.values[props.metric.key] ?? 0) - (b.values[props.metric.key] ?? 0),
  );
  const catLabel = (key: string) => props.categories.find((c) => c.key === key)?.label ?? key;
  return (
    <div className="sr-only">
      <table>
        <caption dir="auto">{props.label}</caption>
        <thead>
          <tr>
            <th scope="col" dir="auto">{props.labels.name}</th>
            <th scope="col" dir="auto">{props.labels.category}</th>
            {props.metrics.map((m) => (
              <th key={m.key} scope="col" dir="auto">
                {m.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((d) => (
            <tr key={d.id}>
              <th scope="row" dir="auto">{d.label}</th>
              <td dir="auto">{catLabel(d.category)}</td>
              {props.metrics.map((m) => (
                <td key={m.key} dir="auto">{m.format ? m.format(d.values[m.key] ?? 0) : (d.values[m.key] ?? 0)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
