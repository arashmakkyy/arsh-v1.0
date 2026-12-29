import { motion } from "motion/react";
import { Clock } from "lucide-react";
import { cronExpression, DAY_NAMES, scheduleWords } from "./schedule";
import type { AgentRoutinesLabels, Routine, RoutineFrequency, RoutineSchedule } from "./types";

const FREQUENCIES: RoutineFrequency[] = ["hourly", "daily", "weekdays", "weekly"];

export function ScheduleEditor({
  routine, labels, onChange,
}: {
  routine: Routine;
  labels: AgentRoutinesLabels;
  onChange: (schedule: RoutineSchedule) => void;
}) {
  const { schedule } = routine;
  const freqLabel: Record<RoutineFrequency, string> = {
    hourly: labels.hourly, daily: labels.daily, weekdays: labels.weekdays, weekly: labels.weekly,
  };
  const selectClass =
    "h-[38px] rounded-[14px] border border-border bg-surface px-3 text-[13px] font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]";
  return (
    <fieldset className="mt-2">
      <legend className="sr-only">{`${routine.name} ${labels.schedule.toLowerCase()}`}</legend>
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="radiogroup"
          aria-label={labels.schedule}
          className="flex h-[38px] items-center rounded-[14px] bg-surface-muted p-[3px]"
          onKeyDown={event => {
            const index = FREQUENCIES.indexOf(schedule.frequency);
            const rtl = document.dir === "rtl";
            let next: number | null = null;
            if (event.key === "ArrowRight") next = index + (rtl ? -1 : 1);
            if (event.key === "ArrowLeft") next = index + (rtl ? 1 : -1);
            if (event.key === "Home") next = 0;
            if (event.key === "End") next = FREQUENCIES.length - 1;
            if (next !== null) {
              event.preventDefault();
              const frequency = FREQUENCIES[Math.max(0, Math.min(3, next))] ?? schedule.frequency;
              onChange({ ...schedule, frequency, day: schedule.day ?? 1 });
            }
          }}
        >
          {FREQUENCIES.map(frequency => {
            const selected = schedule.frequency === frequency;
            return (
              <button
                key={frequency}
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => onChange({ ...schedule, frequency, day: schedule.day ?? 1 })}
                className={`relative h-[32px] rounded-[11px] px-3.5 text-[13px] font-medium whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                  selected ? "text-accent" : "text-muted hover:text-foreground"
                }`}
              >
                {selected ? (
                  <motion.span
                    layoutId={`freq-${routine.id}`}
                    className="absolute inset-0 rounded-[11px] border border-accent/25 bg-[color-mix(in_oklch,var(--accent)_10%,var(--surface))]"
                    transition={{ type: "spring", stiffness: 440, damping: 34 }}
                  />
                ) : null}
                <span className="relative"><bdi dir="ltr">{freqLabel[frequency]}</bdi></span>
              </button>
            );
          })}
        </div>
        {schedule.frequency === "weekly" ? (
          <label className="flex items-center gap-2">
            <span className="sr-only">{labels.day}</span>
            <select
              aria-label={labels.day}
              className={selectClass}
              value={schedule.day ?? 1}
              onChange={e => onChange({ ...schedule, day: Number(e.target.value) })}
            >
              {DAY_NAMES.map((day, i) => (
                <option key={day} value={i}>{day}</option>
              ))}
            </select>
          </label>
        ) : null}
        {schedule.frequency === "hourly" ? (
          <label className="flex items-center gap-2">
            <span className="sr-only">{labels.minutePastHour}</span>
            <select
              aria-label={labels.minutePastHour}
              className={selectClass}
              value={schedule.time.split(":")[1] ?? "00"}
              onChange={e => onChange({ ...schedule, time: `00:${e.target.value}` })}
            >
              {["00", "15", "30", "45"].map(minute => (
                <option key={minute} value={minute}>{`:${minute}`}</option>
              ))}
            </select>
          </label>
        ) : (
          <label className="relative flex items-center @max-[420px]:w-full">
            <span className="sr-only">{labels.time}</span>
            <input
              type="time"
              aria-label={labels.time}
              className={`${selectClass} pe-9 tabular-nums @max-[420px]:w-full`}
              value={schedule.time}
              onChange={e => e.target.value && onChange({ ...schedule, time: e.target.value })}
            />
            <Clock size={14} strokeWidth={1.5} aria-hidden="true" className="pointer-events-none absolute end-3 text-muted" />
          </label>
        )}
      </div>
      <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-xs leading-[17px] text-muted">
        <bdi dir="ltr">{scheduleWords(schedule)}</bdi>
        <span aria-hidden="true">·</span>
        <bdi dir="ltr">{labels.cron}</bdi>
        <code dir="ltr" className="rounded-md bg-surface-muted px-1.5 py-px font-mono text-xs text-secondary">
          {cronExpression(schedule)}
        </code>
      </p>
    </fieldset>
  );
}

