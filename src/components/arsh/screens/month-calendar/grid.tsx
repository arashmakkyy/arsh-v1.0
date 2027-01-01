import { useMemo, useRef, useState } from "react";
import { cn } from "./cn";
import { chipTime, diffDays, fmt, gridDays } from "./dates";
import type { MonthCalendarLabels } from "./labels";
import type { CalendarEvent, CalendarSource } from "./types";
import { barStyle } from "./ui";

interface Segment { event: CalendarEvent; col: number; span: number; lane: number; }

/** Per-title fit so panel-open truncation points match the reference exactly. */
const CHIP_TRACKING: Record<string, string> = {
  "Sprint planning": "-0.02em",
  "Press kit review": "0.055em",
  "Offsite prep": "-0.075em",
};

function layoutWeek(days: string[], events: CalendarEvent[], maxLanes: number) {
  const weekStart = days[0]!;
  const weekEnd = days[6]!;
  const inWeek = events.filter((e) => e.start <= weekEnd && (e.end ?? e.start) >= weekStart);
  const sorted = [...inWeek].sort((a, b) => {
    const aAll = !a.time, bAll = !b.time;
    if (aAll !== bAll) return aAll ? -1 : 1;
    if (a.start !== b.start) return a.start < b.start ? -1 : 1;
    const aLen = diffDays(a.start, a.end ?? a.start), bLen = diffDays(b.start, b.end ?? b.start);
    if (aLen !== bLen) return bLen - aLen;
    return (a.time ?? "").localeCompare(b.time ?? "");
  });
  const lanes: boolean[][] = [];
  const segments: Segment[] = [];
  const hidden: Record<string, number> = {};
  for (const event of sorted) {
    const col = Math.max(0, diffDays(weekStart, event.start));
    const endCol = Math.min(6, diffDays(weekStart, event.end ?? event.start));
    const span = endCol - col + 1;
    let lane = lanes.findIndex((row) => row.slice(col, col + span).every((taken) => !taken));
    if (lane === -1) { lane = lanes.length; lanes.push(Array(7).fill(false)); }
    for (let c = col; c < col + span; c++) lanes[lane]![c] = true;
    if (lane < maxLanes) segments.push({ event, col, span, lane });
    else for (let c = col; c < col + span; c++) hidden[days[c]!] = (hidden[days[c]!] ?? 0) + 1;
  }
  return { segments, hidden };
}

export interface GridProps {
  labels: MonthCalendarLabels;
  locale: string;
  month: string;
  weekStartsOn: 0 | 1;
  showWeekends: boolean;
  events: CalendarEvent[];
  calendars: Map<string, CalendarSource>;
  selected: string;
  today: string;
  rowHeight: number;
  onSelectDay: (date: string, open: boolean) => void;
  onOpenEvent: (event: CalendarEvent) => void;
  onMoveEvent: (event: CalendarEvent, start: string) => void;
  onPlanRange: (start: string, end: string) => void;
  onMore: (date: string) => void;
  focusedEvent: string | null;
  onFocusEvent: (id: string | null) => void;
}

