import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../motion";
import { focusRing } from "../classes";

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  className = "",
}: {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}) {
  const id = useId();
  const reduced = useReducedMotion();
  const move = (dir: 1 | -1) => {
    const index = options.findIndex((o) => o.value === value);
    const next = options[(index + dir + options.length) % options.length];
    if (next) onChange(next.value);
  };
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`inline-flex max-w-full items-center gap-0.5 overflow-x-auto h-8 rounded-[16px] bg-surface-muted p-[3px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}
      onKeyDown={(event) => {
        const rtl = document.documentElement.dir === "rtl";
        if (event.key === "ArrowRight") move(rtl ? -1 : 1);
        if (event.key === "ArrowLeft") move(rtl ? 1 : -1);
      }}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={`relative flex-1 shrink-0 whitespace-nowrap h-[26px] rounded-[12px] px-2.5 text-sm min-[600px]:flex-none transition-colors ${focusRing} ${active ? "text-accent-strong dark:text-accent" : "text-muted hover:text-foreground"}`}
          >
            {active ? (
              <motion.span
                layoutId={`${id}-pill`}
                transition={pickTransition(reduced, motionTokens.spring.responsive)}
                className="absolute inset-0 rounded-[12px] bg-surface shadow-resting"
              />
            ) : null}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {option.label}
              {option.count !== undefined ? (
                <span className="text-muted">{option.count}</span>
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
