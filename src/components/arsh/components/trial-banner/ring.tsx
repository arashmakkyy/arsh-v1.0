import { motion, useReducedMotion } from "motion/react";
import { Check, Lock } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { TrialStatus } from "./types";

const TONE: Record<TrialStatus, string> = {
  active: "var(--accent)",
  warning: "var(--tone-amber)",
  expired: "var(--border-strong)",
  upgraded: "var(--tone-green)",
};

/** Countdown ring: arc length is daysLeft / trialDays, starting at the top. */
export function TrialRing({
  size,
  daysLeft,
  trialDays,
  status,
  showDays = true,
}: {
  size: number;
  daysLeft: number;
  trialDays: number;
  status: TrialStatus;
  showDays?: boolean;
}) {
  const reduced = useReducedMotion();
  const stroke = size >= 40 ? 3 : size >= 28 ? 2.5 : 2;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const fraction =
    status === "upgraded" ? 1 : Math.min(1, Math.max(0, daysLeft / Math.max(1, trialDays)));
  const center = size / 2;
  return (
    <span
      aria-hidden="true"
      className="relative inline-grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={center}
          cy={center}
          r={r}
          fill="none"
          stroke="var(--border)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={center}
          cy={center}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={false}
          animate={{ strokeDashoffset: c * (1 - fraction), stroke: TONE[status] }}
          transition={pickTransition(reduced, {
            duration: 0.24,
            ease: motionTokens.ease.standard,
          })}
        />
      </svg>
      {showDays && (
        <span className="absolute inset-0 grid place-items-center text-foreground">
          {status === "upgraded" ? (
            <Check size={size >= 40 ? 16 : 13} className="text-[var(--tone-green)]" />
          ) : status === "expired" ? (
            <Lock size={size >= 40 ? 13 : 11} className="text-text-muted" />
          ) : (
            <span className="text-[12px] font-medium leading-none tabular-nums">{daysLeft}</span>
          )}
        </span>
      )}
    </span>
  );
}