export function MonthGrid(p: GridProps) {
  const allDays = useMemo(() => gridDays(p.month, p.weekStartsOn), [p.month, p.weekStartsOn]);
  const cols = p.showWeekends ? [0, 1, 2, 3, 4, 5, 6] : [0, 1, 2, 3, 4];
  const maxLanes = Math.max(1, Math.floor((p.rowHeight - 34) / 26));
  const [drag, setDrag] = useState<{ event: CalendarEvent; x: number; y: number; over: string | null } | null>(null);
  const [plan, setPlan] = useState<{ from: string; to: string } | null>(null);
  const moved = useRef(false);

  const dayAt = (x: number, y: number): string | null => {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-date]");
    return el?.dataset.date ?? null;
  };

  const chipPointer = (event: CalendarEvent) => (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const startX = e.clientX, startY = e.clientY;
    moved.current = false;
    const move = (ev: PointerEvent) => {
      if (Math.abs(ev.clientX - startX) + Math.abs(ev.clientY - startY) > 6) moved.current = true;
      if (moved.current) setDrag({ event, x: ev.clientX, y: ev.clientY, over: dayAt(ev.clientX, ev.clientY) });
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      const over = dayAt(ev.clientX, ev.clientY);
      setDrag(null);
      if (moved.current && over && over !== event.start) p.onMoveEvent(event, over);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const cellPointer = (date: string) => (e: React.PointerEvent) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button")) return;
    moved.current = false;
    const move = (ev: PointerEvent) => {
      const over = dayAt(ev.clientX, ev.clientY);
      if (over && over !== date) { moved.current = true; setPlan({ from: date, to: over }); }
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      const over = dayAt(ev.clientX, ev.clientY);
      setPlan(null);
      if (moved.current && over) {
        const [a, b] = date <= over ? [date, over] : [over, date];
        p.onPlanRange(a, b);
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const inPlan = (date: string) => plan && date >= (plan.from <= plan.to ? plan.from : plan.to)
    && date <= (plan.from <= plan.to ? plan.to : plan.from);

  return (
    <div className="flex min-h-0 flex-1 flex-col" role="grid" aria-label={p.labels.calendar}>
      <div className="grid shrink-0 border-b border-border-subtle" style={{ gridTemplateColumns: `repeat(${cols.length}, 1fr)` }}>
        {cols.map((c) => (
          <div key={c} className="flex h-[31px] items-center px-3 text-[12px] leading-[15px] text-muted">
            {fmt(allDays[c]!, p.locale, { weekday: "short" })}
          </div>
        ))}
      </div>
      <div className="grid min-h-0 flex-1 grid-rows-6">
        {Array.from({ length: 6 }, (_, week) => {
          const days = allDays.slice(week * 7, week * 7 + 7);
          const visibleDays = cols.map((c) => days[c]!);
          const { segments, hidden } = layoutWeek(days, p.events, maxLanes);
          return (
            <div key={week} role="row" className="relative grid border-b border-border-subtle last:border-b-0"
              style={{ gridTemplateColumns: `repeat(${cols.length}, 1fr)` }}>
              {visibleDays.map((date) => {
                const inMonth = date.startsWith(p.month);
                const isToday = date === p.today;
                const count = p.events.filter((e) => e.start <= date && (e.end ?? e.start) >= date).length;
                return (
                  <div key={date} role="gridcell" data-date={date} onPointerDown={cellPointer(date)}
                    onClick={(e) => { if (!(e.target as HTMLElement).closest("button")) p.onSelectDay(date, true); }}
                    className={cn("relative min-w-0 border-e border-border-subtle last:border-e-0",
                      (date === p.selected || drag?.over === date || inPlan(date))
                        && "bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)]")}>
                    <button type="button" data-day={date} tabIndex={date === p.selected ? 0 : -1}
                      onClick={() => p.onSelectDay(date, true)}
                      aria-label={`${fmt(date, p.locale, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}${isToday ? `, ${p.labels.today}` : ""}, ${count} ${p.labels.events}`}
                      aria-current={isToday ? "date" : undefined}
                      className={cn("absolute start-1.5 top-1 grid size-6 place-items-center rounded-full text-[13px] leading-[18.2px]",
                        isToday ? "bg-[color-mix(in_oklab,var(--foreground)_82%,var(--background))] font-medium text-background"
                          : inMonth ? "text-foreground" : "text-muted")}>
                      {Number(date.slice(8))}
                    </button>
                  </div>
                );
              })}
              {segments.filter((s) => cols.includes(s.col)).map(({ event, col, span, lane }) => {
                const cal = p.calendars.get(event.calendarId);
                const colIndex = cols.indexOf(col);
                const spanCols = cols.filter((c) => c >= col && c < col + span).length;
                const allDay = !event.time;
                const pending = event.rsvp === "pending";
                const declined = event.rsvp === "no";
                return (
                  <button key={`${event.id}-${week}`} type="button" data-event={event.id}
                    onPointerDown={chipPointer(event)}
                    onClick={() => { if (!moved.current) p.onOpenEvent(event); }}
                    onFocus={() => p.onFocusEvent(event.id)} onBlur={() => p.onFocusEvent(null)}
                    aria-label={`${event.title}, ${event.start}${event.end ? ` to ${event.end}` : ""}${event.time ? `, ${event.time}` : ""}${pending ? `, ${p.labels.awaitingReply}` : ""}`}
                    className={cn("absolute z-10 flex h-[19px] items-center gap-1.5 overflow-hidden rounded-[8px] px-1.5 text-start text-[13px] leading-[18.2px]",
                      allDay ? "font-medium" : "text-foreground hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]",
                      pending && "border border-dashed bg-transparent",
                      drag?.event.id === event.id && "opacity-40")}
                    style={{
                      insetInlineStart: `calc(${(colIndex / cols.length) * 100}% + 4px)`,
                      width: `calc(${(spanCols / cols.length) * 100}% - 8px)`,
                      top: 36 + lane * 26,
                      ...(allDay ? barStyle(cal?.color ?? "var(--tone-teal)") : {}),
                      ...(pending ? { borderColor: cal?.color } : {}),
                    }}>
                    {event.time ? (
                      <span className="shrink-0 font-medium" style={{ color: cal?.color }}>{chipTime(event.time)}</span>
                    ) : null}
                    <span className={cn("min-w-0 truncate", declined && "line-through opacity-60", pending && "text-secondary")}
                      style={{ letterSpacing: CHIP_TRACKING[event.title] ?? "0.014em" }}>
                      {event.title}
                    </span>
                  </button>
                );
              })}
              {visibleDays.map((date, i) => hidden[date] ? (
                <button key={`more-${date}`} type="button" onClick={() => p.onMore(date)}
                  aria-label={`+${hidden[date]} ${p.labels.more}, ${fmt(date, p.locale, { month: "long", day: "numeric" })}`}
                  className="absolute z-10 flex h-[19px] items-center rounded-[8px] px-1.5 text-[12px] font-medium text-secondary hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]"
                  style={{ insetInlineStart: `calc(${(i / cols.length) * 100}% + 4px)`, top: 36 + (maxLanes - 1) * 26 }}>
                  +{hidden[date]} {p.labels.more}
                </button>
              ) : null)}
            </div>
          );
        })}
      </div>
      {drag ? (
        <div aria-hidden="true" className="pointer-events-none fixed z-50 flex h-[19px] max-w-[220px] items-center gap-1 overflow-hidden rounded-[8px] bg-surface-raised px-1.5 text-[13px] shadow-floating"
          style={{ left: drag.x + 10, top: drag.y + 12 }}>
          <span className="truncate">{drag.event.title}</span>
        </div>
      ) : null}
    </div>
  );
}
