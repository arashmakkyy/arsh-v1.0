import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

export type StatusTone = "neutral" | "success" | "warning" | "danger" | "info" | "accent";

export interface StatusBadgeProps {
  label: string;
  tone?: StatusTone;
  dot?: boolean;
  icon?: ReactNode;
  className?: string;
}

const TONE_STYLES: Record<StatusTone, { container: string; dot: string }> = {
  neutral: {
    container: "border-border bg-surface-muted text-secondary",
    dot: "bg-muted",
  },
  success: {
    container: "border-[color-mix(in_oklab,var(--success)_28%,transparent)] bg-[color-mix(in_oklab,var(--success)_10%,transparent)] text-success",
    dot: "bg-success",
  },
  warning: {
    container: "border-[color-mix(in_oklab,var(--warning)_28%,transparent)] bg-[color-mix(in_oklab,var(--warning)_10%,transparent)] text-warning",
    dot: "bg-warning",
  },
  danger: {
    container: "border-[color-mix(in_oklab,var(--danger)_28%,transparent)] bg-[color-mix(in_oklab,var(--danger)_10%,transparent)] text-danger",
    dot: "bg-danger",
  },
  info: {
    container: "border-[color-mix(in_oklab,var(--info)_28%,transparent)] bg-[color-mix(in_oklab,var(--info)_10%,transparent)] text-info",
    dot: "bg-info",
  },
  accent: {
    container: "border-[color-mix(in_oklab,var(--accent)_28%,transparent)] bg-accent-subtle text-accent",
    dot: "bg-accent",
  },
};

export function StatusBadge({
  label,
  tone = "neutral",
  dot = true,
  icon,
  className = "",
}: StatusBadgeProps) {
  const reduced = useReducedMotion();
  const styles = TONE_STYLES[tone];

  return (
    <motion.span
      layout={!reduced}
      transition={pickTransition(reduced, motionTokens.spring.snappy, motionTokens.reduced.instant)}
      className={[
        "inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-0.5 text-xs font-medium leading-body whitespace-nowrap",
        styles.container,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {icon ? (
        <span className="inline-flex size-3.5 items-center justify-center" aria-hidden="true">
          {icon}
        </span>
      ) : dot ? (
        <span className={`size-1.5 shrink-0 rounded-pill ${styles.dot}`} aria-hidden="true" />
      ) : null}
      <span>{label}</span>
    </motion.span>
  );
}
