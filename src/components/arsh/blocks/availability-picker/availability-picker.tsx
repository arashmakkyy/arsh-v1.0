"use client";

import { useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { ACCENT_FILL, cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import { AttendeeOrb, AvailabilityMarks, DayButton, SlotButton } from "./parts";
import { SAMPLE_ATTENDEES, SAMPLE_DAYS } from "./sample-data";
import { DEFAULT_LABELS, type AvailabilityPickerProps } from "./types";

function endTime(start: string, durationMinutes: number): string {
  const [h = 0, m = 0] = start.split(":").map(Number);
  const total = h * 60 + m + durationMinutes;
  const hh = Math.floor(total / 60) % 24;
  const mm = total % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function shortName(name: string, override?: string): string {
  return override ?? name.split(" ")[0] ?? name;
}

export function AvailabilityPicker({
  onConfirm,
  title = "Product review",
  subtitle = "30 minutes · Zürich time",
  attendees = SAMPLE_ATTENDEES,
  days = SAMPLE_DAYS,
  durationMinutes = 30,
  defaultDayIndex = 0,
  labels: labelOverrides,
  className,
}: AvailabilityPickerProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const reduce = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [dayIndex, setDayIndex] = useState(defaultDayIndex);
  const [direction, setDirection] = useState(1);
  const [confirmed, setConfirmed] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const day = days[dayIndex] ?? days[0];
  const defaultSlot = useMemo(() => {
    if (!day) return 0;
    if (day.defaultSlotIndex !== undefined) return day.defaultSlotIndex;
    const firstFree = day.slots.findIndex((s) => s.busyIndex === null);
    return firstFree >= 0 ? firstFree : 0;
  }, [day]);
  const [slotIndex, setSlotIndex] = useState<number | null>(null);
  const activeSlotIndex = slotIndex ?? defaultSlot;
  const slot = day?.slots[activeSlotIndex] ?? day?.slots[0];
  const rtlRef = useRef<HTMLDivElement>(null);

  if (!day || !slot) return null;

  const busyAttendee = slot.busyIndex === null ? null : attendees[slot.busyIndex];
  const selection = `${day.dateLabel}, ${slot.time} to ${endTime(slot.time, durationMinutes)}`;
  const footerNote = confirmed
    ? labels.demoNote
    : busyAttendee
      ? labels.conflictNote.replace("{name}", shortName(busyAttendee.name, busyAttendee.shortName))
      : labels.everyoneFree;

  const selectDay = (index: number) => {
    if (index === dayIndex) return;
    const isRtl = rtlRef.current?.closest("[dir='rtl']") != null;
    setDirection((index > dayIndex ? 1 : -1) * (isRtl ? -1 : 1));
    setDayIndex(index);
    setSlotIndex(null);
    setConfirmed(false);
    setAnnouncement("");
  };

  const selectSlot = (index: number) => {
    setSlotIndex(index);
    setConfirmed(false);
    setAnnouncement("");
  };

  const confirm = () => {
    setConfirmed(true);
    setAnnouncement(labels.confirmedAnnouncement.replace("{selection}", selection));
    onConfirm?.({ date: day.dateLabel, time: slot.time });
  };

  const statusFor = (busyIndex: number | null) => {
    if (busyIndex === null) return labels.everyoneFree;
    const person = attendees[busyIndex];
    return person ? `${shortName(person.name, person.shortName)} is busy` : labels.busy;
  };

  return (
    <div ref={rtlRef} className={cn("@container w-full", className)}>
      <div className="overflow-hidden rounded-3xl border border-border bg-surface font-sans text-foreground tracking-[-0.07px] antialiased @max-[560px]:rounded-none @max-[560px]:border-0 @max-[560px]:bg-transparent">
        <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-5 @max-[560px]:px-0 @max-[560px]:pt-0 @max-[560px]:pb-4">
          <div className="min-w-0">
            <h2 className="text-[15px] leading-[16.5px] font-medium">
              <bdi dir="ltr">{title}</bdi>
            </h2>
            <p className="mt-1 text-[13px] leading-[18.85px] text-secondary">
              <bdi dir="ltr">{subtitle}</bdi>
            </p>
          </div>
          <div className="flex shrink-0 ps-2">
            {attendees.map((attendee, i) => (
              <span key={attendee.name} className={i > 0 ? "-ms-1.5" : undefined}>
                <AttendeeOrb attendee={attendee} index={i} />
              </span>
            ))}
          </div>
        </div>

        <div
          role="group"
          aria-label={labels.weekGroup}
          className="grid grid-cols-5 gap-1.5 px-6 @max-[560px]:px-0"
        >
          {days.map((d, i) => (
            <DayButton
              key={d.dateLabel}
              day={d}
              selected={i === dayIndex}
              openCount={d.slots.filter((s) => s.busyIndex === null).length}
              openSuffix={labels.openSuffix}
              onSelect={() => selectDay(i)}
            />
          ))}
        </div>

        <div className="mt-[21px] flex items-center justify-between gap-3 border-t border-border-subtle px-6 pt-4 @max-[560px]:mt-9 @max-[560px]:border-t-0 @max-[560px]:px-0 @max-[560px]:pt-0">
          <p aria-live="polite" className="text-[13px] leading-[14.3px] font-medium">
            <bdi dir="ltr">{day.dateLabel}</bdi>
          </p>
          <div className="flex items-center gap-4 text-xs leading-[17.4px] text-muted @max-[560px]:hidden">
            <span className="flex items-center gap-1.5">
              <AvailabilityMarks count={1} busyIndex={null} />
              <bdi dir="ltr">{labels.free}</bdi>
            </span>
            <span className="flex items-center gap-1.5">
              <AvailabilityMarks count={1} busyIndex={0} />
              <bdi dir="ltr">{labels.busy}</bdi>
            </span>
          </div>
        </div>

        <div className="px-6 pt-3 pb-6 @max-[560px]:px-0 @max-[560px]:pt-[18px] @max-[560px]:pb-0">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={dayIndex}
              role="group"
              aria-label={labels.timesGroup}
              className="grid grid-cols-2 gap-2 @max-[560px]:grid-cols-1"
              initial={{ opacity: 0, x: reduce ? 0 : 24 * direction }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: reduce ? 0 : -24 * direction }}
              transition={pickTransition(reduce, {
                duration: motionTokens.duration.standard,
                ease: motionTokens.ease.enter,
              })}
            >
              {day.slots.map((s, i) => (
                <SlotButton
                  key={s.time}
                  slot={s}
                  status={statusFor(s.busyIndex)}
                  selected={i === activeSlotIndex}
                  attendeeCount={attendees.length}
                  onSelect={() => selectSlot(i)}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-border-subtle bg-surface px-6 py-4 @max-[560px]:flex-col @max-[560px]:items-stretch @max-[560px]:border-t-0 @max-[560px]:bg-transparent @max-[560px]:px-0 @max-[560px]:pt-8 @max-[560px]:pb-0">
          <div className="min-w-0">
            <p className="truncate text-xs leading-[17.4px] text-muted">
              <bdi dir="ltr">{footerNote}</bdi>
            </p>
            <p className="mt-0.5 truncate text-[13px] leading-[18.85px] font-medium">
              <bdi dir="ltr">{selection}</bdi>
            </p>
          </div>
          <button
            type="button"
            onClick={confirm}
            aria-describedby={announcement ? `availability-live-${uid}` : undefined}
            className="flex h-[38px] min-w-[136px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[14px] border border-transparent px-4 text-[13px] leading-[18.85px] font-medium text-white outline-none transition-[filter] hover:brightness-105 focus-visible:ring-2 focus-visible:ring-accent/50 @max-[560px]:mt-3.5 @max-[560px]:w-full"
            style={{ backgroundColor: ACCENT_FILL }}
          >
            {confirmed ? <Check size={14} aria-hidden="true" className="text-success" /> : null}
            <bdi dir="ltr">{confirmed ? labels.confirmed : labels.confirm}</bdi>
          </button>
        </div>

        <span id={`availability-live-${uid}`} aria-live="polite" className="sr-only">
          {announcement}
        </span>
      </div>
    </div>
  );
}

export default AvailabilityPicker;
