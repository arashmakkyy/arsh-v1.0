import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";
import { AnimatedNumber } from "./counter";
import type { Metric } from "./usage-data";
import { METRICS } from "./usage-data";


export function Segmented({
  active,
  onChange,
}: {
  active: Metric["id"];
  onChange: (id: Metric["id"]) => void;
}) {
  const reduced = useReducedMotion();
  return (
    <div
      role="group"
      aria-label="Metric"
      className="shrink-0 rounded-[14px] border border-border bg-surface-muted"
    >
      <div className="flex gap-[2px] p-[3px]">
        {METRICS.map((metric) => {
          const selected = metric.id === active;
          return (
            <button
              key={metric.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(metric.id)}
              className={`relative h-[30px] rounded-[10px] px-3 text-[13px] leading-[18.85px] font-medium tracking-[-0.065px] whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-(--uf-accent) ${
                selected ? "text-(--uf-accent)" : "text-(--uf-muted) hover:text-foreground"
              }`}
            >
              {selected && (
                <motion.span
                  layoutId="usage-forecast-metric"
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[10px] border border-transparent bg-surface dark:border-border"
                  transition={pickTransition(reduced, motionTokens.spring.responsive)}
                />
              )}
              <span className="relative">{metric.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface Kpi {
  label: string;
  value: number;
  format: (value: number) => string;
  unit?: string;
  foot: string;
  danger?: boolean;
}

export function Kpis({ items }: { items: Kpi[] }) {
  return (
    <dl className="grid grid-cols-3 @max-[560px]:grid-cols-1">
      {items.map((item, index) => (
        <div
          key={item.label}
          className={`flex flex-col gap-[2px] ${
            index === 0 ? "pe-5" : "border-s border-border-subtle px-5"
          } @max-[560px]:grid @max-[560px]:grid-cols-[1fr_auto] @max-[560px]:gap-x-3 @max-[560px]:border-s-0 @max-[560px]:px-0 @max-[560px]:py-[10px] ${
            `${index > 0 ? "@max-[560px]:border-t @max-[560px]:border-border-subtle" : "@max-[560px]:pt-0"} ${index === items.length - 1 ? "@max-[560px]:pb-0" : ""}`
          }`}
        >
          <dt className="text-[13px] leading-[18.85px] font-medium tracking-[-0.065px] text-(--uf-label)">
            <bdi dir="ltr">{item.label}</bdi>
          </dt>
          <dd
            className={`text-[18px] leading-[23.4px] font-medium tracking-[-0.065px] @max-[560px]:row-span-2 @max-[560px]:self-center @max-[560px]:text-[15px] @max-[560px]:leading-[19.5px] ${
              item.danger ? "text-(--uf-danger)" : "text-foreground"
            }`}
          >
            <bdi dir="ltr">
              <AnimatedNumber value={item.value} format={item.format} />
              {item.unit && (
                <span className="text-[14px] leading-[18.2px] text-(--uf-label) @max-[560px]:text-[12px]">
                  {item.unit}
                </span>
              )}
            </bdi>
          </dd>
          <dd className="text-[12px] leading-[17.4px] tracking-[-0.065px] text-(--uf-muted)">
            <bdi dir="ltr">{item.foot}</bdi>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export interface AlertRule {
  threshold: number;
  on: boolean;
  when: string;
  status: string;
}

export function Rules({
  rules,
  onToggle,
}: {
  rules: AlertRule[];
  onToggle: (threshold: number) => void;
}) {
  const reduced = useReducedMotion();
  return (
    <div
      role="group"
      aria-label="Budget alerts"
      className="flex flex-wrap items-center gap-2 @max-[560px]:flex-col @max-[560px]:items-stretch @max-[560px]:gap-[6px]"
    >
      <span className="me-1 text-[13px] @max-[560px]:mb-[2px] leading-[18.85px] tracking-[-0.065px] text-(--uf-label) @max-[560px]:me-0">
        Alert at
      </span>
      {rules.map((rule) => (
        <button
          key={rule.threshold}
          type="button"
          aria-pressed={rule.on}
          aria-label={`${rule.threshold}% of budget, ${rule.status}`}
          onClick={() => onToggle(rule.threshold)}
          className={`flex h-8 items-center rounded-full border ps-[10px] pe-3 outline-none focus-visible:ring-2 focus-visible:ring-(--uf-accent) @max-[560px]:h-11 @max-[560px]:rounded-[14px] ${
            rule.on
              ? "border-(--uf-highlight-border) bg-(--uf-highlight) text-(--uf-accent)"
              : "border-border bg-transparent text-(--uf-label) hover:border-border-strong"
          }`}
        >
          <span aria-hidden="true" className="flex w-5 shrink-0 items-center justify-center">
            <motion.svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              initial={false}
              animate={{ opacity: rule.on ? 1 : 0, scale: rule.on ? 1 : 0.6 }}
              transition={pickTransition(reduced, motionTokens.spring.snappy)}
            >
              <path
                d="M5 14L8.5 17.5L19 6.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.svg>
          </span>
          <span className="text-[13px] leading-[18.85px] font-medium tracking-[0.1px]">
            <bdi dir="ltr">{rule.threshold}%</bdi>
          </span>
          <span className="ms-2 text-[12px] leading-[17.4px] tracking-[0.15px] text-(--uf-muted) @max-[560px]:ms-auto">
            <bdi dir="ltr">{rule.when}</bdi>
          </span>
        </button>
      ))}
    </div>
  );
}

export function Legend() {
  const line = "stroke-(--uf-accent)";
  const items = [
    {
      label: "Actual",
      swatch: (
        <svg width="16" height="8" aria-hidden="true">
          <line x1="1" x2="15" y1="4" y2="4" strokeWidth="2" className={line} />
        </svg>
      ),
    },
    {
      label: "Forecast",
      swatch: (
        <svg width="16" height="8" aria-hidden="true">
          <line
            x1="0"
            x2="16"
            y1="4"
            y2="4"
            strokeWidth="1.75"
            strokeDasharray="4 4"
            className={line}
          />
        </svg>
      ),
    },
    {
      label: "Likely range",
      swatch: (
        <svg width="12" height="10" aria-hidden="true">
          <rect width="12" height="10" rx="2" className="fill-(--uf-accent) opacity-[0.14]" />
        </svg>
      ),
    },
    {
      label: "Over budget",
      swatch: (
        <svg width="16" height="8" aria-hidden="true">
          <line x1="1" x2="15" y1="4" y2="4" strokeWidth="2" className="stroke-(--uf-danger)" />
        </svg>
      ),
    },
  ];
  return (
    <ul
      aria-label="Legend"
      className="flex flex-wrap gap-x-4 gap-y-[6px] text-[12px] leading-[17.4px] tracking-[-0.065px] text-(--uf-muted) @max-[560px]:grid @max-[560px]:w-max @max-[560px]:grid-cols-2 @max-[560px]:gap-x-3"
    >
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-[6px]">
          {item.swatch}
          <bdi dir="ltr">{item.label}</bdi>
        </li>
      ))}
    </ul>
  );
}
