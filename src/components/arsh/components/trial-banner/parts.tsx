import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { AlarmClock, X } from "lucide-react";
import type { TrialBannerLabels, TrialSnoozeOption } from "./types";

export const btnBase =
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[13px] border text-[13px] font-medium leading-[18.85px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:pointer-events-none disabled:opacity-60";
export const btnGhost = `${btnBase} border-transparent text-secondary hover:bg-surface-muted`;
export const btnPrimary = `${btnBase} border-accent bg-accent text-white hover:bg-accent-strong`;

export function IconButtons({
  labels,
  warnAt,
  snoozable,
  dismissible,
  onSnooze,
  onDismiss,
  divider = false,
}: {
  labels: TrialBannerLabels;
  warnAt: number;
  snoozable: boolean;
  dismissible: boolean;
  onSnooze: (option: TrialSnoozeOption) => void;
  onDismiss: () => void;
  divider?: boolean;
}) {
  const options: Array<{ option: TrialSnoozeOption; label: string }> = [
    { option: "tomorrow", label: labels.remindTomorrow },
    { option: "three-days", label: labels.remindThreeDays },
    { option: "warning", label: labels.remindWarning.replace("{days}", String(warnAt)) },
  ];
  return (
    <span
      className={`flex shrink-0 items-center ${divider ? "border-s border-border-subtle ps-1" : ""}`}
    >
      {snoozable && (
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button type="button" aria-label={labels.snooze} className={`${btnGhost} h-8 w-8 px-0`}>
              <AlarmClock size={16} />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={6}
              collisionPadding={12}
              className="z-50 min-w-56 rounded-[20px] border border-border bg-surface p-1 text-foreground shadow-[0_16px_36px_-10px_rgb(0_0_0/0.16),0_2px_6px_rgb(0_0_0/0.05)]"
            >
              {options.map(({ option, label }) => (
                <DropdownMenu.Item
                  key={option}
                  onSelect={() => onSnooze(option)}
                  className="flex h-9 cursor-pointer items-center gap-2 rounded-2xl px-3 text-[13px] leading-[18.85px] outline-none data-[highlighted]:bg-surface-muted"
                >
                  <AlarmClock size={14} className="shrink-0 text-muted" />
                  {label}
                </DropdownMenu.Item>
              ))}
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      )}
      {dismissible && (
        <button
          type="button"
          aria-label={labels.dismiss}
          onClick={onDismiss}
          className={`${btnGhost} h-8 w-8 px-0`}
        >
          <X size={16} />
        </button>
      )}
    </span>
  );
}

/** Crossfade swap: new copy rises 2px over 160ms; instant under reduced motion. */
export function Swap({ id, children }: { id: string; children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      key={id}
      className="block min-w-0"
      initial={reduced ? false : { opacity: 0, y: 2 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : 0.16, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.span>
  );
}
