import * as Switch from "@radix-ui/react-switch";
import { Check, CircleAlert, LoaderCircle } from "lucide-react";
import { motion } from "motion/react";
import type { KeyboardEvent, ReactNode } from "react";
import { cn } from "./cn";
import { Shimmer } from "./panel";
import { fill, type AiFeatureLaunchLabels, type LaunchStep } from "./types";

export const ACCENT_FILL =
  "bg-accent dark:bg-[oklch(from_var(--accent)_max(l,min(calc(l+0.08),0.63))_c_h)]";
export const ACCENT_TEXT =
  "text-accent dark:text-[oklch(from_var(--accent)_max(l,min(calc(l+0.08),0.63))_c_h)]";

export function Dots({
  steps,
  active,
  progress,
  labels,
  onSelect,
}: {
  steps: LaunchStep[];
  active: number;
  /** 0..1 loop progress; 1 when autoplay is stopped. */
  progress: number;
  labels: AiFeatureLaunchLabels;
  onSelect: (index: number, focus?: boolean) => void;
}) {
  const onKeyDown = (e: KeyboardEvent) => {
    const last = steps.length - 1;
    let next: number | null = null;
    if (e.key === "ArrowRight") next = Math.min(last, active + 1);
    else if (e.key === "ArrowLeft") next = Math.max(0, active - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    if (next === null) return;
    e.preventDefault();
    onSelect(next, true);
  };
  return (
    <div
      className="absolute inset-x-0 bottom-2 flex justify-center"
      onKeyDown={onKeyDown}
      role="group"
      aria-label={steps[active]?.title}
    >
      {steps.map((step, i) => {
        const isActive = i === active;
        return (
          <button
            key={step.id}
            type="button"
            data-dot={i}
            tabIndex={isActive ? 0 : -1}
            aria-current={isActive ? "step" : undefined}
            aria-label={fill(labels.stepOf, { step: i + 1, total: steps.length, title: step.title })}
            onClick={() => onSelect(i)}
            className="flex h-6 cursor-pointer items-center px-[3px] outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
          >
            <motion.span
              aria-hidden
              className={cn(
                "relative block h-1.5 overflow-hidden rounded-full",
                isActive ? "bg-control-track" : "bg-border-strong/70",
              )}
              animate={{ width: isActive ? 20 : 6 }}
              transition={{ type: "spring", duration: 0.24, bounce: 0 }}
            >
              {isActive && (
                <span
                  className={cn("absolute inset-y-0 start-0 rounded-full", ACCENT_FILL)}
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
              )}
            </motion.span>
          </button>
        );
      })}
    </div>
  );
}

export type NoteState =
  | { kind: "admin" }
  | { kind: "saving"; enabled: boolean }
  | { kind: "saved"; enabled: boolean; simulated: boolean }
  | { kind: "error" };

export function EnableRow({
  id,
  label,
  note,
  memberCount,
  canManage,
  checked,
  labels,
  onToggle,
}: {
  id: string;
  label: string;
  note: NoteState;
  memberCount: number;
  canManage: boolean;
  checked: boolean;
  labels: AiFeatureLaunchLabels;
  onToggle: (next: boolean) => void;
}) {
  const noteId = `${id}-note`;
  return (
    <div>
      <div className="flex h-8 items-center justify-between gap-4">
        <label htmlFor={id} className="min-w-0 truncate font-medium">
          {label}
        </label>
        <Switch.Root
          id={id}
          checked={checked}
          disabled={!canManage}
          aria-describedby={noteId}
          onCheckedChange={onToggle}
          className="relative h-8 w-[42px] shrink-0 rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span
            aria-hidden
            className={cn(
              "absolute inset-x-0 top-1 h-6 rounded-full p-[3px] transition-colors duration-200",
              checked ? ACCENT_FILL : "bg-control-track",
            )}
          >
            <Switch.Thumb
              className={cn(
                "block size-[18px] rounded-full bg-control-thumb shadow-[0_0_0_0.5px_oklch(0_0_0/0.07),0_1px_2px_oklch(0_0_0/0.14),0_2px_6px_oklch(0_0_0/0.06)] transition-transform duration-200",
                checked ? "translate-x-[18px] rtl:-translate-x-[18px]" : "translate-x-0",
              )}
            />
          </span>
        </Switch.Root>
      </div>
      <p id={noteId} className="flex min-h-[18px] items-center gap-1.5 @max-[440px]:min-h-9 text-xs leading-[18px] text-muted">
        {note.kind === "admin" &&
          fill(canManage ? labels.adminsOnly : labels.onlyAdmins, { count: memberCount })}
        {note.kind === "saving" && (
          <Shimmer>
            {fill(note.enabled ? labels.turningOn : labels.turningOff, { count: memberCount })}
          </Shimmer>
        )}
        {note.kind === "saved" && (
          <>
            <Check className="size-3.5 shrink-0 text-success" aria-hidden />
            <span>
              {fill(note.enabled ? labels.onForAll : labels.offForAll, { count: memberCount })}
              {note.simulated ? `. ${labels.simulatedSaved}` : ""}
            </span>
          </>
        )}
        {note.kind === "error" && (
          <>
            <CircleAlert className="size-3.5 shrink-0 text-danger" aria-hidden />
            <span>{labels.saveError}</span>
          </>
        )}
      </p>
    </div>
  );
}

export function Footer({
  modelLine,
  tryLabel,
  learnMoreLabel,
  trying,
  onTry,
  onLearnMore,
}: {
  modelLine: ReactNode;
  tryLabel: string;
  learnMoreLabel: string;
  trying: boolean;
  onTry: () => void;
  onLearnMore: () => void;
}) {
  return (
    <div className="mt-[14px] flex items-center gap-3 @max-[440px]:flex-col @max-[440px]:items-stretch">
      <p className="me-auto flex min-w-0 items-center gap-1.5 text-xs leading-[18px] text-muted @max-[440px]:order-2 @max-[440px]:mx-auto @max-[440px]:me-auto">
        {modelLine}
      </p>
      <div className="flex gap-2 @max-[440px]:order-1 @max-[440px]:w-full">
        <button
          type="button"
          onClick={onLearnMore}
          className="h-[38px] cursor-pointer rounded-[14px] border border-border bg-surface px-4 text-[13px] font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent @max-[440px]:flex-1"
        >
          {learnMoreLabel}
        </button>
        <button
          type="button"
          onClick={onTry}
          disabled={trying}
          className={cn(
            "flex h-[38px] cursor-pointer items-center justify-center gap-2 rounded-[14px] px-4 text-[13px] font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait @max-[440px]:flex-1",
            ACCENT_FILL,
          )}
        >
          {trying && <LoaderCircle className="size-3.5 animate-spin" aria-hidden />}
          {tryLabel}
        </button>
      </div>
    </div>
  );
}
