import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";

export const MUTED =
  "text-[color:color-mix(in_oklab,var(--foreground)_56%,var(--surface))] dark:text-[color:color-mix(in_oklab,var(--foreground)_62%,var(--background))]";
export const NAV_INK =
  "text-[color:color-mix(in_oklab,var(--foreground)_66%,var(--surface))] dark:text-[color:color-mix(in_oklab,var(--foreground)_75%,var(--background))]";
export const ACCENT_TEXT =
  "text-[color:var(--accent)] dark:text-[color:color-mix(in_oklab,var(--accent)_62%,white)]";
export const ACCENT_BG =
  "bg-[color:var(--accent)] dark:bg-[color:color-mix(in_oklab,var(--accent)_82%,white)]";
export const ACCENT_SOFT =
  "bg-[color:color-mix(in_oklab,var(--accent)_9%,var(--surface))] dark:bg-[color:color-mix(in_oklab,var(--accent)_20%,var(--background))]";
export const FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--focus-outline)]";
export const KBD =
  "flex h-5 shrink-0 items-center justify-center rounded-lg border border-border bg-background px-[5px] text-xs leading-3 font-normal";
export const FLOAT_SHADOW =
  "shadow-[0_16px_36px_-10px_color-mix(in_oklab,var(--foreground)_16%,transparent),0_2px_6px_-2px_color-mix(in_oklab,var(--foreground)_5%,transparent)]";

interface SwitchProps {
  id: string;
  label: string;
  checked: boolean;
  describedBy?: string;
  onChange: (next: boolean) => void;
  controlRef?: (el: HTMLButtonElement | null) => void;
}

export function SettingSwitch({ id, label, checked, describedBy, onChange, controlRef }: SwitchProps) {
  return (
    <button
      ref={controlRef}
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-describedby={describedBy}
      onClick={() => onChange(!checked)}
      className={cn("relative h-8 w-[42px] shrink-0 cursor-pointer rounded-full", FOCUS)}
    >
      <span className="absolute inset-x-0 top-1 h-6 overflow-hidden rounded-full bg-control-track">
        <span
          className={cn(
            "absolute inset-0 rounded-full transition-opacity duration-150 motion-reduce:transition-none",
            ACCENT_BG,
            checked ? "opacity-100" : "opacity-0",
          )}
        />
      </span>
      <span
        className={cn(
          "absolute top-[7px] start-[3px] size-[18px] rounded-full bg-control-thumb shadow-(--control-thumb-shadow) transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          checked ? "translate-x-[18px]" : "translate-x-0",
        )}
      />
    </button>
  );
}

interface SegmentedProps {
  id: string;
  label: string;
  options: string[];
  value: string;
  describedBy?: string;
  onChange: (next: string) => void;
  controlRef?: (el: HTMLButtonElement | null) => void;
}

export function Segmented({ id, label, options, value, describedBy, onChange, controlRef }: SegmentedProps) {
  const reduced = useReducedMotion();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const move = (index: number, dir: 1 | -1) => {
    const next = (index + dir + options.length) % options.length;
    onChange(options[next]!);
    refs.current[next]?.focus();
  };
  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-describedby={describedBy}
      className="inline-flex h-8 shrink-0 items-center gap-[2px] rounded-[10px] border border-border bg-[color:color-mix(in_oklab,var(--foreground)_4%,var(--background))] p-[3px] dark:bg-[color:color-mix(in_oklab,var(--foreground)_6%,var(--background))]"
    >
      {options.map((option, index) => {
        const selected = option === value;
        return (
          <button
            key={option}
            ref={(el) => {
              refs.current[index] = el;
              if (index === 0) controlRef?.(el);
            }}
            id={index === 0 ? id : undefined}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); move(index, 1); }
              if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); move(index, -1); }
            }}
            className={cn(
              "relative h-6 cursor-pointer rounded-lg px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap transition-colors duration-150",
              selected ? ACCENT_TEXT : MUTED,
              FOCUS,
            )}
          >
            {selected && (
              <motion.span
                layoutId={`sc-seg-${id}`}
                transition={pickTransition(reduced, motionTokens.spring.snappy)}
                className="absolute inset-0 rounded-lg border border-border bg-background shadow-resting"
              />
            )}
            <span className="relative"><bdi dir="ltr">{option}</bdi></span>
          </button>
        );
      })}
    </div>
  );
}

interface TextProps {
  id: string;
  label: string;
  value: string;
  prefix?: string;
  placeholder?: string;
  invalid?: boolean;
  describedBy?: string;
  onChange: (next: string) => void;
  controlRef?: (el: HTMLInputElement | null) => void;
}

export function SettingText({ id, label, value, prefix, placeholder, invalid, describedBy, onChange, controlRef }: TextProps) {
  return (
    <span
      dir={prefix ? "ltr" : undefined}
      className={cn(
        "flex h-8 w-[240px] max-w-full shrink-0 items-center overflow-hidden rounded-[9px] border bg-background transition-colors duration-150 @max-[480px]:w-full",
        invalid
          ? "border-danger"
          : "border-border focus-within:border-[color:var(--accent)] dark:focus-within:border-[color:color-mix(in_oklab,var(--accent)_62%,white)]",
      )}
    >
      {prefix && (
        <span className={cn("shrink-0 ps-[10px] text-xs leading-[17.4px]", MUTED)}>
          <bdi dir="ltr">{prefix}</bdi>
        </span>
      )}
      <input
        ref={controlRef}
        id={id}
        type="text"
        dir="auto"
        aria-label={label}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "h-full min-w-0 flex-1 bg-transparent text-xs leading-[17.4px] outline-none placeholder:text-[color:color-mix(in_oklab,var(--foreground)_45%,var(--surface))]",
          prefix ? "ps-[1px] pe-[10px]" : "px-[10px]",
        )}
      />
    </span>
  );
}
