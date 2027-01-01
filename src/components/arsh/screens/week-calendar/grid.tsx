import { MapPin } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "./cn";
import { addDays, addMinutes, at, fmtRange, fmtTime, minutesOf, sameDay } from "./dates";
import { Orb, toneOf } from "./ui";
import type { CalendarEvent, CalendarSource, WeekCalendarLabels } from "./types";

export const HOUR_H = 52;
export interface DraftState { day: Date; start: Date; end: Date }
interface GridProps {
  L: WeekCalendarLabels; locale: string; days: Date[]; today: Date; focused: Date;
  events: CalendarEvent[]; calendars: CalendarSource[]; startHour: number; endHour: number;
  selectedId: string | null; draft: DraftState | null; timeZoneLabel: string; gutter?: number;
  onFocusDay: (d: Date) => void; onEventClick: (e: CalendarEvent, rect: DOMRect) => void;
  onDraft: (d: DraftState, rect: DOMRect) => void;
  onMove: (e: CalendarEvent, start: Date, end: Date) => void;
  onDeleteKey: () => void;
}
interface Placed { e: CalendarEvent; col: number; cols: number }
function layout(dayEvents: CalendarEvent[]): Placed[] {
  const sorted = [...dayEvents].sort((a, b) => a.start.getTime() - b.start.getTime() || b.end.getTime() - a.end.getTime());
  const out: Placed[] = []; let cluster: Placed[] = []; let clusterEnd = 0;
  const flush = () => { const cols = Math.max(1, ...cluster.map((c) => c.col + 1)); cluster.forEach((c) => (c.cols = cols)); out.push(...cluster); cluster = []; };
  for (const e of sorted) {
    if (cluster.length && e.start.getTime() >= clusterEnd) flush();
    const used = new Set(cluster.filter((c) => c.e.end > e.start).map((c) => c.col));
    let col = 0; while (used.has(col)) col++;
    cluster.push({ e, col, cols: 1 });
    clusterEnd = Math.max(clusterEnd, e.end.getTime());
  }
  flush(); return out;
}
export function eventStyle(e: CalendarEvent, cal?: CalendarSource): React.CSSProperties {
  const tone = toneOf(cal?.color ?? "sky");
  const waiting = e.attendees?.some((a) => a.person.name === "Emma Collins" && a.rsvp === "waiting");
  const strong = (e.attendees?.length ?? 0) >= 5;
  return {
    background: `color-mix(in oklab, ${tone} ${waiting ? 4 : strong ? 34 : 13}%, var(--surface))`,
    color: `color-mix(in oklab, ${tone} ${strong ? 62 : 52}%, var(--foreground))`,
    boxShadow: waiting ? `inset 0 0 0 1px color-mix(in oklab, ${tone} 55%, transparent)` : undefined,
    border: waiting ? `1px dashed color-mix(in oklab, ${tone} 60%, transparent)` : undefined,
  };
}
export function WeekGrid(p: GridProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<null | { kind: "create" | "move" | "resize"; e?: CalendarEvent; dayIdx: number; startMin: number; curMin: number; origStart?: Date; origEnd?: Date; moved: boolean }>(null);
  const hours = Array.from({ length: p.endHour - p.startHour }, (_, i) => p.startHour + i);
  const calOf = (e: CalendarEvent) => p.calendars.find((c) => c.id === e.calendarId);
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = Math.max(0, (8 - p.startHour) * HOUR_H - 9);
  }, [p.startHour]);
  const allDay = p.events.filter((e) => e.allDay);
  const timed = useMemo(() => p.days.map((d) => layout(p.events.filter((e) => !e.allDay && sameDay(e.start, d)))), [p.days, p.events]);
  const pos = (ev: PointerEvent | React.PointerEvent) => {
    const rect = bodyRef.current!.getBoundingClientRect();
    const gutter = p.gutter ?? 61; const colW = (rect.width - gutter) / p.days.length;
    const dayIdx = Math.min(p.days.length - 1, Math.max(0, Math.floor((ev.clientX - rect.left - gutter) / colW)));
    const mins = p.startHour * 60 + ((ev.clientY - rect.top + (scrollRef.current?.scrollTop ?? 0)) / HOUR_H) * 60;
    return { dayIdx, mins: Math.round(mins / 15) * 15, rect, colW, gutter };
  };
  const onPointerDown = (ev: React.PointerEvent) => {
    if (ev.button !== 0) return;
    const target = (ev.target as HTMLElement).closest<HTMLElement>("[data-event-id]");
    const { dayIdx, mins } = pos(ev);
    if (target) {
      const e = p.events.find((x) => x.id === target.dataset.eventId);
      if (!e || e.allDay) return;
      const handle = (ev.target as HTMLElement).closest("[data-handle]");
      setDrag({ kind: handle ? "resize" : "move", e, dayIdx, startMin: mins, curMin: mins, origStart: e.start, origEnd: e.end, moved: false });
    } else {
      setDrag({ kind: "create", dayIdx, startMin: mins, curMin: mins + 60, moved: false });
    }
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
  };
  const onPointerMove = (ev: React.PointerEvent) => {
    if (!drag) return;
    const { dayIdx, mins } = pos(ev);
    setDrag({ ...drag, dayIdx: drag.kind === "resize" ? drag.dayIdx : dayIdx, curMin: mins, moved: drag.moved || Math.abs(mins - drag.startMin) >= 15 || dayIdx !== drag.dayIdx });
  };
  const onPointerUp = (ev: React.PointerEvent) => {
    if (!drag) return;
    const d = drag; setDrag(null);
    const day = p.days[d.dayIdx]!;
    if (d.kind === "create") {
      const a = Math.min(d.startMin, d.curMin), b = Math.max(d.startMin + 15, d.curMin);
      const start = at(day, Math.floor(a / 60), a % 60), end = at(day, Math.floor(b / 60), b % 60);
      const rect = bodyRef.current!.getBoundingClientRect();
      const gutter = p.gutter ?? 61, colW = (rect.width - gutter) / p.days.length;
      p.onDraft({ day, start, end }, new DOMRect(rect.left + gutter + d.dayIdx * colW, ev.clientY - 40, colW, 52));
    } else if (d.e && d.origStart && d.origEnd) {
      if (!d.moved) {
        const el = bodyRef.current?.querySelector(`[data-event-id="${d.e.id}"]`);
        p.onEventClick(d.e, el?.getBoundingClientRect() ?? new DOMRect(ev.clientX, ev.clientY, 160, 50));
        return;
      }
      const dur = d.origEnd.getTime() - d.origStart.getTime();
      if (d.kind === "move") {
        const deltaDays = Math.round((startOfDayMs(day) - startOfDayMs(d.origStart)) / 86400000);
        const deltaMin = d.curMin - d.startMin;
        const start = addMinutes(addDays(d.origStart, deltaDays), deltaMin);
        p.onMove(d.e, start, new Date(start.getTime() + dur));
      } else {
        const end = at(day, Math.floor(Math.max(d.curMin, minutesOf(d.origStart) + 15) / 60), Math.max(d.curMin, minutesOf(d.origStart) + 15) % 60);
        p.onMove(d.e, d.origStart, end);
      }
    }
  };
  const dragPreview = () => {
    if (!drag || drag.kind !== "create") return null;
    const a = Math.min(drag.startMin, drag.curMin), b = Math.max(drag.startMin + 15, drag.curMin);
    return { dayIdx: drag.dayIdx, top: ((a - p.startHour * 60) / 60) * HOUR_H, h: ((b - a) / 60) * HOUR_H - 2,
      label: fmtRange(at(p.days[drag.dayIdx]!, Math.floor(a / 60), a % 60), at(p.days[drag.dayIdx]!, Math.floor(b / 60), b % 60), p.locale) };
  };
  const preview = dragPreview();
  const weekday = new Intl.DateTimeFormat(p.locale, { weekday: "short" });
  const narrow = (p.gutter ?? 61) <= 44;
  return (
    <div className="flex min-h-0 flex-1 flex-col" onKeyDown={(e) => { if (e.key === "Delete" || e.key === "Backspace") p.onDeleteKey(); }}>
      <div className="flex shrink-0 border-b border-border-subtle" style={{ paddingInlineStart: p.gutter ?? 61 }}>
        {!narrow && <span className="absolute ms-[-41px] mt-[38px] text-[10.5px] text-muted">{p.timeZoneLabel}</span>}
        {p.days.map((d) => (
          <button key={d.toISOString()} type="button" onClick={() => p.onFocusDay(d)}
            aria-label={d.toDateString()}
            className={cn("flex min-w-0 flex-1 flex-col items-center justify-center gap-[3px]", narrow ? "h-[56px]" : "h-[60px]")}>
            <span className="text-[12px] leading-none text-muted">{weekday.format(d)}</span>
            <span className={cn("grid size-[30px] place-items-center rounded-full text-[16px] leading-none",
              sameDay(d, p.focused) ? "bg-[color-mix(in_oklab,var(--foreground)_75%,transparent)] text-foreground" : "text-foreground")}>{d.getDate()}</span>
          </button>
        ))}
      </div>
      <div className="relative flex shrink-0 border-b border-border-subtle" style={{ minHeight: 31 }}>
        <span className="shrink-0 pe-2.5 pt-[7px] text-end text-[10.5px] leading-none text-muted" style={{ width: p.gutter ?? 61 }}>{p.L.allDay}</span>
        <div className="relative min-w-0 flex-1">
          {allDay.map((e) => {
            const startIdx = p.days.findIndex((d) => sameDay(d, e.start) || (e.start < d && e.end > d));
            if (startIdx < 0) return null;
            const span = Math.max(1, p.days.filter((d) => d >= startOfDayDate(e.start) && d < e.end).length);
            const tone = toneOf(calOf(e)?.color ?? "sky");
            return (
              <button key={e.id} type="button" data-event-id={e.id}
                onClick={(ev) => p.onEventClick(e, (ev.currentTarget as HTMLElement).getBoundingClientRect())}
                className="absolute top-[5px] flex h-[21px] items-center overflow-hidden rounded-[6px] ps-2 text-start"
                style={{ insetInlineStart: `calc(${(startIdx / p.days.length) * 100}% + ${narrow ? 0 : 1}px)`,
                  width: `calc(${(span / p.days.length) * 100}% - ${narrow ? 0 : 2}px)`,
                  background: `color-mix(in oklab, ${tone} 18%, var(--surface))`,
                  color: `color-mix(in oklab, ${tone} 80%, var(--foreground))` }}>
                <span dir="auto" className="truncate text-[12px] font-medium leading-none">{e.title}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div ref={scrollRef} className="relative min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div ref={bodyRef} className="relative flex touch-pan-y select-none"
          style={{ height: hours.length * HOUR_H }}
          onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp}>
          <div className="relative shrink-0" style={{ width: p.gutter ?? 61 }}>
            {hours.map((h) => (
              <span key={h} dir="ltr" className="absolute end-2.5 -translate-y-1/2 text-[10.5px] leading-none text-muted"
                style={{ top: (h - p.startHour) * HOUR_H }}>
                {h === p.startHour ? "" : fmtTime(at(p.today, h), p.locale)}
              </span>
            ))}
          </div>
          {p.days.map((d, di) => (
            <div key={d.toISOString()} role="gridcell" aria-label={d.toDateString()}
              className="relative min-w-0 flex-1 border-s border-border-subtle/60">
              {hours.map((h) => (
                <div key={h} className="absolute inset-x-0 border-t border-border-subtle/60" style={{ top: (h - p.startHour) * HOUR_H }} />
              ))}
              {timed[di]!.map(({ e, col, cols }) => {
                const top = ((minutesOf(e.start) - p.startHour * 60) / 60) * HOUR_H;
                const h = Math.max(18, ((e.end.getTime() - e.start.getTime()) / 3600000) * HOUR_H - 2);
                const emmaOrganizer = e.attendees?.some((a) => a.person.name === "Emma Collins" && a.organizer);
                const attendees = (e.attendees ?? []).filter((a) => a.rsvp !== "waiting" && (emmaOrganizer || a.person.name !== "Emma Collins"));
                return (
                  <button key={e.id} type="button" data-event-id={e.id}
                    aria-label={`${e.title}, ${fmtRange(e.start, e.end, p.locale)}${e.location ? `, ${e.location}` : ""}`}
                    className={cn("absolute flex flex-col items-stretch justify-start overflow-hidden rounded-[8px] px-2 py-[5px] text-start outline-none transition-shadow",
                      p.selectedId === e.id && "shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--tone-sky)_35%,transparent)]")}
                    style={{ top, height: h, insetInlineStart: `calc(${(col / cols) * 100}% + 1px)`,
                      width: `calc(${100 / cols}% - 3px)`, ...eventStyle(e, calOf(e)) }}>
                    <span dir="auto" className={cn("block font-display font-medium tracking-[-0.03em]",
                      narrow ? (h < 62 ? "line-clamp-1 text-[12px] leading-[16px]" : "text-[12px] leading-[16px]") : "truncate text-[13px] leading-[15px]",
                      e.rsvp === "no" && "line-through")}>
                      {e.title}{h < 30 && <span className="ms-1.5 font-normal opacity-70">{fmtTime(e.start, p.locale)}</span>}
                    </span>
                    {h >= 30 && <span dir="auto" className="block truncate text-[12px] leading-[15px] opacity-75">{fmtRange(e.start, e.end, p.locale)}</span>}
                    {e.location && h >= 62 && (
                      <span className="mt-[1px] flex items-center gap-1 truncate text-[12px] leading-[15px] opacity-75">
                        <MapPin size={13} strokeWidth={1.6} className="shrink-0" />
                        <span dir="auto" className="truncate">{e.location}</span>
                      </span>
                    )}
                    {!narrow && attendees.length > 1 && h >= 100 && (
                      <span className="absolute bottom-[7px] start-2 flex items-center">
                        {attendees.slice(0, 3).map((a, i) => (
                          <Orb key={a.person.id} name={a.person.name} size={20} vivid className={cn(i > 0 && "-ms-1.5")} />
                        ))}
                        {attendees.length > 3 && (
                          <span className="-ms-1.5 grid size-5 place-items-center rounded-full bg-surface text-[10px] font-medium text-secondary shadow-[inset_0_0_0_1px_var(--border)]">
                            +{attendees.length - 3}
                          </span>
                        )}
                      </span>
                    )}
                    <span data-handle="end" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2 cursor-ns-resize" />
                  </button>
                );
              })}
              {preview && preview.dayIdx === di && (
                <div className="pointer-events-none absolute z-10 overflow-hidden rounded-[8px] border border-accent px-2 py-[5px]"
                  style={{ top: preview.top, height: preview.h, insetInlineStart: 2, width: "calc(100% - 5px)",
                    background: "color-mix(in oklab, var(--tone-sky) 22%, var(--surface))",
                    color: "color-mix(in oklab, var(--tone-sky) 80%, var(--foreground))" }}>
                  <span className="block text-[12.5px] font-medium leading-[16px]">{p.L.newEvent}</span>
                  <span className="block text-[12px] leading-[15px] opacity-75">{preview.label}</span>
                </div>
              )}
              {p.draft && sameDay(p.draft.day, d) && !preview && (
                <div className="pointer-events-none absolute z-10 overflow-hidden rounded-[8px] border border-accent px-2 py-[5px]"
                  style={{ top: ((minutesOf(p.draft.start) - p.startHour * 60) / 60) * HOUR_H,
                    height: Math.max(18, ((p.draft.end.getTime() - p.draft.start.getTime()) / 3600000) * HOUR_H - 2),
                    insetInlineStart: 2, width: "calc(100% - 5px)",
                    background: "color-mix(in oklab, var(--tone-sky) 22%, var(--surface))",
                    color: "color-mix(in oklab, var(--tone-sky) 80%, var(--foreground))" }}>
                  <span className="block text-[12.5px] font-medium leading-[16px]">{p.L.newEvent}</span>
                  <span className="block text-[12px] leading-[15px] opacity-75">{fmtRange(p.draft.start, p.draft.end, p.locale)}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
function startOfDayMs(d: Date): number { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime(); }
function startOfDayDate(d: Date): Date { return new Date(startOfDayMs(d)); }
