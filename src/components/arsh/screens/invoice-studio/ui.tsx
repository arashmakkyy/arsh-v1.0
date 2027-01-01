import { useEffect, useRef, useState, type ReactNode } from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import * as Tooltip from "@radix-ui/react-tooltip";
import { AlertCircle, Check, Clock, FilePenLine } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { focusRing } from "./classes";
import type { InvoiceStudioLabels } from "./labels";
import { motionTokens, pickTransition } from "./motion";
import type { DerivedStatus } from "./types";

export function Tip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          sideOffset={6}
          className="z-[70] rounded-[8px] bg-foreground px-2 py-1 text-xs text-background shadow-floating"
        >
          {label}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

const STATUS_STYLE: Record<DerivedStatus, string> = {
  draft: "bg-foreground/[0.06] text-secondary",
  open: "bg-accent/[0.08] text-accent-strong dark:text-accent",
  overdue: "bg-danger/[0.07] text-danger",
  paid: "bg-success/[0.08] text-success",
};

export function StatusBadge({ status, labels }: { status: DerivedStatus; labels: InvoiceStudioLabels }) {
  const Icon = status === "overdue" ? AlertCircle : status === "open" ? Clock : status === "paid" ? Check : FilePenLine;
  const text = status === "draft" ? labels.draft : status === "open" ? labels.open : status === "overdue" ? labels.overdue : labels.paid;
  return (
    <span className={`inline-flex h-[22px] shrink-0 items-center gap-1 rounded-full px-2 text-xs font-medium leading-none ${STATUS_STYLE[status]}`}>
      <Icon className="size-3" strokeWidth={1.6} aria-hidden />
      {text}
    </span>
  );
}

export function StudioSwitch({
  checked, onCheckedChange, label, disabled,
}: {
  checked: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <SwitchPrimitive.Root
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      aria-label={label}
      className={`relative h-6 w-[42px] shrink-0 rounded-full transition-colors data-[state=checked]:bg-accent data-[state=unchecked]:bg-control-track ${focusRing} disabled:cursor-default`}
    >
      <SwitchPrimitive.Thumb className="block size-5 translate-x-[2px] rounded-full bg-control-thumb shadow-[var(--control-thumb-shadow)] transition-transform data-[state=checked]:translate-x-[20px] rtl:-translate-x-[2px] rtl:data-[state=checked]:-translate-x-[20px]" />
    </SwitchPrimitive.Root>
  );
}

export function Segmented<T extends string | number>({
  value, options, onChange, label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  label: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (index: number, delta: number) => {
    const next = (index + delta + options.length) % options.length;
    onChange(options[next]!.value);
    refs.current[next]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-[12px] bg-foreground/[0.05] p-[3px] dark:bg-foreground/[0.08]">
      {options.map((option, index) => {
        const active = option.value === value;
        return (
          <button
            key={String(option.value)}
            ref={(el) => { refs.current[index] = el; }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowDown") { event.preventDefault(); move(index, 1); }
              if (event.key === "ArrowLeft" || event.key === "ArrowUp") { event.preventDefault(); move(index, -1); }
            }}
            className={`h-[26px] flex-1 rounded-[9px] px-1 text-xs whitespace-nowrap transition-colors ${focusRing} ${
              active ? "bg-surface font-normal text-accent-strong shadow-resting dark:text-accent" : "text-muted hover:text-foreground"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/** Counts between values when the collected total changes. */
export function Counter({ value, format }: { value: number; format: (value: number) => string }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(value);
  const previous = useRef(value);
  useEffect(() => {
    const from = previous.current;
    previous.current = value;
    if (from === value || reduced) { setShown(value); return; }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 600);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(from + (value - from) * eased);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, reduced]);
  return <span className="tabular-nums">{format(Math.round(shown))}</span>;
}

/** Rolling amount: crossfades with a small blur when the value changes. */
export function RollingAmount({ text, className }: { text: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      key={text}
      initial={reduced ? false : { opacity: 0.35, filter: "blur(2px)", y: 2 }}
      animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
      transition={pickTransition(reduced, motionTokens.spring.snappy)}
      className={`inline-block tabular-nums ${className ?? ""}`}
    >
      {text}
    </motion.span>
  );
}
