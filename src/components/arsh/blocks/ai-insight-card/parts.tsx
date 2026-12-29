import { motion, useReducedMotion } from "motion/react";
import { Sparkles } from "lucide-react";
import { signedMoneyK, type InsightDriver } from "./types";

/** Circled trend arrow used for driver ranks and chart annotations. */
export function TrendArrow({ up, size = 14 }: { up: boolean; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="rtl:-scale-x-100"
    >
      {up ? (
        <path d="M9 6.65C9 6.65 15.94 6.11 16.92 7.08C17.89 8.06 17.35 15 17.35 15M16.5 7.5L6.5 17.5" />
      ) : (
        <path d="M9 17.35C9 17.35 15.94 17.89 16.92 16.92C17.89 15.94 17.35 9 17.35 9M16.5 16.5L6.5 6.5" />
      )}
    </svg>
  );
}

export function RankBadge({
  delta,
  active,
  raised,
}: {
  delta: number;
  active?: boolean;
  raised?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-[18px] shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
        raised ? "bg-surface" : "bg-transparent"
      } ${
        active
          ? "border-[color-mix(in_oklab,var(--accent)_45%,var(--border))] text-accent"
          : "border-border text-secondary"
      }`}
    >
      <TrendArrow up={delta >= 0} />
    </span>
  );
}

export function DeltaPill({
  children,
  good,
  pad = "px-1.5",
}: {
  children: string;
  good: boolean;
  pad?: string;
}) {
  const tone = good ? "var(--tone-green)" : "var(--danger)";
  return (
    <span
      dir="ltr"
      className={`inline-flex h-[22px] shrink-0 items-center rounded-full border py-0.5 text-xs leading-4 font-medium whitespace-nowrap tabular-nums ${pad}`}
      style={{
        color: tone,
        backgroundColor: `color-mix(in oklab, ${tone} 7%, var(--surface))`,
        borderColor: `color-mix(in oklab, ${tone} 20%, var(--surface))`,
      }}
    >
      {children}
    </span>
  );
}

const SKELETON_WIDTHS = [232, 180, 202];

export function DriverRow({
  driver,
  share,
  state,
  index,
  lowerIsBetter,
}: {
  driver: InsightDriver;
  share: number;
  state: "skeleton" | "active" | "read" | "unread";
  index: number;
  lowerIsBetter?: boolean;
}) {
  const reduced = useReducedMotion();
  const good = lowerIsBetter ? driver.delta <= 0 : driver.delta >= 0;
  const revealed = state === "active" || state === "read";
  return (
    <li
      aria-hidden={state === "unread" || state === "skeleton" ? true : undefined}
      className={`flex h-9 items-center gap-3 rounded-lg px-1 transition-colors duration-300 ${
        state === "active"
          ? "bg-[color-mix(in_oklab,var(--accent)_6%,transparent)]"
          : "bg-transparent"
      }`}
    >
      <RankBadge delta={driver.delta} active={state === "active"} />
      {state === "skeleton" ? (
        <>
          <span className="min-w-0 flex-1">
            <span
              className="block h-2.5 max-w-full animate-pulse rounded-full bg-surface-muted"
              style={{ width: SKELETON_WIDTHS[index % SKELETON_WIDTHS.length] }}
            />
          </span>
          <span className="h-2.5 w-24 shrink-0 animate-pulse rounded-full bg-surface-muted @max-[460px]:hidden" />
        </>
      ) : (
        <>
          <span
            className={`min-w-0 flex-1 truncate transition-opacity duration-200 ${
              revealed ? "opacity-100" : "opacity-0"
            }`}
          >
            <bdi>{driver.label}</bdi>
          </span>
          <span
            aria-hidden="true"
            className={`h-1.5 w-24 shrink-0 overflow-hidden rounded-[3px] bg-surface-muted transition-opacity duration-200 @max-[460px]:hidden ${
              revealed ? "opacity-100" : "opacity-0"
            }`}
          >
            <motion.span
              className="block h-full rounded-[3px] bg-accent"
              initial={false}
              animate={{ width: revealed ? `${Math.max(share * 100, 4)}%` : "0%" }}
              transition={
                reduced ? { duration: 0 } : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
              }
            />
          </span>
          <span
            className={`transition-opacity duration-200 ${revealed ? "opacity-100" : "opacity-0"}`}
          >
            <DeltaPill good={good}>{signedMoneyK(driver.delta)}</DeltaPill>
          </span>
        </>
      )}
    </li>
  );
}

export function ThinkingLine({ label }: { label: string }) {
  const reduced = useReducedMotion();
  return (
    <span className="flex items-center gap-2 text-secondary">
      <Sparkles size={14} aria-hidden="true" className="shrink-0 text-accent" />
      <motion.span
        className="bg-[linear-gradient(100deg,var(--text-secondary)_40%,var(--foreground)_50%,var(--text-secondary)_60%)] bg-[length:200%_100%] bg-clip-text text-transparent"
        animate={reduced ? undefined : { backgroundPosition: ["120% 0", "-80% 0"] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
      >
        {label}
      </motion.span>
    </span>
  );
}
