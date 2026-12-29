import { motion, useReducedMotion } from "motion/react";
import { ACCENT_FILL, cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import type { AvailabilityAttendee, AvailabilityDay, AvailabilitySlot } from "./types";

/**
 * Glossy token orb standing in for an attendee photo avatar. Lightness and
 * chroma are pinned via relative oklch from the tone tokens so the orbs stay
 * vivid saturated blue/green/blue in both themes (the raw tone tokens lighten
 * in dark mode and would wash out).
 */
const ORB_ART = [
  "radial-gradient(circle at 32% 20%, oklch(from var(--control-thumb) l c h / 0.95) 0 10%, transparent 34%), radial-gradient(circle at 50% 122%, oklch(from var(--tone-amber) 0.86 0.07 h) 0 22%, transparent 46%), radial-gradient(circle at 38% 34%, oklch(from var(--tone-sky) 0.72 0.14 h) 0%, oklch(from var(--tone-sky) 0.56 0.19 h) 52%, oklch(from var(--tone-sky) 0.42 0.17 h) 100%)",
  "radial-gradient(circle at 32% 20%, oklch(from var(--control-thumb) l c h / 0.9) 0 10%, transparent 34%), radial-gradient(circle at 80% 90%, oklch(from var(--tone-teal) 0.62 0.13 h) 0 32%, transparent 62%), radial-gradient(circle at 42% 38%, oklch(from var(--tone-green) 0.85 0.16 h) 0%, oklch(from var(--tone-green) 0.74 0.19 h) 46%, oklch(from var(--tone-teal) 0.58 0.13 h) 100%)",
  "radial-gradient(circle at 30% 20%, oklch(from var(--control-thumb) l c h / 0.95) 0 10%, transparent 34%), radial-gradient(circle at 14% 96%, oklch(from var(--tone-teal) 0.7 0.11 h) 0 24%, transparent 50%), radial-gradient(circle at 86% 42%, oklch(from var(--tone-sky) 0.44 0.2 h) 0 46%, transparent 78%), radial-gradient(circle at 34% 36%, oklch(from var(--tone-sky) 0.82 0.09 h) 0%, oklch(from var(--tone-sky) 0.6 0.17 h) 58%, oklch(from var(--tone-sky) 0.44 0.19 h) 100%)",
];

export function AttendeeOrb({ attendee, index }: { attendee: AvailabilityAttendee; index: number }) {
  return (
    <span
      role="img"
      aria-label={attendee.name}
      className="relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-surface-muted shadow-[0_0_0_2px_var(--surface)] @max-[560px]:shadow-[0_0_0_2px_var(--background)]"
      style={attendee.avatar ? undefined : { backgroundImage: ORB_ART[index % ORB_ART.length] }}
    >
      {attendee.avatar ?? (
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full shadow-[inset_0_1px_2px_oklch(from_var(--control-thumb)_l_c_h/0.65),inset_0_-3px_5px_oklch(from_var(--foreground)_l_c_h/0.28)]"
        />
      )}
    </span>
  );
}

export function AvailabilityMarks({ count, busyIndex }: { count: number; busyIndex: number | null }) {
  return (
    <span aria-hidden="true" className="flex shrink-0 items-center gap-[3px]">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          className={cn(
            "block h-3.5 w-1 rounded-[2px]",
            i === busyIndex ? "bg-border-strong/70" : "bg-success",
          )}
        />
      ))}
    </span>
  );
}

interface DayButtonProps {
  day: AvailabilityDay;
  selected: boolean;
  openCount: number;
  openSuffix: string;
  onSelect: () => void;
}

export function DayButton({ day, selected, openCount, openSuffix, onSelect }: DayButtonProps) {
  const reduce = useReducedMotion();
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "relative cursor-pointer rounded-lg border px-1 py-2 text-center outline-none transition-colors",
        "focus-visible:ring-2 focus-visible:ring-accent/50",
        selected
          ? "border-transparent text-white"
          : "border-border bg-transparent text-foreground hover:border-border-strong/70 hover:bg-surface-muted",
      )}
    >
      {selected ? (
        <motion.span
          layoutId="availability-day-pill"
          aria-hidden="true"
          className="absolute inset-0 rounded-lg"
          style={{ backgroundColor: ACCENT_FILL }}
          transition={pickTransition(reduce, motionTokens.spring.responsive)}
        />
      ) : null}
      <span className="relative flex flex-col items-center gap-[2px]">
        <bdi dir="ltr" className="text-xs leading-[17.4px]">{day.weekday}</bdi>
        <bdi dir="ltr" className="text-[15px] leading-5 font-medium">{day.dayOfMonth}</bdi>
        <bdi dir="ltr" className="text-xs leading-[17.4px] @max-[560px]:hidden">
          {openCount} {openSuffix}
        </bdi>
      </span>
    </button>
  );
}

interface SlotButtonProps {
  slot: AvailabilitySlot;
  status: string;
  selected: boolean;
  attendeeCount: number;
  onSelect: () => void;
}

export function SlotButton({ slot, status, selected, attendeeCount, onSelect }: SlotButtonProps) {
  const reduce = useReducedMotion();
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "relative flex h-10 w-full cursor-pointer items-center gap-3 rounded-lg border ps-3.5 pe-3 text-start outline-none transition-colors",
        "focus-visible:ring-2 focus-visible:ring-accent/50",
        selected
          ? "border-accent bg-[color-mix(in_oklab,var(--accent)_12%,transparent)] dark:bg-[color-mix(in_oklab,var(--accent)_22%,transparent)]"
          : "border-border bg-surface hover:border-border-strong/70 @max-[560px]:bg-transparent",
      )}
    >
      <bdi dir="ltr" className="w-[42px] shrink-0 text-[13px] leading-[18.85px] font-medium text-foreground">
        {slot.time}
      </bdi>
      <bdi
        dir="ltr"
        className={cn(
          "min-w-0 flex-1 truncate text-xs leading-[17.4px]",
          slot.busyIndex === null ? "text-secondary" : "text-muted",
        )}
      >
        {status}
      </bdi>
      <AvailabilityMarks count={attendeeCount} busyIndex={slot.busyIndex} />
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-3.5 shrink-0 text-accent"
        initial={false}
        animate={{ opacity: selected ? 1 : 0, scale: selected ? 1 : 0.6 }}
        transition={pickTransition(reduce, motionTokens.spring.snappy)}
      >
        <path
          d="M5 14L8.5 17.5L19 6.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.svg>
    </button>
  );
}
