import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import { queryTerms } from "./data";

export function Dot() {
  return (
    <span
      aria-hidden="true"
      className="mx-[7px] inline-block size-[3px] shrink-0 rounded-full bg-muted align-middle opacity-45"
    />
  );
}

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  const reduced = useReducedMotion();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="grid h-[38px] w-[42px] shrink-0 place-items-center outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] rounded-full"
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex h-6 w-[42px] items-center rounded-full p-[3px] transition-colors duration-200",
          checked ? "bg-accent" : "bg-control-track",
        )}
      >
        <motion.span
          animate={{ x: checked ? 18 : 0 }}
          transition={pickTransition(reduced, motionTokens.spring.responsive)}
          className="size-[18px] rounded-full bg-control-thumb shadow-[var(--control-thumb-shadow)] rtl:-scale-x-100"
        />
      </span>
    </button>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pct = ((value - min) / (max - min)) * 100;
  const setFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const rtl = getComputedStyle(el).direction === "rtl";
    let ratio = (clientX - r.left) / r.width;
    if (rtl) ratio = 1 - ratio;
    const raw = min + Math.min(1, Math.max(0, ratio)) * (max - min);
    onChange(Math.round(raw / step) * step);
  };
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[13px] leading-[18.85px] font-medium tracking-[-0.07px] text-foreground">
          {label}
        </span>
        <span dir="ltr" className="text-[13px] leading-[18.85px] tracking-[-0.07px] text-secondary tabular-nums">
          {display}
        </span>
      </div>
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={display}
        className="relative mt-[9px] h-[22px] cursor-pointer touch-none outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] rounded-full"
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          setFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons) setFromClientX(e.clientX);
        }}
        onKeyDown={(e) => {
          const big = step * 10;
          if (e.key === "ArrowRight" || e.key === "ArrowUp") {
            e.preventDefault();
            onChange(Math.min(max, value + (e.shiftKey ? big : step)));
          } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
            e.preventDefault();
            onChange(Math.max(min, value - (e.shiftKey ? big : step)));
          } else if (e.key === "Home") onChange(min);
          else if (e.key === "End") onChange(max);
        }}
      >
        <span aria-hidden="true" className="absolute inset-x-[11px] top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-control-track" />
        <span
          aria-hidden="true"
          className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-accent start-[11px]"
          style={{ width: `calc((100% - 22px) * ${pct / 100})` }}
        />
        <span
          aria-hidden="true"
          className="absolute top-1/2 size-[22px] -translate-y-1/2 rounded-full bg-control-thumb shadow-[var(--control-thumb-shadow)]"
          style={{ insetInlineStart: `calc((100% - 22px) * ${pct / 100})` }}
        />
      </div>
    </div>
  );
}

export function Segmented({
  view,
  count,
  onChange,
}: {
  view: "sources" | "retrieval";
  count: number;
  onChange: (v: "sources" | "retrieval") => void;
}) {
  const reduced = useReducedMotion();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const options = [
    { value: "sources" as const, label: "Sources" },
    { value: "retrieval" as const, label: "Test retrieval" },
  ];
  return (
    <div
      role="tablist"
      aria-label="Knowledge base view"
      className="relative flex h-[38px] w-fit items-center rounded-[14px] border border-border bg-surface-muted p-[3px]"
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        const next = view === "sources" ? "retrieval" : "sources";
        onChange(next);
        refs.current[next === "sources" ? 0 : 1]?.focus();
      }}
    >
      {options.map((o, i) => {
        const selected = view === o.value;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(o.value)}
            className={cn(
              "relative flex h-[30px] items-center gap-1.5 rounded-[10px] px-3 text-[13px] leading-[18.85px] font-medium tracking-[-0.07px] whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]",
              selected ? "text-accent" : "text-muted hover:text-foreground",
            )}
          >
            {selected && (
              <motion.span
                layoutId="kb-segmented-thumb"
                transition={pickTransition(reduced, motionTokens.spring.responsive)}
                className="absolute inset-0 rounded-[10px] border border-border bg-surface"
              />
            )}
            <span className="relative" dir="ltr">
              {o.label}
              {o.value === "sources" && (
                <span className="ms-1.5 font-normal text-muted tabular-nums">{count}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Highlight query terms (and number phrases like "30 days") in chunk text. */
export function Highlight({ text, query }: { text: string; query: string }) {
  const terms = queryTerms(query);
  if (!terms.length) return <>{text}</>;
  const phrases: string[] = [];
  const lower = query.toLowerCase();
  for (const m of lower.matchAll(/\d+\s+(?:days?|months?|years?|hours?|minutes?)/g)) phrases.push(m[0]);
  const alts = [
    ...phrases.map((p) => p.replace(/\s+/g, "\\s+")),
    ...terms.map((t) => `${t.slice(0, Math.max(4, t.length - 2))}[a-z]*`),
  ];
  const re = new RegExp(`(${alts.join("|")})`, "gi");
  const parts = text.split(re);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark
            key={i}
            className="rounded-[3px] bg-[color-mix(in_oklab,var(--accent)_9%,transparent)] px-px text-foreground"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}
