import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "./cn";

export function RollingNumber({ value, className }: { value: string; className?: string }) {
  return (
    <span dir="ltr" className={cn("inline-flex align-top tabular-nums", className)} aria-label={value}>
      {value.split("").map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={i} aria-hidden="true" className="relative inline-block w-[0.62em] overflow-hidden" style={{ height: "1lh" }}>
            <span
              className="flex flex-col transition-transform duration-500 ease-out motion-reduce:transition-none"
              style={{ transform: `translateY(-${Number(ch)}lh)` }}
            >
              {"0123456789".split("").map((d) => (
                <span key={d} style={{ height: "1lh" }}>{d}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={i} aria-hidden="true">{ch}</span>
        ),
      )}
    </span>
  );
}

export function Delta({ good, down, children }: { good: boolean; down: boolean; children: string }) {
  const Icon = down ? ArrowDownRight : ArrowUpRight;
  return (
    <span className={cn("inline-flex items-center gap-1", good ? "text-(--rev-good)" : "text-(--rev-bad)")}>
      <Icon size={14} strokeWidth={1.6} aria-hidden="true" />
      <bdi dir="ltr">{children}</bdi>
    </span>
  );
}

export interface SeriesDef { id: "new" | "expansion" | "churn"; label: string; dot: string }

export const SERIES: SeriesDef[] = [
  { id: "new", label: "New", dot: "bg-(--rev-accent)" },
  { id: "expansion", label: "Expansion", dot: "bg-(--rev-exp-dot)" },
  { id: "churn", label: "Churn", dot: "bg-(--rev-churn)" },
];

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--rev-accent)";

export function RangePill({ value, onChange }: { value: number | null; onChange: (n: number) => void }) {
  const opts = [
    { n: 3, label: "3M", aria: "Last 3 months" },
    { n: 6, label: "6M", aria: "Last 6 months" },
    { n: 12, label: "12M", aria: "Last 12 months" },
    { n: 24, label: "All", aria: "All 24 months" },
  ];
  return (
    <div role="group" aria-label="Range" className="flex h-8 items-center rounded-full border border-(--rev-edge) p-[2px] @max-[559px]:w-full">
      {opts.map((o) => {
        const active = value === o.n;
        return (
          <button
            key={o.n}
            type="button"
            aria-label={o.aria}
            aria-pressed={active}
            onClick={() => onChange(o.n)}
            className={cn(
              "relative h-[26px] rounded-full px-[10px] text-[12px] font-medium leading-[17.4px] tracking-[-0.065px] transition-colors duration-140 @max-[559px]:flex-1",
              active ? "text-(--rev-accent-ink)" : "text-(--rev-label) hover:text-foreground",
              focusRing,
            )}
          >
            {active && <span aria-hidden="true" className="absolute inset-0 rounded-full bg-(--rev-highlight)" />}
            <span className="relative"><bdi dir="ltr">{o.label}</bdi></span>
          </button>
        );
      })}
    </div>
  );
}

export function SeriesToggles({ enabled, onToggle }: { enabled: Record<string, boolean>; onToggle: (id: SeriesDef["id"]) => void }) {
  return (
    <div role="group" aria-label="Series" className="flex items-center gap-[6px]">
      {SERIES.map((s) => {
        const on = enabled[s.id];
        return (
          <button
            key={s.id}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(s.id)}
            className={cn(
              "flex h-8 items-center gap-2 rounded-[14px] border border-(--rev-edge) ps-[10px] pe-3 text-[13px] leading-[18.85px] tracking-[-0.065px] transition-colors duration-140 hover:bg-surface-muted",
              on ? "text-foreground" : "text-(--rev-muted)",
              focusRing,
            )}
          >
            <span
              aria-hidden="true"
              className={cn("size-[10px] shrink-0 rounded-full transition-opacity duration-140", on ? s.dot : "border border-(--rev-muted) bg-transparent")}
            />
            {s.label}
          </button>
        );
      })}
    </div>
  );
}

export function CompareSwitch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className={cn("flex h-8 items-center gap-[6px] rounded-full px-1 text-[13px] leading-[18.85px] tracking-[-0.065px] text-(--rev-label) transition-colors duration-140 hover:text-foreground", focusRing)}
    >
      <span aria-hidden="true" className={cn("flex h-[18px] w-[30px] shrink-0 items-center rounded-full p-[2px] transition-colors duration-200", on ? "bg-(--rev-accent)" : "bg-(--rev-track)")}>
        <span className={cn("size-[14px] rounded-full bg-(--control-thumb) shadow-[0_1px_2px_color-mix(in_oklab,var(--foreground)_25%,transparent)] transition-transform duration-200 motion-reduce:transition-none", on && "translate-x-3 rtl:-translate-x-3")} />
      </span>
      {label}
    </button>
  );
}
