"use client";

import { useState } from "react";
import { BookOpen, PenLine, RotateCcw, Timer } from "lucide-react";
import { ActivityRings, type ActivityRingsDay, type ActivityRingsMetric } from "../../components/arsh/components/activity-rings";

const METRICS: ActivityRingsMetric[] = [
  { id: "deep", label: "Deep work", unit: "min", goal: 180 },
  { id: "writing", label: "Writing", unit: "words", goal: 1200 },
  { id: "reading", label: "Reading", unit: "pages", goal: 40 },
];

const PATTERN: Array<Record<string, number>> = [
  { deep: 180, writing: 1200, reading: 40 },
  { deep: 120, writing: 860, reading: 26 },
  { deep: 129, writing: 860, reading: 32 },
  { deep: 171, writing: 1116, reading: 36 },
  { deep: 104, writing: 816, reading: 31 },
  { deep: 130, writing: 860, reading: 30 },
  { deep: 130, writing: 940, reading: 22 },
];

const LONG_DATE = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });
const SHORT_DATE = new Intl.DateTimeFormat("en-US", { weekday: "short" });

function buildWeek(): ActivityRingsDay[] {
  const today = new Date();
  const sunday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay());
  return PATTERN.map((values, index) => {
    const date = new Date(sunday.getFullYear(), sunday.getMonth(), sunday.getDate() - (PATTERN.length - 1 - index));
    const id = `day-${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
    return { id, label: LONG_DATE.format(date), short: SHORT_DATE.format(date), values: { ...values } };
  });
}

const ACTIONS = [
  { id: "deep", label: "25 min", amount: 25, Icon: Timer },
  { id: "writing", label: "250 words", amount: 250, Icon: PenLine },
  { id: "reading", label: "10 pages", amount: 10, Icon: BookOpen },
] as const;

const ACTION_BUTTON =
  "inline-flex h-8 min-h-8 cursor-pointer touch-manipulation items-center justify-center gap-2 whitespace-nowrap rounded-[calc(var(--radius-control)-1px)] border border-border bg-surface px-3 text-[13px] font-medium text-foreground shadow-resting transition-[background-color,border-color,opacity,box-shadow] duration-[var(--duration-fast)] ease-standard hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:[outline-color:var(--focus-outline)] active:opacity-[.84]";

export function ActivityRingsDemo() {
  const [week, setWeek] = useState<ActivityRingsDay[]>(buildWeek);
  const [day, setDay] = useState("");
  const [touched, setTouched] = useState(false);
  const selectedId = week.some(entry => entry.id === day) ? day : (week[week.length - 1]?.id ?? "");

  const log = (metricId: string, amount: number) => {
    setWeek(current =>
      current.map(entry =>
        entry.id === selectedId
          ? { ...entry, values: { ...entry.values, [metricId]: (entry.values[metricId] ?? 0) + amount } }
          : entry,
      ),
    );
    setTouched(true);
  };

  const resetWeek = () => {
    setWeek(buildWeek());
    setDay("");
    setTouched(false);
  };

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-4 font-sans text-foreground sm:p-6">
      <div className="flex w-full max-w-[38rem] flex-col items-center gap-6 rounded-surface bg-surface-muted p-6 sm:p-8">
        <ActivityRings metrics={METRICS} days={week} day={selectedId} onDayChange={setDay} label="Goals this week" />
        <div className="flex flex-wrap items-center justify-center gap-2">
          {ACTIONS.map(({ id, label, amount, Icon }) => (
            <button key={id} type="button" onClick={() => log(id, amount)} className={ACTION_BUTTON}>
              <Icon size={16} strokeWidth={1.6} aria-hidden="true" />
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={resetWeek}
            disabled={!touched}
            aria-label="Reset week"
            className="grid size-8 flex-none cursor-pointer touch-manipulation place-items-center rounded-[calc(var(--radius-control)-1px)] border-0 bg-transparent p-0 text-secondary transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:[outline-color:var(--focus-outline)] active:bg-surface-muted active:text-foreground disabled:cursor-default disabled:text-muted disabled:hover:bg-transparent"
          >
            <RotateCcw size={16} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
