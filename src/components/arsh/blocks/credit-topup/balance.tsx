import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, TriangleAlert } from "lucide-react";
import { cn } from "./cn";
import { RollingNumber, formatCredits } from "./rolling";
import type { CreditTopupLabels, CreditUsageDay } from "./types";

export const ACCENT_BG =
  "bg-accent dark:bg-[oklch(from_var(--accent)_max(l,min(calc(l+0.08),0.63))_c_h)]";
export const ACCENT_TEXT =
  "text-accent dark:text-[oklch(from_var(--accent)_max(l,min(calc(l+0.08),0.63))_c_h)]";

function dayLabel(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

export function BalanceSection({
  balance,
  usage,
  average,
  daysLeft,
  low,
  labels,
}: {
  balance: number;
  usage: CreditUsageDay[];
  average: number;
  daysLeft: number;
  low: boolean;
  labels: CreditTopupLabels;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...usage.map((d) => d.credits), 1);
  const hovered = hover !== null ? usage[hover] : undefined;
  return (
    <div className="flex justify-between gap-4 px-6 pt-6 pb-4 @max-[450px]:flex-col @max-[450px]:gap-0 @max-[450px]:p-4">
      <div className="flex flex-col gap-1">
        <div className="flex h-[22px] items-center gap-2">
          <span className="text-xs leading-[16.8px] text-muted">{labels.balance}</span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={low ? "low" : "ok"}
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              transition={{ duration: 0.16 }}
              className={cn(
                "inline-flex h-[22px] items-center gap-1 rounded-full border px-2 py-[2px] text-xs leading-4 font-medium",
                low
                  ? "border-[color-mix(in_oklab,var(--warning)_22%,transparent)] bg-[color-mix(in_oklab,var(--warning)_8%,transparent)] text-[var(--warning)]"
                  : "border-[color-mix(in_oklab,var(--success)_22%,transparent)] bg-[color-mix(in_oklab,var(--success)_8%,transparent)] text-[var(--success)]",
              )}
            >
              {low ? (
                <TriangleAlert size={16} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Check size={16} strokeWidth={1.5} aria-hidden="true" />
              )}
              <bdi>{low ? labels.runningLow : labels.healthy}</bdi>
            </motion.span>
          </AnimatePresence>
        </div>
        <div className="flex h-6 items-baseline gap-2">
          <RollingNumber
            text={formatCredits(balance)}
            duration={0.9}
            laps
            widthEm={0.63}
            className="text-xl leading-6 font-medium tracking-[-0.4px] text-foreground"
          />
          <span className="text-[13px] leading-[18.2px] text-muted">{labels.credits}</span>
        </div>
        <p className="text-xs leading-[16.8px] text-muted">
          <bdi dir="ltr">
            About {daysLeft} {daysLeft === 1 ? "day" : "days"} left at {formatCredits(average)} a day
          </bdi>
        </p>
      </div>
      <div className="flex w-[140px] shrink-0 flex-col gap-2 pt-[2px] @max-[450px]:w-full @max-[450px]:flex-row @max-[450px]:items-end @max-[450px]:pt-0">
        <div
          role="img"
          aria-label={`Daily usage, last ${usage.length} days. Average ${formatCredits(average)} credits a day.`}
          className="flex h-11 items-end gap-1 @max-[450px]:flex-1 @max-[450px]:justify-between"
          onMouseLeave={() => setHover(null)}
        >
          {usage.map((day, i) => (
            <span
              key={day.date}
              aria-hidden="true"
              onMouseEnter={() => setHover(i)}
              className={cn(
                "w-[6px] shrink-0 rounded-[2px] transition-colors duration-100",
                i === usage.length - 1
                  ? ACCENT_BG
                  : hover === i
                    ? "bg-foreground"
                    : "bg-[color-mix(in_oklab,var(--text-muted)_38%,transparent)]",
              )}
              style={{ height: `${Math.max(3, (day.credits / max) * 44)}px` }}
            />
          ))}
        </div>
        <span className="text-end text-xs leading-[16.8px] whitespace-nowrap text-muted" dir="ltr">
          {hovered ? `${dayLabel(hovered.date)}: ${formatCredits(hovered.credits)}` : labels.lastDays}
        </span>
      </div>
    </div>
  );
}
