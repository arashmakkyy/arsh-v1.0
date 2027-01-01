import { Plus } from "lucide-react";
import { durationLabel, fmt, minutes, panelTime } from "./dates";
import type { MonthCalendarLabels } from "./labels";
import type { CalendarEvent, CalendarSource } from "./types";
import { CalIcon, VideoMark, barStyle } from "./ui";

export interface DayPanelProps {
  labels: MonthCalendarLabels;
  locale: string;
  date: string;
  today: string;
  events: CalendarEvent[];
  calendars: Map<string, CalendarSource>;
  onOpenEvent: (event: CalendarEvent) => void;
  onBlockFocus: (date: string, start: string, end: string) => void;
  onNewEvent: (date: string) => void;
}

const DAY_START = 9 * 60;
const DAY_END = 18 * 60;
const toTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export function DayPanel(p: DayPanelProps) {
  const L = p.labels;
  const allDay = p.events.filter((e) => !e.time);
  const timed = p.events.filter((e) => e.time).sort((a, b) => (a.time! < b.time! ? -1 : 1));
  const booked = timed.reduce((sum, e) => sum + Math.max(0, minutes(e.endTime ?? e.time!) - minutes(e.time!)), 0);
  const free = Math.max(0, DAY_END - DAY_START - booked);
  const fmtDur = (m: number) => durationLabel("00:00", toTime(m));
  const gaps: Array<{ start: number; end: number }> = [];
  let cursor = DAY_START;
  for (const e of timed) {
    const start = minutes(e.time!);
    if (start > cursor) gaps.push({ start: cursor, end: Math.min(start, DAY_END) });
    cursor = Math.max(cursor, minutes(e.endTime ?? e.time!));
  }
  if (cursor < DAY_END) gaps.push({ start: cursor, end: DAY_END });
  const rows: Array<{ kind: "gap"; start: number; end: number } | { kind: "event"; event: CalendarEvent }> = [
    ...gaps.map((g) => ({ kind: "gap" as const, ...g })),
    ...timed.map((event) => ({ kind: "event" as const, event })),
  ].sort((a, b) => (a.kind === "gap" ? a.start : minutes(a.event.time!)) - (b.kind === "gap" ? b.start : minutes(b.event.time!)));

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto pe-[17px] ps-[19px] pt-4">
        <div className="flex items-baseline gap-2">
          <h2 className="text-[15px] font-medium leading-[16.5px] text-foreground [font-family:var(--font-display)]">
            <bdi dir="ltr">{fmt(p.date, p.locale, { weekday: "long", month: "long", day: "numeric" })}</bdi>
          </h2>
          {p.date === p.today ? <span className="text-[13px] leading-[18.2px] text-secondary">{L.today}</span> : null}
        </div>
        <p className="mt-1 text-[12.5px] leading-[17.5px] text-muted">
          {p.events.length} {L.events} · {fmtDur(booked)} {L.booked} · {fmtDur(free)} {L.freeTime}
        </p>

        <div className="relative mt-3" dir="ltr" aria-hidden="true">
          <div className="relative h-2 rounded-full bg-[color-mix(in_oklab,var(--foreground)_8%,transparent)]">
            {timed.map((e) => {
              const start = Math.max(7 * 60, minutes(e.time!));
              const end = Math.min(22 * 60, minutes(e.endTime ?? e.time!));
              return (
                <span key={e.id} className="absolute top-0 h-full rounded-full"
                  style={{ left: `${((start - 420) / 900) * 100}%`, width: `${Math.max(1.5, ((end - start) / 900) * 100)}%`,
                    background: p.calendars.get(e.calendarId)?.color }} />
              );
            })}
            {p.date === p.today ? (
              <span className="absolute -top-1 h-4 w-[2px] rounded-full bg-foreground" style={{ left: "21.9%" }} />
            ) : null}
          </div>
          <div className="relative mt-[5px] h-4 text-[11px] leading-[15.4px] text-muted">
            {[8, 12, 16, 20].map((h) => (
              <span key={h} className="absolute -translate-x-1/2" style={{ left: `${((h - 7) / 15) * 100}%` }}>
                {h === 12 ? "12p" : h < 12 ? `${h}a` : `${h - 12}p`}
              </span>
            ))}
          </div>
        </div>

        {allDay.length ? (
          <>
            <h3 className="mt-10 text-[12px] leading-[16.8px] text-muted">{L.allDay}</h3>
            <div className="mt-2 flex flex-col gap-1.5">
              {allDay.map((e) => {
                const cal = p.calendars.get(e.calendarId);
                return (
                  <button key={e.id} type="button" onClick={() => p.onOpenEvent(e)}
                    className="flex h-9 items-center gap-2 rounded-[10px] px-2.5 text-start text-[13px] font-medium leading-[18.2px]"
                    style={barStyle(cal?.color ?? "var(--tone-teal)")}>
                    <CalIcon calendar={cal} size={16} />
                    <span className="flex-1 truncate">{e.title}</span>
                    <span className="shrink-0 text-[12px] font-normal text-muted">
                      <bdi dir="ltr">{fmt(e.start, p.locale, { month: "short", day: "numeric" })}
                        {e.end && e.end !== e.start ? ` to ${fmt(e.end, p.locale, { month: "short", day: "numeric" })}` : ""}</bdi>
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        ) : null}

        <h3 className="mt-3 text-[12px] leading-[16.8px] text-muted">{L.schedule}</h3>
        <div className="mt-2 flex flex-col gap-2 pb-4">
          {rows.map((row, i) => row.kind === "gap" ? (
            <div key={`gap-${i}`} className="flex items-center gap-2 rounded-[10px] border border-dashed border-border px-2.5 py-2">
              <span className="flex-1 truncate text-[12px] leading-[16.8px] text-muted">
                {L.free} <bdi dir="ltr">{panelTime(toTime(row.start), p.locale)} to {panelTime(toTime(row.end), p.locale)}</bdi>
              </span>
              <button type="button" onClick={() => p.onBlockFocus(p.date, toTime(row.start), toTime(row.end))}
                className="shrink-0 text-[12px] leading-[16.8px] text-foreground hover:underline">
                {L.blockFocusTime}
              </button>
            </div>
          ) : (
            <button key={row.event.id} type="button" onClick={() => p.onOpenEvent(row.event)}
              className="flex items-start gap-3 rounded-[10px] px-1 py-2 text-start hover:bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)]">
              <span className="w-[62px] shrink-0">
                <span className="block text-[12.5px] leading-[17.5px] text-foreground">
                  <bdi dir="ltr">{panelTime(row.event.time!, p.locale)}</bdi>
                </span>
                <span className="block text-[11.5px] leading-[16.1px] text-muted">
                  {durationLabel(row.event.time!, row.event.endTime ?? row.event.time!)}
                </span>
              </span>
              <CalIcon calendar={p.calendars.get(row.event.calendarId)} size={16} className="mt-0.5" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium leading-[18.2px] text-foreground">{row.event.title}</span>
                {row.event.video ? (
                  <span className="mt-0.5 flex items-center gap-1.5 text-[12px] leading-[16.8px] text-muted">
                    <VideoMark provider={row.event.video.provider} size={14} />
                    {row.event.video.provider === "zoom" ? "Zoom" : "Google Meet"}
                  </span>
                ) : row.event.location ? (
                  <span className="mt-0.5 block truncate text-[12px] leading-[16.8px] text-muted">{row.event.location}</span>
                ) : null}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="shrink-0 px-4 pb-4 pt-2">
        <button type="button" onClick={() => p.onNewEvent(p.date)}
          className="flex h-[38px] w-full items-center justify-center gap-1.5 rounded-[12px] border border-border bg-surface text-[13px] leading-[18.2px] text-foreground transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)]">
          <Plus size={16} strokeWidth={1.6} />
          {L.newEventOn} <bdi dir="ltr">{fmt(p.date, p.locale, { month: "short", day: "numeric" })}</bdi>
        </button>
      </div>
    </div>
  );
}
