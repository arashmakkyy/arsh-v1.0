import { X } from "lucide-react"; import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "./cn";
import { SAMPLE_CALENDARS, SAMPLE_TODAY, sampleEvents } from "./data";
import { addDays, at, fmtRange, isoWeek, sameDay, startOfDay, startOfWeek } from "./dates";
import { CalendarGlyph, LayersGlyph } from "./glyphs"; import { WeekGrid, type DraftState } from "./grid";
import { CalendarHeader, Segmented } from "./header";
import { handleCalendarKey } from "./keyboard";
import { DEFAULT_LABELS } from "./labels";
import { AgendaPanel, InvitesPage, NewLinkButton, PageHeader, SchedulingPage } from "./pages";
import { EventDetails, QuickCreate } from "./popover";
import { Sidebar } from "./sidebar"; import { Toast, type ToastState } from "./toast";
import { IconButton, Orb, WorkspaceMark } from "./ui";
import type { CalendarBoardProps, CalendarEvent, CalendarPage, CalendarView, Rsvp, WeekCalendarProps } from "./types";

let uid = 0;
export function WeekCalendar(props: WeekCalendarProps) { return <Shell {...props} />; }
export function CalendarBoard(props: CalendarBoardProps) { return <Shell {...props} />; }

function Shell(props: CalendarBoardProps) {
  const L = { ...DEFAULT_LABELS, ...props.labels }, locale = props.locale ?? "en-US";
  const sample = !props.events && !props.defaultEvents;
  const today = sample ? SAMPLE_TODAY : startOfDay(new Date());
  const calendars = props.calendars ?? SAMPLE_CALENDARS;
  const [eventsState, setEventsState] = useState<CalendarEvent[]>(() => props.defaultEvents ?? sampleEvents());
  const events = props.events ?? eventsState;
  const [page, setPage] = useState<CalendarPage>(props.defaultPage ?? "calendar");
  const [view, setViewState] = useState<CalendarView>(props.defaultView ?? "week");
  const [focused, setFocused] = useState<Date>(() => startOfDay(props.defaultDate ?? today));
  const [weekStartsOn, setWeekStartsOn] = useState(props.weekStartsOn ?? 1);
  const [hiddenState, setHiddenState] = useState<Set<string>>(
    () => new Set(calendars.filter((c) => c.hidden).map((c) => c.id)));
  const hidden = props.hidden ?? hiddenState;
  const [collapsed, setCollapsed] = useState(false), [sheet, setSheet] = useState(false);
  const [agenda, setAgenda] = useState(false), [personalOnly, setPersonalOnly] = useState(false);
  const [selected, setSelected] = useState<{ e: CalendarEvent; rect: DOMRect } | null>(null);
  const [draft, setDraft] = useState<{ d: DraftState; rect: DOMRect } | null>(null);
  const [toast, setToast] = useState<ToastState>(null), [width, setWidth] = useState(1440);
  const rootRef = useRef<HTMLDivElement>(null);
  const undoRef = useRef<Array<() => void>>([]);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startHour = props.startHour ?? 0, endHour = props.endHour ?? 24;
  const compact = width < 900, narrow = width < 640;

  useEffect(() => {
    const el = rootRef.current; if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el); setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const setEvents = useCallback((next: CalendarEvent[]) => {
    setEventsState(next); props.onEventsChange?.(next);
  }, [props]);
  const showToast = (message: string, run?: () => void) => {
    setToast({ message, run });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 6000);
  };
  const setView = (v: CalendarView) => { setViewState(v); props.onViewChange?.(v); };
  const days = useMemo(() => {
    if (view === "day") return [focused];
    if (view === "3day" || (narrow && view !== "agenda")) return [0, 1, 2].map((i) => addDays(focused, i));
    const start = startOfWeek(focused, weekStartsOn);
    return Array.from({ length: view === "workweek" ? 5 : 7 }, (_, i) => addDays(start, i));
  }, [view, focused, weekStartsOn, narrow]);
  const visible = events.filter((e) => !hidden.has(e.calendarId)
    && (!personalOnly || ["personal", "travel"].includes(e.calendarId)));
  const invites = events.filter((e) => e.attendees?.some((a) => a.person.name === "Emma Collins" && a.rsvp === "waiting"));
  const replies = events.filter((e) => (e.attendees?.length ?? 0) >= 2 && (e.organizer?.name === "Emma Collins" || e.attendees?.some((a) => a.person.name === "Emma Collins" && a.rsvp !== "waiting"))
    && e.start >= startOfWeek(today, weekStartsOn) && e.start < addDays(startOfWeek(today, weekStartsOn), 7))
    .sort((a, b) => a.start.getTime() - b.start.getTime());
  const title = useMemo(() => {
    const md = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" });
    if (view === "day") return new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric" }).format(focused);
    const a = days[0]!, b = days[days.length - 1]!;
    return `${md.format(a)} to ${a.getMonth() === b.getMonth() ? b.getDate() : md.format(b)}, ${b.getFullYear()}`;
  }, [view, focused, days, locale]);
  const step = view === "day" ? 1 : view === "3day" || narrow ? 3 : 7;
  const move = (dir: number) => setFocused((f) => addDays(f, dir * step));
  const update = (next: CalendarEvent, prev: CalendarEvent) => {
    setEvents(events.map((e) => e.id === next.id ? next : e));
    props.onUpdate?.(next, prev);
    undoRef.current.push(() => setEvents(events));
  };
  const respond = (e: CalendarEvent, rsvp: Rsvp) => {
    const next = { ...e, rsvp, attendees: e.attendees?.map((a) =>
      a.person.name === "Emma Collins" ? { ...a, rsvp } : a) };
    setEvents(events.map((x) => x.id === e.id ? next : x));
    props.onRespond?.(next, rsvp);
    setSelected((s) => s && s.e.id === e.id ? { ...s, e: next } : s);
  };
  const remove = (e: CalendarEvent) => {
    setEvents(events.filter((x) => x.id !== e.id));
    props.onDelete?.(e);
    undoRef.current.push(() => { setEvents(events); props.onCreate?.(e); });
    showToast(L.eventDeleted, () => { setEvents(events); props.onCreate?.(e); setToast(null); });
  };
  const create = (titleText: string, calendarId: string) => {
    if (!draft) return;
    const e: CalendarEvent = { id: `event-${Date.now()}-${uid++}`, title: titleText,
      start: draft.d.start, end: draft.d.end, calendarId };
    setEvents([...events, e]); props.onCreate?.(e); setDraft(null);
  };
  const newEvent = () => {
    const start = at(focused, 12), end = at(focused, 13);
    const root = rootRef.current?.getBoundingClientRect();
    const sideW = compact ? 0 : collapsed ? 56 : 248, gutter = narrow ? 44 : 61;
    const colW = (width - sideW - (narrow ? 0 : 8) - gutter) / Math.max(1, days.length);
    const idx = Math.max(0, days.findIndex((d) => sameDay(d, focused)));
    const gridTop = (root?.top ?? 0) + (narrow ? 147 : 152);
    const draftTop = gridTop + (12 - startHour) * 52 - Math.max(0, (8 - startHour) * 52 - 9);
    setPage("calendar");
    setDraft({ d: { day: focused, start, end },
      rect: new DOMRect((root?.left ?? 0) + sideW + gutter + idx * colW, draftTop, colW, 52) });
  };
  useEffect(() => {
    if (props.controllerRef && typeof props.controllerRef === "object")
      (props.controllerRef as { current: unknown }).current = {
        previous: () => move(-1), next: () => move(1), today: () => setFocused(today),
        setView, newEvent, goToDay: (d: Date) => setFocused(startOfDay(d)),
        openEvent: (id: string) => { const e = events.find((x) => x.id === id); if (e) setSelected({ e, rect: new DOMRect(width / 2, 200, 160, 50) }); },
      };
  });
  useEffect(() => {
    props.onChromeChange?.({ title, month: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(focused),
      view, availableViews: ["week", "workweek", "day", "3day", "agenda"], visibleDays: days, today,
      canGoToday: !sameDay(focused, today) });
  }, [title, view, days, focused]); // eslint-disable-line react-hooks/exhaustive-deps
  const onKeyDown = (ev: React.KeyboardEvent) => handleCalendarKey(ev, {
    move, today, setFocused, newEvent, setView, selected, setSelected, update, remove,
    undo: () => undoRef.current.pop()?.(),
    closeAll: () => { setSelected(null); setDraft(null); setSheet(false); },
  });
  const sidebarProps = {
    L, locale, today, focused, weekStartsOn, calendars, hidden, inviteCount: invites.length,
    onToggleCalendar: (id: string) => {
      const next = new Set(hidden); if (next.has(id)) next.delete(id); else next.add(id);
      setHiddenState(next); props.onHiddenChange?.(next);
    },
    onPickDay: (d: Date) => { setFocused(d); setPage("calendar"); setSheet(false); },
    onNewEvent: newEvent, onCollapse: () => compact ? setSheet(false) : setCollapsed(true),
    page, onPage: (p: CalendarPage) => { setPage(p); setSheet(false); },
    sundayStart: weekStartsOn === 0, onSundayStart: (v: boolean) => setWeekStartsOn(v ? 0 : 1),
    personalOnly, onPersonalOnly: setPersonalOnly,
  };
  const tzLabel = props.timeZone
    ? new Intl.DateTimeFormat(locale, { timeZone: props.timeZone, timeZoneName: "short" }).formatToParts(today)
        .find((x) => x.type === "timeZoneName")?.value ?? "UTC"
    : "UTC";
  return (
    <div ref={rootRef} onKeyDown={onKeyDown} tabIndex={-1}
      className={cn("relative flex h-full min-h-0 w-full overflow-hidden bg-[color-mix(in_oklab,var(--foreground)_1.6%,var(--background))] text-foreground outline-none", props.className)}>
      {!compact && !collapsed && (
        <aside className="w-[248px] shrink-0"><Sidebar {...sidebarProps} /></aside>
      )}
      {!compact && collapsed && (
        <div className="flex w-[56px] shrink-0 flex-col items-center gap-1 py-2">
          <button type="button" aria-label={L.expandSidebar} onClick={() => setCollapsed(false)}
            className="grid size-9 place-items-center rounded-[10px] hover:bg-surface-muted"><WorkspaceMark size={22} /></button>
          <IconButton label={L.calendar} onClick={() => { setCollapsed(false); setPage("calendar"); }}><CalendarGlyph size={16} /></IconButton>
          <IconButton label={L.calendars} onClick={() => setCollapsed(false)}><LayersGlyph size={16} /></IconButton>
          <span className="flex-1" />
          <Orb name="Emma Collins" size={28} vivid />
        </div>
      )}
      <div className={cn("flex min-w-0 flex-1 gap-2", narrow ? "p-0" : compact ? "p-2" : "p-2 ps-0")}>
        <main className={cn("flex min-w-0 flex-1 flex-col overflow-hidden bg-surface",
          narrow ? "rounded-none" : "rounded-[12px] border border-border-subtle")}>
          {page === "calendar" ? (
            <>
              <CalendarHeader L={L} title={title} weekNumber={isoWeek(focused)} view={view}
                narrow={narrow} compact={compact} collapsed={collapsed} agenda={agenda}
                onToday={() => setFocused(today)} onMove={move} onView={setView}
                onNewEvent={newEvent} onToggleAgenda={() => setAgenda((v) => !v)}
                onOpenSidebar={() => setSheet(true)} />
              {narrow && <div className="shrink-0 pb-3 pt-[1px]"><Segmented L={L} view={view} narrow onView={setView} /></div>}
              {view === "agenda" && narrow ? (
                <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {visible.filter((e) => e.start >= focused && e.start < addDays(focused, 7))
                    .sort((a, b) => a.start.getTime() - b.start.getTime()).map((e) => (
                      <button key={e.id} type="button"
                        onClick={(ev) => setSelected({ e, rect: (ev.currentTarget as HTMLElement).getBoundingClientRect() })}
                        className="block w-full rounded-[10px] px-2 py-2.5 text-start hover:bg-surface-muted">
                        <span className="block text-[13.5px] font-medium text-foreground">{e.title}</span>
                        <span className="block text-[12.5px] text-secondary">
                          {new Intl.DateTimeFormat(locale, { weekday: "short", month: "short", day: "numeric" }).format(e.start)} · {fmtRange(e.start, e.end, locale)}
                        </span>
                      </button>
                    ))}
                </div>
              ) : (
                <WeekGrid L={L} locale={locale} days={days} today={today} focused={focused}
                  events={visible} calendars={calendars} startHour={startHour} endHour={endHour}
                  selectedId={selected?.e.id ?? null} draft={draft?.d ?? null} timeZoneLabel={tzLabel} gutter={narrow ? 44 : 61}
                  onFocusDay={setFocused}
                  onEventClick={(e, rect) => { setFocused(startOfDay(e.start)); setSelected({ e, rect }); }}
                  onDraft={(d, rect) => setDraft({ d, rect })}
                  onMove={(e, start, end) => update({ ...e, start, end }, e)}
                  onDeleteKey={() => { if (selected) { remove(selected.e); setSelected(null); } }} />
              )}
            </>
          ) : page === "invites" ? (
            <>
              <PageHeader title={L.invites} sub={`${invites.length} waiting`} />
              <InvitesPage L={L} locale={locale} invites={invites} replies={replies} calendars={calendars}
                onRespond={respond} onOpen={(e, rect) => { setFocused(startOfDay(e.start)); setSelected({ e, rect }); }} />
            </>
          ) : (
            <>
              <PageHeader title={L.scheduling} sub="3 booking links" action={<NewLinkButton L={L} />} />
              <SchedulingPage L={L} />
            </>
          )}
        </main>
        {agenda && !compact && (
          <aside className="w-[288px] shrink-0 overflow-hidden rounded-[12px] border border-border-subtle bg-surface">
            <AgendaPanel L={L} locale={locale} />
          </aside>
        )}
      </div>
      {agenda && compact && (
        <div className="absolute inset-y-0 end-0 z-40 w-[288px] max-w-[85vw] border-s border-border bg-surface shadow-[var(--shadow-floating)]">
          <button type="button" aria-label={L.hideAgenda} onClick={() => setAgenda(false)}
            className="absolute end-3 top-3 grid size-8 place-items-center rounded-full text-secondary hover:bg-surface-muted">
            <X size={16} strokeWidth={1.6} /></button>
          <AgendaPanel L={L} locale={locale} />
        </div>
      )}
      {sheet && compact && (
        <div className="absolute inset-0 z-40">
          <button type="button" aria-label="Close" className="absolute inset-0 bg-foreground/20" onClick={() => setSheet(false)} />
          <aside className="absolute inset-y-0 start-0 w-[280px] max-w-[85vw] bg-[color-mix(in_oklab,var(--foreground)_1.6%,var(--background))] shadow-[var(--shadow-floating)]">
            <Sidebar {...sidebarProps} />
          </aside>
        </div>
      )}
      {selected && (
        <EventDetails key={selected.e.id} L={L} locale={locale} event={selected.e} anchor={selected.rect}
          calendars={calendars} onClose={() => setSelected(null)}
          onSave={(next) => update(next, selected.e)} onDelete={remove} onRespond={respond} />
      )}
      {draft && (
        <QuickCreate L={L} locale={locale} start={draft.d.start} end={draft.d.end} anchor={draft.rect}
          calendars={calendars} onClose={() => setDraft(null)} onSave={create} />
      )}
      <Toast toast={toast} undoLabel={L.undo} />
      <span className="sr-only" aria-live="polite">{title}</span>
    </div>
  );
}
