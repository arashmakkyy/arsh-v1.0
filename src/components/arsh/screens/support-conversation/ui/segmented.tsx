"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../cn";
import { motionTokens, pickTransition } from "../motion";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

export interface SegmentedProps<T extends string> {
  options: ReadonlyArray<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  layoutId: string;
  fullWidth?: boolean;
  size?: "md" | "sm";
  className?: string;
}

/** Two-to-three option switch with a shared sliding highlight. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  layoutId,
  fullWidth = false,
  size = "md",
  className,
}: SegmentedProps<T>) {
  const reduced = useReducedMotion();
  const buttonsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const compact = size === "sm";

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    let next = index;
    if (event.key === "ArrowRight") next = index + (rtl ? -1 : 1);
    else if (event.key === "ArrowLeft") next = index + (rtl ? 1 : -1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = options.length - 1;
    else return;
    event.preventDefault();
    const target = options[((next % options.length) + options.length) % options.length];
    if (!target) return;
    onChange(target.value);
    buttonsRef.current[options.indexOf(target)]?.focus();
  }

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex min-w-0 max-w-full flex-none items-center rounded-control border border-border bg-surface-muted",
        compact && "rounded-lg",
        fullWidth && "flex w-full",
        className,
      )}
    >
      <div
        className={cn(
          "flex min-w-0 items-center gap-0.5 rounded-[inherit] p-[3px]",
          compact && "p-0.5",
          fullWidth && "w-full",
        )}
      >
        {options.map((option, index) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              ref={(node) => {
                buttonsRef.current[index] = node;
              }}
              type="button"
              aria-pressed={selected}
              data-value={option.value}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(option.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                "relative inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] px-3 text-sm font-medium leading-none tracking-[-0.01em] outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-focus",
                compact ? "min-h-[26px]" : "min-h-[30px]",
                fullWidth && "flex-1",
                selected ? "text-accent" : "text-muted hover:text-foreground",
              )}
            >
              {selected ? (
                <motion.span
                  layoutId={layoutId}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[8px] border border-border bg-surface"
                  transition={pickTransition(reduced, motionTokens.spring.responsive, motionTokens.reduced.instant)}
                />
              ) : null}
              {option.icon ? <span className="relative z-[1] inline-flex">{option.icon}</span> : null}
              <span className="relative z-[1]">{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
