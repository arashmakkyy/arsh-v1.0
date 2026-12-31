"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";
import { cn } from "./cn";

export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  layoutId,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  layoutId: string;
}) {
  const reduced = useReducedMotion();
  return (
    <div
      role="group"
      aria-label={label}
      className="w-fit rounded-[14px] border border-[color:var(--mrr-line)] bg-[color:var(--mrr-track)]"
    >
      <div className="flex gap-[2px] p-[3px]">
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(o.value)}
              className={cn(
                "relative h-[30px] rounded-[10px] px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap transition-colors duration-150 outline-none",
                "focus-visible:ring-2 focus-visible:ring-[color:var(--mrr-accent)] focus-visible:ring-offset-1 focus-visible:ring-offset-[color:var(--surface)]",
                active
                  ? "text-[color:var(--mrr-accent-ink)]"
                  : "text-[color:var(--mrr-muted)] hover:text-foreground",
              )}
            >
              {active && (
                <motion.span
                  layoutId={layoutId}
                  transition={pickTransition(reduced, motionTokens.spring.responsive)}
                  className="absolute inset-0 rounded-[10px] border border-[color:var(--mrr-line)] bg-[color:var(--mrr-pill)]"
                />
              )}
              <bdi dir="ltr" className="relative">{o.label}</bdi>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Rolling-digit counter: each digit column rolls to its new value. */
export function Counter({ text, className }: { text: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span dir="ltr" style={{ height: "1lh" }} className={cn("inline-flex align-top tabular-nums", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex h-full items-center">
        {[...text].map((ch, i) =>
          /\d/.test(ch) ? (
            <span key={i} className="relative inline-block overflow-hidden" style={{ height: "1em" }}>
              <motion.span
                className="flex flex-col"
                animate={{ y: `${-Number(ch)}em` }}
                transition={pickTransition(reduced, { duration: 0.55, ease: motionTokens.ease.standard })}
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                  <span key={d} className="block" style={{ height: "1em", lineHeight: "1em" }}>{d}</span>
                ))}
              </motion.span>
            </span>
          ) : (
            <span key={i} className="inline-block" style={{ height: "1em", lineHeight: "1em" }}>{ch}</span>
          ),
        )}
      </span>
    </span>
  );
}

/** Short label that cross-fades/rises when its text changes. */
export function Swap({ text, className }: { text: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span className={cn("relative inline-block", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4, filter: "blur(3px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
          transition={pickTransition(reduced, { duration: 0.22, ease: motionTokens.ease.standard })}
          className="inline-block whitespace-nowrap"
        >
          <bdi dir="auto">{text}</bdi>
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
