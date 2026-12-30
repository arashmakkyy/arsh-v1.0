import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";
import type { ChoroplethMap, ChoroplethMetric } from "./types";

export function MetricSwitch({
  metrics,
  value,
  onChange,
}: {
  metrics: ChoroplethMetric[];
  value: string;
  onChange: (id: string) => void;
}) {
  const reduced = useReducedMotion();
  return (
    <div
      role="group"
      aria-label="Metric"
      className="w-full rounded-[14px] border border-border bg-surface-muted @min-[820px]:w-auto"
    >
      <div className="flex gap-[2px] p-[3px]">
        {metrics.map((metric) => {
          const selected = metric.id === value;
          return (
            <button
              key={metric.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(metric.id)}
              className={`relative h-[30px] flex-none rounded-[10px] px-3 text-[13px] font-medium tracking-[-0.065px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent ${
                selected
                  ? "text-accent dark:text-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)]"
                  : "text-secondary hover:text-foreground"
              }`}
            >
              {selected && (
                <motion.span
                  layoutId="choropleth-metric-pill"
                  transition={pickTransition(reduced, motionTokens.spring.responsive)}
                  className="absolute inset-0 rounded-[10px] border border-border bg-surface"
                />
              )}
              <span className="relative" dir="auto">
                {metric.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function CountryMenu({
  maps,
  value,
  label,
  onChange,
}: {
  maps: ChoroplethMap[];
  value: string;
  label: string;
  onChange: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const current = maps.find((m) => m.id === value) ?? maps[0]!;

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const panelHeight = 38 + 12 + maps.length * 36 + (maps.length - 1) * 2;
  return (
    <div ref={rootRef} className="relative">
      <span className="sr-only">{label}</span>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${current.name}`}
        tabIndex={open ? -1 : 0}
        onClick={() => setOpen(true)}
        className="flex h-[38px] items-center gap-2 rounded-full border border-border bg-surface ps-[14px] pe-3 text-[13px] font-medium tracking-[-0.065px] text-foreground outline-none transition-colors hover:border-border-strong focus-visible:ring-2 focus-visible:ring-accent"
      >
        <Globe size={20} strokeWidth={1.5} className="shrink-0 text-secondary" aria-hidden />
        <span className="hidden @min-[820px]:inline" dir="auto">
          {current.name}
        </span>
        <ChevronDown size={16} strokeWidth={1.5} aria-hidden className="shrink-0 text-muted" />
      </button>
      {open && (
        <motion.div
          initial={reduced ? false : { width: 160, height: 38, borderRadius: 19 }}
          animate={{ width: 248, height: panelHeight, borderRadius: 20 }}
          transition={pickTransition(reduced, motionTokens.spring.responsive)}
          className="absolute end-0 top-0 z-30 overflow-hidden border border-border bg-surface shadow-[var(--shadow-floating)]"
        >
          <div className="w-[248px]">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={open}
              aria-label={`${label}: ${current.name}`}
              onClick={() => setOpen(false)}
              className="flex h-[38px] w-full items-center gap-2 ps-[14px] pe-3 text-[13px] font-medium tracking-[-0.065px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
            >
              <Globe size={20} strokeWidth={1.5} className="shrink-0 text-secondary" aria-hidden />
              <span className="min-w-0 flex-1 truncate text-start" dir="auto">
                {current.name}
              </span>
              <ChevronDown
                size={16}
                strokeWidth={1.5}
                aria-hidden
                className="shrink-0 rotate-180 text-accent"
              />
            </button>
            <div role="listbox" aria-label={label} className="flex flex-col gap-[2px] p-1.5 pt-1.5">
              {maps.map((map) => {
                const selected = map.id === value;
                return (
                  <button
                    key={map.id}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onChange(map.id);
                      setOpen(false);
                    }}
                    className={`flex h-9 w-full items-center gap-2 rounded-[16px] ps-2 pe-2.5 text-start text-[13px] font-medium tracking-[-0.065px] outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      selected
                        ? "bg-[color-mix(in_oklab,var(--accent)_10%,transparent)] text-foreground"
                        : "text-secondary hover:bg-surface-muted hover:text-foreground"
                    }`}
                  >
                    <Globe
                      size={20}
                      strokeWidth={1.5}
                      aria-hidden
                      className={`shrink-0 ${selected ? "text-accent" : "text-secondary"}`}
                    />
                    <span className="min-w-0 flex-1 truncate" dir="auto">
                      {map.name}
                    </span>
                    <span className="w-4 text-end text-xs font-normal text-muted tabular-nums" dir="ltr">
                      {map.regions.length}
                    </span>
                    {selected ? (
                      <Check size={16} strokeWidth={1.5} className="shrink-0 text-accent" aria-hidden />
                    ) : (
                      <span className="w-4 shrink-0" aria-hidden />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
