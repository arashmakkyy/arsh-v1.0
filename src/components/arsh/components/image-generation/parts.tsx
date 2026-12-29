import { useRef, type ReactNode } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

export const ACCENT_BG =
  "bg-[var(--accent)] dark:bg-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)]";
export const ACCENT_TEXT =
  "text-[var(--accent)] dark:text-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)]";

export function Pill({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex h-[26px] items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[color-mix(in_oklab,var(--surface)_92%,transparent)] px-2.5 text-xs font-medium whitespace-nowrap text-[var(--text-secondary)] backdrop-blur-md ${className}`}
    >
      {children}
    </span>
  );
}

const RING = [0, 1, 2, 5, 8, 7, 6, 3];

export function DotSpinner({ reduced }: { reduced: boolean }) {
  return (
    <span className="grid grid-cols-3 gap-[2px]" aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => {
        const order = RING.indexOf(i);
        return (
          <motion.span
            key={i}
            className={`size-[3px] rounded-full ${ACCENT_BG}`}
            animate={reduced || order < 0 ? { opacity: order < 0 ? 0.25 : 0.7 } : { opacity: [0.2, 1, 0.2] }}
            transition={
              reduced || order < 0
                ? { duration: 0 }
                : { duration: 0.9, repeat: Infinity, delay: order * 0.1, ease: "easeInOut" }
            }
          />
        );
      })}
    </span>
  );
}

/** Stacked labels crossfading in one cell so the button never changes width. */
export function StableLabel({
  options,
  active,
  reduced,
}: {
  options: string[];
  active: string;
  reduced: boolean;
}) {
  return (
    <span className="grid">
      {options.map((option) => (
        <motion.span
          key={option}
          aria-hidden={option !== active}
          className="col-start-1 row-start-1 whitespace-nowrap"
          animate={{ opacity: option === active ? 1 : 0 }}
          transition={pickTransition(reduced, { duration: motionTokens.duration.fast })}
        >
          {option}
        </motion.span>
      ))}
    </span>
  );
}

export function ActionButton({
  icon,
  label,
  options,
  disabled,
  reduced,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  options?: string[];
  disabled?: boolean;
  reduced: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-[var(--text-secondary)] transition-colors outline-none hover:text-[var(--foreground)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-[15px]"
    >
      {icon}
      <span className="@max-[500px]:hidden">
        <StableLabel options={options ?? [label]} active={label} reduced={reduced} />
      </span>
    </button>
  );
}

interface ChipGroupProps<T extends string> {
  label: string;
  value: T;
  onChange: (value: T) => void;
  children: (helpers: {
    register: (id: T) => (el: HTMLButtonElement | null) => void;
    tabIndex: (id: T) => number;
    onKeyDown: (id: T) => (e: React.KeyboardEvent) => void;
  }) => ReactNode;
  ids: T[];
}

/** Radio group with a roving tab stop; arrows select and move focus. */
export function ChipGroup<T extends string>({ label, value, onChange, children, ids }: ChipGroupProps<T>) {
  const refs = useRef(new Map<T, HTMLButtonElement>());
  const move = (from: T, dir: 1 | -1) => {
    const i = ids.indexOf(from);
    const next = ids[(i + dir + ids.length) % ids.length]!;
    onChange(next);
    refs.current.get(next)?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} className="flex items-center gap-0.5">
      {children({
        register: (id) => (el) => {
          if (el) refs.current.set(id, el);
          else refs.current.delete(id);
        },
        tabIndex: (id) => (id === value ? 0 : -1),
        onKeyDown: (id) => (e) => {
          const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
          if (e.key === "ArrowRight") move(id, rtl ? -1 : 1);
          else if (e.key === "ArrowLeft") move(id, rtl ? 1 : -1);
          else if (e.key === "Home") move(ids[1] ?? id, -1);
          else if (e.key === "End") move(ids[ids.length - 2] ?? id, 1);
          else return;
          e.preventDefault();
        },
      })}
    </div>
  );
}

export function Chip({
  selected,
  tooltip,
  reduced,
  children,
  ref,
  ...props
}: {
  selected: boolean;
  tooltip?: string;
  reduced: boolean;
  children: ReactNode;
  ref?: React.Ref<HTMLButtonElement>;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const button = (
    <button
      ref={ref}
      type="button"
      role="radio"
      aria-checked={selected}
      {...props}
      className={`flex h-[30px] shrink-0 items-center rounded-full text-xs font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
        selected
          ? `bg-[color-mix(in_oklab,var(--accent)_9%,var(--surface))] ${ACCENT_TEXT}`
          : "text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
      } ${props.className ?? ""}`}
    >
      {children}
    </button>
  );
  if (!tooltip || selected) return button;
  return (
    <Tooltip.Root delayDuration={350}>
      <Tooltip.Trigger asChild>{button}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="top"
          sideOffset={6}
          className="z-50 rounded-lg bg-[var(--foreground)] px-2 py-1 text-xs font-medium text-[var(--background)] shadow-[var(--shadow-floating)]"
        >
          {tooltip}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export function AspectGlyph({ width, height }: { width: number; height: number }) {
  const ratio = width / height;
  const w = ratio >= 1 ? 15 : Math.max(9, 15 * ratio);
  const h = ratio >= 1 ? Math.max(9, 15 / ratio) : 15;
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true" className="shrink-0">
      <rect
        x={(15 - w) / 2 + 0.75}
        y={(15 - h) / 2 + 0.75}
        width={w - 1.5}
        height={h - 1.5}
        rx="2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}
