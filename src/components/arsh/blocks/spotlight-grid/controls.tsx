import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";

export interface SegmentOption {
  id: string;
  label: string;
}

export function Segmented({
  label,
  options,
  value,
  onChange,
  disabled,
  groupId,
}: {
  label: string;
  options: SegmentOption[];
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
  groupId: string;
}) {
  const reduced = useReducedMotion();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const index = Math.max(0, options.findIndex((o) => o.id === value));

  function onKeyDown(e: KeyboardEvent) {
    if (disabled) return;
    const rtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (index + (rtl ? -1 : 1) + options.length) % options.length;
    if (e.key === "ArrowLeft") next = (index + (rtl ? 1 : -1) + options.length) % options.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = options.length - 1;
    if (next === null) return;
    e.preventDefault();
    const target = options[next];
    if (!target) return;
    onChange(target.id);
    refs.current[next]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      onKeyDown={onKeyDown}
      className={cn(
        "flex shrink-0 rounded-full bg-surface-muted p-[3px] transition-opacity duration-200",
        disabled && "opacity-50",
      )}
    >
      {options.map((option, i) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange(option.id)}
            className={cn(
              "relative block h-[30px] min-w-12 cursor-pointer rounded-full px-3 text-[13px] leading-[18.2px] font-medium tracking-[-0.13px] outline-none",
              "focus-visible:ring-2 focus-visible:ring-foreground/35 disabled:cursor-default",
              selected ? "text-foreground" : "text-secondary",
            )}
          >
            {selected ? (
              <motion.span
                layoutId={reduced ? undefined : `segment-pill-${groupId}`}
                className="absolute inset-0 rounded-full bg-surface shadow-[0_1px_2px_oklch(0%_0_0/0.035),0_0_0_1px_var(--border)]"
                transition={pickTransition(reduced, motionTokens.spring.responsive)}
              />
            ) : null}
            <span className="relative" dir="ltr">
              <bdi>{option.label}</bdi>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  large,
}: {
  checked: boolean;
  onChange?: (next: boolean) => void;
  label: string;
  large?: boolean;
}) {
  const reduced = useReducedMotion();
  const travel = large ? 20 : 14;
  const track = (
    <motion.span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 rounded-full p-[2px] transition-colors duration-200 rtl:-scale-x-100",
        large ? "h-6 w-11" : "h-5 w-[34px]",
        checked ? "bg-control-on" : "bg-control-track",
      )}
    >
      <motion.span
        className={cn("block rounded-full bg-control-thumb shadow-[var(--control-thumb-shadow)]", large ? "size-5" : "size-4")}
        initial={false}
        animate={{ x: checked ? travel : 0 }}
        transition={pickTransition(reduced, motionTokens.spring.snappy)}
      />
    </motion.span>
  );
  if (!onChange) return track;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="shrink-0 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-foreground/35"
    >
      {track}
    </button>
  );
}

/** Primary pill button whose label crossfades between states. */
export function PrimaryButton({
  children,
  onClick,
  pressed,
  busy,
  className,
}: {
  children: ReactNode;
  onClick: () => void;
  pressed?: boolean;
  busy?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      aria-busy={busy || undefined}
      className={cn(
        "flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-foreground bg-foreground px-3",
        "text-[13px] leading-[18.2px] font-medium tracking-[-0.13px] text-background outline-none",
        "transition-opacity duration-150 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-foreground/35",
        className,
      )}
    >
      {children}
    </button>
  );
}

