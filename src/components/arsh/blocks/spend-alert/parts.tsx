import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "./cn";
import type { Tone } from "./logic";
import { motionTokens, pickTransition } from "./motion";

/** Reference meta tone sits between the secondary and muted foundation tokens. */
export const META = "text-[color:color-mix(in_oklab,var(--text-secondary)_50%,var(--text-muted))]";
export const ELLIPSIS = "min-w-0 overflow-hidden text-ellipsis whitespace-nowrap";
export const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]";

export function Switch({
  checked,
  label,
  labelledBy,
  onToggle,
}: {
  checked: boolean;
  label?: string;
  labelledBy?: string;
  onToggle: () => void;
}) {
  const reduced = useReducedMotion();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-labelledby={labelledBy}
      dir="ltr"
      onClick={onToggle}
      className={cn("flex h-[38px] w-[42px] shrink-0 cursor-pointer items-center rounded-full", FOCUS)}
    >
      <span className="relative flex h-6 w-[42px] items-center rounded-full bg-control-track p-[3px]">
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-(--sa-accent)"
          initial={false}
          animate={{ scaleX: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
          style={{ originX: 0 }}
          transition={pickTransition(reduced, motionTokens.spring.snappy)}
        />
        <motion.span
          aria-hidden="true"
          className="relative h-[18px] w-[18px] rounded-full bg-control-thumb shadow-(--control-thumb-shadow)"
          initial={false}
          animate={{ x: checked ? 18 : 0 }}
          transition={pickTransition(reduced, motionTokens.spring.snappy)}
        />
      </span>
    </button>
  );
}

const TONE_BADGE: Record<Tone, string> = {
  success:
    "text-tone-green bg-[color-mix(in_oklab,var(--tone-green)_8%,var(--surface))] border-[color-mix(in_oklab,var(--tone-green)_18%,var(--surface))]",
  warning:
    "text-tone-amber bg-[color-mix(in_oklab,var(--tone-amber)_10%,var(--surface))] border-[color-mix(in_oklab,var(--tone-amber)_22%,var(--surface))]",
  danger:
    "text-tone-rose bg-[color-mix(in_oklab,var(--tone-rose)_8%,var(--surface))] border-[color-mix(in_oklab,var(--tone-rose)_18%,var(--surface))]",
};

export function ToneIcon({ tone, size = 14 }: { tone: Tone; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (tone === "success")
    return (
      <svg {...common}>
        <path d="M5 14L8.5 17.5L19 6.5" />
      </svg>
    );
  if (tone === "warning")
    return (
      <svg {...common}>
        <path d="M12 3.5 21.5 20h-19L12 3.5Z" />
        <path d="M12 10v4.2" />
        <path d="M12 17.2h.01" />
      </svg>
    );
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5" />
      <path d="M12 16.4h.01" />
    </svg>
  );
}

export function StatusBadge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[12px] leading-4 font-medium",
        TONE_BADGE[tone],
      )}
    >
      <ToneIcon tone={tone} />
      <span className={ELLIPSIS}>{children}</span>
    </span>
  );
}

export function MailIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0 text-secondary"
    >
      <path d="M21.5 7.99976L14.0518 11.5596C12.747 12.1468 11.253 12.1468 9.94818 11.5596L2.5 7.99976" />
      <path d="M9 4H15C18.2998 4 19.9497 4 20.9749 5.02513C22 6.05025 22 7.70017 22 11V13C22 16.2998 22 17.9497 20.9749 18.9749C19.9497 20 18.2998 20 15 20H9C5.70017 20 4.05025 20 3.02513 18.9749C2 17.9497 2 16.2998 2 13V11C2 7.70017 2 6.05025 3.02513 5.02513C4.05025 4 5.70017 4 9 4Z" />
    </svg>
  );
}

export function AppAvatar({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[color-mix(in_oklab,var(--sa-accent)_10%,var(--surface))] text-(--sa-accent) dark:text-[oklch(from_var(--accent)_calc(l+0.17)_c_h)]", className)}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="round"
      >
        <path d="M9 48V29a23 23 0 0 1 46 0v19M20 48V31a12 12 0 0 1 24 0v17M32 38v10" />
      </svg>
    </span>
  );
}

/** Crossfading single-line text; the grid cell keeps the row height stable. */
export function FadeLine({ text, className }: { text: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span className={cn("grid", className)}>
      <motion.span
        key={text}
        initial={{ opacity: reduced ? 1 : 0 }}
        animate={{ opacity: 1 }}
        transition={pickTransition(reduced, { duration: 0.18, ease: motionTokens.ease.standard })}
        className={cn("col-start-1 row-start-1 flex items-center gap-1.5", ELLIPSIS)}
      >
        <bdi dir="auto" className={ELLIPSIS}>
          {text}
        </bdi>
      </motion.span>
    </span>
  );
}
