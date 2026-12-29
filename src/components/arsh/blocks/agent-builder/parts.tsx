import { useId } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, CircleAlert, LoaderCircle } from "lucide-react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import type { AgentBuilderMode } from "./types";

const TINT_HUES = [255, 292, 182, 68];

/** Glossy agent mark; tint 1–4 picks the hue family. */
export function AgentOrb({ tint = 1, size = 24 }: { tint?: number; size?: number }) {
  const id = useId().replace(/:/g, "");
  const hue = TINT_HUES[(Math.min(4, Math.max(1, tint)) - 1)] ?? 255;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <defs>
        <radialGradient id={`${id}-body`} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor={`oklch(0.92 0.05 ${hue})`} />
          <stop offset="45%" stopColor={`oklch(0.76 0.11 ${hue})`} />
          <stop offset="100%" stopColor={`oklch(0.58 0.14 ${hue + 18})`} />
        </radialGradient>
        <radialGradient id={`${id}-pool`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={`oklch(0.84 0.09 ${hue + 55} / 0.85)`} />
          <stop offset="100%" stopColor={`oklch(0.84 0.09 ${hue + 55} / 0)`} />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="11" fill={`url(#${id}-body)`} />
      <ellipse cx="16.5" cy="16" rx="7" ry="5.5" fill={`url(#${id}-pool)`} />
      <ellipse cx="8.2" cy="6.8" rx="4.6" ry="3" fill="oklch(1 0 0 / 0.75)" transform="rotate(-24 8.2 6.8)" />
      <circle cx="12" cy="12" r="11" fill="none" stroke={`oklch(0.4 0.1 ${hue} / 0.35)`} strokeWidth="0.75" />
    </svg>
  );
}

export function Segmented({
  mode,
  onChange,
  labels,
}: {
  mode: AgentBuilderMode;
  onChange: (mode: AgentBuilderMode) => void;
  labels: { configure: string; test: string };
}) {
  const reduced = useReducedMotion();
  const options: Array<{ value: AgentBuilderMode; label: string }> = [
    { value: "configure", label: labels.configure },
    { value: "test", label: labels.test },
  ];
  return (
    <div
      role="tablist"
      aria-label="View"
      className="flex shrink-0 items-center rounded-[14px] bg-surface-muted p-[3px]"
      onKeyDown={e => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        const next = mode === "configure" ? "test" : "configure";
        onChange(next);
        const root = e.currentTarget;
        requestAnimationFrame(() =>
          root.querySelector<HTMLButtonElement>(`[data-mode="${next}"]`)?.focus(),
        );
      }}
    >
      {options.map(option => {
        const active = mode === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            data-mode={option.value}
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative h-[30px] cursor-pointer rounded-[11px] px-3 text-[13px] leading-5 font-medium whitespace-nowrap outline-none",
              "focus-visible:ring-2 focus-visible:ring-accent/50 @max-[480px]:px-[7px] @max-[480px]:text-xs",
              active ? "text-accent" : "text-muted hover:text-secondary",
            )}
          >
            {active && (
              <motion.span
                layoutId="agent-builder-seg"
                className="absolute inset-0 rounded-[11px] border border-accent/25 bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))]"
                transition={pickTransition(reduced, motionTokens.spring.responsive)}
              />
            )}
            <span className="relative">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ToolSwitch({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  const reduced = useReducedMotion();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="flex h-[38px] w-[42px] shrink-0 cursor-pointer items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
    >
      <span
        className={cn(
          "flex h-6 w-[42px] items-center rounded-full p-[3px] transition-colors duration-200",
          checked
            ? "bg-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)]"
            : "bg-control-track",
        )}
      >
        <motion.span
          layout
          className={cn(
            "h-[18px] w-[18px] rounded-full bg-control-thumb shadow-resting",
            checked && "ms-auto",
          )}
          transition={pickTransition(reduced, motionTokens.spring.snappy)}
        />
      </span>
    </button>
  );
}

export type PublishState = "published" | "unsaved" | "publishing" | "failed";

export function StatusPill({
  state,
  labels,
}: {
  state: PublishState;
  labels: { published: string; unsaved: string; publishing: string; publishFailed: string };
}) {
  const reduced = useReducedMotion();
  const config = {
    published: {
      text: labels.published,
      cls: "border-success/25 bg-success/10 text-success",
      icon: <Check size={12} aria-hidden="true" />,
    },
    unsaved: {
      text: labels.unsaved,
      cls: "border-warning/30 bg-warning/10 text-warning",
      icon: <LoaderCircle size={12} aria-hidden="true" className="rotate-45" />,
    },
    publishing: {
      text: labels.publishing,
      cls: "border-border bg-surface-muted text-secondary",
      icon: <LoaderCircle size={12} aria-hidden="true" className="animate-spin" />,
    },
    failed: {
      text: labels.publishFailed,
      cls: "border-danger/30 bg-danger/10 text-danger",
      icon: <CircleAlert size={12} aria-hidden="true" />,
    },
  }[state];
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center gap-1.5 rounded-full border px-2.5 text-xs leading-4 font-medium whitespace-nowrap",
        config.cls,
      )}
    >
      {config.icon}
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={config.text}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -2 }}
          transition={{ duration: 0.16 }}
        >
          {config.text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Single crossfade with a 2px rise for swapping text. */
export function SwapText({ text, className }: { text: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span className={cn("relative inline-block", className)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={text}
          className="inline-block"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -2 }}
          transition={{ duration: 0.16 }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function ShimmerText({ text }: { text: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      className="bg-[linear-gradient(100deg,var(--text-muted)_35%,var(--foreground)_50%,var(--text-muted)_65%)] bg-[length:220%_100%] bg-clip-text text-transparent"
      animate={reduced ? undefined : { backgroundPosition: ["120% 0", "-120% 0"] }}
      transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
    >
      {text}
    </motion.span>
  );
}
