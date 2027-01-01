import { AnimatePresence, motion, useReducedMotion } from "motion/react"; import { X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CalendarHeader, CollapsedRail, CompactMonth, ShortcutsDialog } from "./chrome";
import { cn } from "./cn";
import { SAMPLE_CALENDARS, SAMPLE_EVENTS, SAMPLE_PEOPLE, SAMPLE_TODAY } from "./data";
import { addDays, diffDays, monthOf } from "./dates";
import { MonthGrid } from "./grid";
import { useCalendarKeyboard } from "./keyboard";
import { DEFAULT_LABELS } from "./labels";
import { motionTokens, pickTransition } from "./motion";
import { DayPanel } from "./panel-day"; import { EventPanel } from "./panel-event"; import { NewEventPanel } from "./panel-new";
import { Sidebar, type CalendarView } from "./sidebar";
import type { CalendarEvent, CalendarPanel, CalendarPerson, CalendarReply, MonthCalendarProps } from "./types";
import { InvitationsView, UpcomingView } from "./views";

type Toast = { message: string; action?: string; run?: () => void } | null;

export function MonthCalendar(props: MonthCalendarProps) {
  const L = { ...DEFAULT_LABELS, ...props.labels };
  const locale = props.locale ?? "en-US";
  const today = props.today ?? SAMPLE_TODAY;
  const userId = props.userId ?? "emma-collins";
  const calendars = props.calendars ?? SAMPLE_CALENDARS;
  const people = props.people ?? SAMPLE_PEOPLE;
  const [events, setEvents] = useState<CalendarEvent[]>(props.events ?? SAMPLE_EVENTS);
  const [monthState, setMonthState] = useState(props.defaultMonth ?? monthOf(today));
  const month = props.month ?? monthState;
  const [view, setView] = useState<CalendarView>("calendar");
  const [selected, setSelected] = useState(today);
  const [panel, setPanel] = useState<CalendarPanel>(null);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState("");
  const [teammate, setTeammate] = useState<string | null>(null);
  const [teamOpen, setTeamOpen] = useState(false);
  const [teamIds, setTeamIds] = useState<string[]>(people.filter((p) => p.id !== userId).slice(0, 5).map((p) => p.id));
  const [collapsed, setCollapsed] = useState(false); const [sheet, setSheet] = useState(false);
  const [weekStartsOn, setWeekStartsOn] = useState<0 | 1>(props.weekStartsOn ?? 1);
  const [showWeekends, setShowWeekends] = useState(props.showWeekends ?? true);
  const [shortcuts, setShortcuts] = useState(false); const [toast, setToast] = useState<Toast>(null);
  const [focusedEvent, setFocusedEvent] = useState<string | null>(null);
  const [width, setWidth] = useState(1440);
  const [gridHeight, setGridHeight] = useState(829);
  const rootRef = useRef<HTMLDivElement>(null); const filterRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => {
      setWidth(el.clientWidth);
      const grid = el.querySelector<HTMLElement>("[data-month-grid]");
      if (grid) setGridHeight(grid.clientHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [view, panel, collapsed]);

  const calMap = useMemo(() => new Map(calendars.map((c) => [c.id, c])), [calendars]);
  const peopleMap = useMemo(() => new Map(people.map((p) => [p.id, p])), [people]);
  const visible = useMemo(() => events.filter((e) => !hidden.has(e.calendarId)
    && (!filter || e.title.toLowerCase().includes(filter.toLowerCase()))
    && (!teammate || e.organizer === teammate || e.attendees?.some((a) => a.id === teammate))),
  [events, hidden, filter, teammate]);
  const counts = useMemo(() => {
    const out: Record<string, number> = {};
    for (const e of events) {
      if (monthOf(e.start) !== month) continue;
      if (teammate && e.organizer !== teammate && !e.attendees?.some((a) => a.id === teammate)) continue;
      out[e.calendarId] = (out[e.calendarId] ?? 0) + 1;
    }
    return out;
  }, [events, month, teammate]);
  const monthCount = visible.filter((e) => monthOf(e.start) === month).length;
  const invitations = events.filter((e) => e.rsvp === "pending").length;

  const showToast = useCallback((message: string, action?: string, run?: () => void) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ message, action, run });
    toastTimer.current = setTimeout(() => setToast(null), 6000);
  }, []);
  const setMonth = useCallback((next: string) => {
    setMonthState(next);
    props.onMonthChange?.(next);
  }, [props]);
  const selectDay = useCallback((date: string, open: boolean) => {
    setSelected(date);
    if (monthOf(date) !== month) setMonth(monthOf(date));
    if (open) setPanel({ kind: "day", date });
  }, [month, setMonth]);
  const updateEvent = useCallback((next: CalendarEvent) => {
    setEvents((prev) => prev.map((e) => (e.id === next.id ? next : e)));
    props.onEventChange?.(next);
  }, [props]);
  const deleteEvent = useCallback((event: CalendarEvent) => {
    setEvents((prev) => prev.filter((e) => e.id !== event.id));
    setPanel({ kind: "day", date: event.start });
    void props.onEventDelete?.(event);
    showToast(L.eventDeleted, L.undo, () => {
      setEvents((prev) => [...prev, event]);
      void props.onEventCreate?.(event);
    });
  }, [L.eventDeleted, L.undo, props, showToast]);
  const moveEvent = useCallback((event: CalendarEvent, start: string) => {
    const delta = diffDays(event.start, start);
    updateEvent({ ...event, start, ...(event.end ? { end: addDays(event.end, delta) } : {}) });
    setSelected(start);
    showToast(L.eventMoved, L.undo, () => updateEvent(event));
  }, [L.eventMoved, L.undo, showToast, updateEvent]);
  const reply = useCallback((event: CalendarEvent, value: CalendarReply) => {
    updateEvent({ ...event, rsvp: value,
      attendees: event.attendees?.map((a) => (a.id === userId ? { ...a, status: value } : a)) });
    showToast(L.replySent);
  }, [L.replySent, showToast, updateEvent, userId]);
  const createEvent = useCallback(async (event: CalendarEvent) => {
    await props.onEventCreate?.(event);
    setEvents((prev) => [...prev, event]);
    setSelected(event.start);
    setPanel({ kind: "day", date: event.start });
    showToast(L.eventCreated, L.undo, () => setEvents((prev) => prev.filter((e) => e.id !== event.id)));
  }, [L.eventCreated, L.undo, props, showToast]);

  useCalendarKeyboard({ events, focusedEvent, month, panel, selected, today, width, filterRef,
    selectDay, setMonth, setPanel, setSheet, setShortcuts, moveEvent, deleteEvent });

  const docked = width >= 1080;
  const compact = width < 560;
  const panelEvent = panel?.kind === "event" ? events.find((e) => e.id === panel.id) : undefined;
  const viewsProps = { labels: L, locale, today, events: visible, calendars: calMap, people: peopleMap, userId,
    onOpenEvent: (e: CalendarEvent) => { setSelected((prev) => (prev >= e.start && prev <= (e.end ?? e.start) ? prev : e.start));
      setPanel({ kind: "event", id: e.id }); },
    onReply: reply,
    onViewInCalendar: (e: CalendarEvent) => { setView("calendar"); selectDay(e.start, false); setPanel({ kind: "event", id: e.id }); } };
  const panelContent = panel?.kind === "day" ? (
    <DayPanel labels={L} locale={locale} date={panel.date} today={today}
      events={visible.filter((e) => e.start <= panel.date && (e.end ?? e.start) >= panel.date)}
      calendars={calMap} onOpenEvent={viewsProps.onOpenEvent}
      onBlockFocus={(date, start, end) => void createEvent({ id: `focus-${Date.now()}`, title: L.focusTime,
        calendarId: calendars[0]?.id ?? "work", start: date, time: start, endTime: end })}
      onNewEvent={(date) => setPanel({ kind: "new", date })} />
  ) : panel?.kind === "event" && panelEvent ? (
    <EventPanel labels={L} locale={locale} event={panelEvent} contextDate={selected >= panelEvent.start && selected <= (panelEvent.end ?? panelEvent.start) ? selected : panelEvent.start} calendars={calendars} people={peopleMap} userId={userId}
      onBack={() => setPanel({ kind: "day", date: panelEvent.start })} onDelete={deleteEvent} onReply={reply}
      onCalendarChange={(e, calendarId) => updateEvent({ ...e, calendarId })} />
  ) : panel?.kind === "new" ? (
    <NewEventPanel labels={L} locale={locale} date={panel.date} endDate={panel.endDate}
      calendars={calendars} people={people} userId={userId}
      onCancel={() => setPanel({ kind: "day", date: panel.date })} onSave={createEvent} />
  ) : null;
  const sidebar = (
    <Sidebar labels={L} locale={locale} view={view} invitations={invitations}
      onView={(v) => { setView(v); if (v === "calendar") setTeammate(null); setSheet(false); }}
      month={month} selected={selected} today={today} weekStartsOn={weekStartsOn}
      onSelectDay={(date) => { selectDay(date, false); setView("calendar"); setSheet(false); }}
      calendars={calendars} counts={counts} hidden={hidden}
      onToggleCalendar={(id) => setHidden((prev) => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; })}
      onOnlyCalendar={(id) => setHidden(new Set(calendars.map((c) => c.id).filter((c) => c !== id)))}
      team={teamIds.map((id) => peopleMap.get(id)).filter((p): p is CalendarPerson => Boolean(p))}
      teamOpen={teamOpen} onTeamOpen={() => setTeamOpen(!teamOpen)}
      teammate={teammate} onTeammate={setTeammate}
      onAddTeammate={() => {
        const next = people.find((person) => person.id === "mateo-alvarez" && !teamIds.includes(person.id))
          ?? people.find((person) => person.id !== userId && !teamIds.includes(person.id));
        if (!next) return;
        setTeamIds([...teamIds, next.id]);
        showToast(L.addedCalendar.replace("{name}", next.name), L.open, () => setTeammate(next.id));
      }}
      user={peopleMap.get(userId)} onCollapse={width >= 900 ? () => setCollapsed(true) : undefined}
      mondayStart={weekStartsOn === 1} onMondayStart={(v) => setWeekStartsOn(v ? 1 : 0)}
      showWeekends={showWeekends} onShowWeekends={setShowWeekends}
      onShortcuts={() => setShortcuts(true)} />
  );

  return (
    <div ref={rootRef} className={cn("relative flex h-full min-h-0 w-full bg-[color-mix(in_oklab,var(--foreground)_1.6%,var(--background))] font-sans text-[13px] leading-[18.2px] tracking-[-0.13px] text-foreground", props.className)}>
      {width >= 900 && !collapsed ? <aside className="w-[248px] shrink-0">{sidebar}</aside> : null}
      {width >= 900 && collapsed ? (
        <CollapsedRail labels={L} view={view} user={peopleMap.get(userId)}
          onView={setView} onExpand={() => setCollapsed(false)} />
      ) : null}
      {width < 900 && sheet ? (
        <div className="fixed inset-0 z-40">
          <button type="button" aria-label={L.close} className="absolute inset-0 bg-black/30" onClick={() => setSheet(false)} />
          <aside className="absolute inset-y-0 start-0 w-[288px] bg-[color-mix(in_oklab,var(--foreground)_1.6%,var(--background))] shadow-floating">{sidebar}</aside>
        </div>
      ) : null}
      <div className={cn("flex min-w-0 flex-1", width >= 900 ? "gap-2 py-2 pe-2" : "")}>
        <main className={cn("relative flex min-w-0 flex-1 flex-col overflow-hidden bg-surface",
          width >= 900 && "rounded-[12px] border border-border shadow-resting")}>
          <CalendarHeader labels={L} locale={locale} view={view} month={month} monthCount={monthCount}
            invitations={invitations} filter={filter} onFilter={setFilter} filterRef={filterRef}
            compact={compact} narrow={width < 900} panelOpen={Boolean(panel)} onMenu={() => setSheet(true)}
            teammateName={teammate ? peopleMap.get(teammate)?.name : null} onClearTeammate={() => setTeammate(null)}
            onMonth={setMonth} onToday={() => selectDay(today, false)}
            onNew={() => setPanel({ kind: "new", date: selected })}
            onTogglePanel={() => setPanel(panel ? null : { kind: "day", date: selected })} />
          {view === "upcoming" ? <UpcomingView {...viewsProps} />
            : view === "invitations" ? <InvitationsView {...viewsProps} />
            : compact ? (
              <CompactMonth labels={L} locale={locale} month={month} weekStartsOn={weekStartsOn}
                selected={selected} today={today} events={visible} calendars={calMap} viewsProps={viewsProps}
                onSelect={setSelected} onNew={(date) => setPanel({ kind: "new", date })} />
            ) : (
              <motion.div key={month} data-month-grid
                initial={reduced ? false : { opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }}
                transition={pickTransition(reduced, motionTokens.spring.smooth)} className="flex min-h-0 flex-1 flex-col">
                <MonthGrid labels={L} locale={locale} month={month} weekStartsOn={weekStartsOn}
                  showWeekends={showWeekends} events={visible} calendars={calMap}
                  selected={selected} today={today} rowHeight={Math.max(60, (gridHeight - 32) / 6)}
                  onSelectDay={selectDay} onOpenEvent={viewsProps.onOpenEvent} onMoveEvent={moveEvent}
                  onPlanRange={(start, endDate) => { setSelected(start); setPanel({ kind: "new", date: start, endDate }); }}
                  onMore={(date) => selectDay(date, true)}
                  focusedEvent={focusedEvent} onFocusEvent={setFocusedEvent} />
              </motion.div>
            )}
        </main>
        {panel && docked ? (
          <aside className="w-[340px] shrink-0 overflow-hidden rounded-[12px] border border-border bg-surface shadow-resting">
            {panelContent}
          </aside>
        ) : null}
      </div>
      {panel && !docked ? (
        <div className="fixed inset-0 z-40">
          <button type="button" aria-label={L.close} className="absolute inset-0 bg-black/30" onClick={() => setPanel(null)} />
          <aside className="absolute inset-y-0 end-0 w-[min(390px,100%)] bg-surface shadow-floating">{panelContent}</aside>
        </div>
      ) : null}
      <AnimatePresence>
        {toast ? (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
            transition={pickTransition(reduced, motionTokens.spring.snappy)}
            className="fixed bottom-5 start-1/2 z-50 flex h-11 -translate-x-1/2 items-center gap-3 rounded-[14px] bg-foreground px-4 text-[13px] leading-[18.2px] text-background shadow-floating rtl:translate-x-1/2">
            <span>{toast.message}</span>
            {toast.action ? (
              <button type="button" className="font-medium underline-offset-2 hover:underline"
                onClick={() => { toast.run?.(); setToast(null); }}>{toast.action}</button>
            ) : null}
            <button type="button" aria-label={L.close} onClick={() => setToast(null)} className="grid size-6 place-items-center rounded-full opacity-70 hover:opacity-100"><X size={14} strokeWidth={1.6} /></button>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <span aria-live="polite" className="sr-only">{toast?.message ?? ""}</span>
      <ShortcutsDialog labels={L} open={shortcuts} onOpenChange={setShortcuts} />
    </div>
  );
}
