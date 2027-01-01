import * as Dialog from "@radix-ui/react-dialog";
import { Menu, X } from "lucide-react";
import {
  Calendar17Glyph, ChevronLeftGlyph, ChevronRightGlyph, DottedCalendarGlyph,
  InboxTrayGlyph, LayersGlyph, PanelRightGlyph, PlusGlyph, SearchGlyph, UsersGlyph,
} from "./glyphs";
import type { RefObject } from "react";
import { cn } from "./cn";
import { addMonths, fmt, gridDays, monthTitle, monthTitleShort } from "./dates";
import type { MonthCalendarLabels } from "./labels";
import type { SidebarProps } from "./sidebar";
import type { CalendarEvent, CalendarPerson, CalendarSource } from "./types";
import { IconButton, PersonOrb, WorkspaceMark } from "./ui";
import { EventRow, type ViewsProps } from "./views";

export interface HeaderProps {
  labels: MonthCalendarLabels;
  locale: string;
  view: SidebarProps["view"];
  month: string;
  monthCount: number;
  invitations: number;
  filter: string;
  onFilter: (value: string) => void;
  filterRef: RefObject<HTMLInputElement | null>;
  compact: boolean;
  narrow: boolean;
  panelOpen: boolean;
  teammateName?: string | null;
  onClearTeammate?: () => void;
  onMenu: () => void;
  onMonth: (month: string) => void;
  onToday: () => void;
  onNew: () => void;
  onTogglePanel: () => void;
}

export function CalendarHeader(p: HeaderProps) {
  const L = p.labels;
  const title = p.view === "calendar"
    ? <>{p.teammateName && !p.compact ? (
          <span className="me-2 flex items-center gap-1.5 font-normal text-muted">
            <button type="button" onClick={p.onClearTeammate} className="hover:text-foreground">{L.teamCalendars}</button>
            <ChevronRightGlyph size={13} className="rtl:-scale-x-100" />
            <button type="button" onClick={p.onClearTeammate} className="hover:text-foreground">{p.teammateName}</button>
            <ChevronRightGlyph size={13} className="rtl:-scale-x-100" />
          </span>
        ) : null}
        <bdi dir="ltr">{p.compact ? monthTitleShort(p.month, p.locale) : monthTitle(p.month, p.locale)}</bdi>
        {!p.compact ? <span className="ms-2 text-[12px] font-normal leading-[16.8px] text-muted">{p.monthCount} {L.events}</span> : null}</>
    : p.view === "upcoming"
      ? <>{L.upcoming}<span className="ms-2 text-[12px] font-normal leading-[16.8px] text-muted">{L.nextFourWeeks}</span></>
      : <>{L.invitations}<span className="ms-2 text-[12px] font-normal leading-[16.8px] text-muted">{p.invitations} {L.waitingForReply}</span></>;
  const filterInput = (full: boolean) => (
    <span className={cn("relative", full && "w-full")}>
      <SearchGlyph size={16} className={cn("pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted",
        full ? "start-6" : "start-3 rtl:-translate-x-[156px]")} />
      <input ref={p.filterRef} type="search" value={p.filter} onChange={(e) => p.onFilter(e.target.value)}
        placeholder={L.filterEvents} aria-label={L.filterEvents}
        className={cn("h-[30px] rounded-[14px] bg-transparent pe-2 text-[13px] leading-[18.2px] text-foreground outline-none placeholder:text-muted",
          full ? "w-full ps-10" : "w-[196px] ps-6")} />
    </span>
  );
  return (
    <header className={cn("flex shrink-0 flex-wrap items-center gap-x-2 border-b border-border-subtle",
      p.compact ? "gap-y-2 px-2 py-[13px]" : "h-[53px] px-5 pe-3")}>
      {p.narrow ? (
        <IconButton label={L.openNavigation} onClick={p.onMenu}><Menu size={16} strokeWidth={1.6} /></IconButton>
      ) : null}
      <h1 className="flex items-baseline text-[13px] font-medium leading-4 text-foreground">{title}</h1>
      <span className="flex-1" />
      {p.view !== "invitations" && !p.compact ? filterInput(false) : null}
      {p.view === "calendar" && !p.compact ? (
        <button type="button" onClick={p.onToday}
          className="h-8 rounded-[12px] border border-border bg-surface px-3 text-[13px] leading-[18.2px] text-foreground hover:bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)]">
          {L.today}
        </button>
      ) : null}
      {p.view === "calendar" || p.compact ? (
        <span className="flex">
          <IconButton label={L.previousMonth} className={p.compact ? "w-9" : "w-[42px]"} onClick={() => p.onMonth(addMonths(p.month, -1))}>
            <ChevronLeftGlyph size={16} className="rtl:-scale-x-100" />
          </IconButton>
          <IconButton label={L.nextMonth} className={p.compact ? "w-9" : "w-[42px]"} onClick={() => p.onMonth(addMonths(p.month, 1))}>
            <ChevronRightGlyph size={16} className="rtl:-scale-x-100" />
          </IconButton>
        </span>
      ) : null}
      <button type="button" aria-label={L.newEvent} onClick={p.onNew}
        className={cn("flex h-8 items-center gap-1.5 rounded-[14px] bg-foreground text-[13px] font-medium leading-[18.2px] text-background transition-transform active:scale-[0.97]",
          p.compact ? "w-11 justify-center" : "px-[14.5px]")}>
        <PlusGlyph size={16} />{p.compact ? null : L.newEvent}
      </button>
      <IconButton label={p.panelOpen ? L.hideDay : L.showDay} active={p.panelOpen} onClick={p.onTogglePanel}>
        <PanelRightGlyph size={16} className="rtl:-scale-x-100" />
      </IconButton>
      {p.compact && p.view !== "invitations" ? filterInput(true) : null}
    </header>
  );
}

export interface CompactProps {
  labels: MonthCalendarLabels;
  locale: string;
  month: string;
  weekStartsOn: 0 | 1;
  selected: string;
  today: string;
  events: CalendarEvent[];
  calendars: Map<string, CalendarSource>;
  viewsProps: ViewsProps;
  onSelect: (date: string) => void;
  onNew: (date: string) => void;
}

export function CompactMonth(p: CompactProps) {
  const L = p.labels;
  const days = gridDays(p.month, p.weekStartsOn);
  const dayEvents = p.events.filter((e) => e.start <= p.selected && (e.end ?? e.start) >= p.selected)
    .sort((a, b) => (a.time ?? "") < (b.time ?? "") ? -1 : 1);
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="grid grid-cols-7 border-b border-border-subtle">
        {days.slice(0, 7).map((day) => (
          <span key={day} className="grid h-8 place-items-center text-[12px] leading-[15px] text-muted">
            {fmt(day, p.locale, { weekday: "narrow" })}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((date) => {
          const ticks = p.events.filter((e) => e.start <= date && (e.end ?? e.start) >= date);
          return (
            <button key={date} type="button" data-day={date} onClick={() => p.onSelect(date)}
              aria-label={fmt(date, p.locale, { weekday: "long", month: "long", day: "numeric" })}
              className="flex h-[50px] flex-col items-center justify-start pt-1">
              <span className={cn("grid size-8 place-items-center rounded-full text-[13.5px]",
                date === p.selected ? "bg-[color-mix(in_oklab,var(--foreground)_82%,var(--background))] font-medium text-background"
                  : date.startsWith(p.month) ? "text-foreground" : "text-muted")}>
                {Number(date.slice(8))}
              </span>
              <span className="mt-0.5 flex gap-[3px]" aria-hidden="true">
                {ticks.slice(0, 4).map((e) => (
                  <span key={e.id} className="h-[3px] w-[7px] rounded-full"
                    style={{ background: "color-mix(in oklab, var(--foreground) 60%, transparent)" }} />
                ))}
              </span>
            </button>
          );
        })}
      </div>
      <div className="border-t border-border-subtle px-4 pb-8 pt-3">
        <div className="flex items-center">
          <h2 className="flex-1 text-[14px] font-medium leading-[15.4px] text-foreground">
            {p.selected === p.today ? L.today
              : <bdi dir="ltr">{fmt(p.selected, p.locale, { weekday: "short", month: "short", day: "numeric" })}</bdi>}
          </h2>
          <button type="button" onClick={() => p.onNew(p.selected)}
            className="flex h-8 items-center gap-1 rounded-[14px] border border-border px-3 text-[13px] leading-[18.2px] text-foreground">
            <PlusGlyph size={15} /> {L.add}
          </button>
        </div>
        <div className="mt-2 flex flex-col">
          {dayEvents.map((e) => <EventRow key={e.id} p={p.viewsProps} event={e} />)}
        </div>
      </div>
    </div>
  );
}

const SHORTCUTS: Array<[string, string]> = [
  ["Move between days", "Arrow keys"], ["Open the focused day", "Enter"],
  ["Previous or next month", "Page up, Page down"], ["Jump to today", "T"],
  ["New event on the selected day", "N"], ["Filter events", "/"],
  ["Move the focused event", "Alt and arrows"], ["Delete the focused event", "Del"],
  ["Back to the day", "Esc"], ["Search the sidebar", "⌘K"],
];

export function ShortcutsDialog({ labels: L, open, onOpenChange }: {
  labels: MonthCalendarLabels; open: boolean; onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30" />
        <Dialog.Content aria-describedby={undefined} onOpenAutoFocus={(e) => e.preventDefault()}
          className="fixed start-1/2 top-1/2 z-50 w-[min(420px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 rounded-[16px] border border-border bg-surface-raised px-[18px] pb-2.5 pt-[14px] shadow-floating rtl:translate-x-1/2">
          <div className="flex h-8 items-center">
            <Dialog.Title className="flex-1 text-[15px] font-medium leading-[16.5px] text-foreground">
              {L.keyboardShortcuts}
            </Dialog.Title>
            <Dialog.Close aria-label={L.close}
              className="grid size-8 place-items-center rounded-[12px] text-secondary outline-none hover:text-foreground">
              <X size={16} strokeWidth={1.6} />
            </Dialog.Close>
          </div>
          <ul className="mt-1.5 flex flex-col">
            {SHORTCUTS.map(([action, keys]) => (
              <li key={action} className="flex h-[37px] items-center gap-3 border-b border-border-subtle py-2 last:border-b-0">
                <span className="flex-1 text-[13px] leading-[18.2px] text-secondary">{action}</span>
                <kbd className="flex h-[18px] items-center rounded-[5px] border border-border bg-surface px-1 font-sans text-[11px] font-medium leading-[11px] text-secondary">{keys}</kbd>
              </li>
            ))}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}


export function CollapsedRail({ labels: L, view, user, onView, onExpand }: {
  labels: MonthCalendarLabels;
  view: SidebarProps["view"];
  user?: CalendarPerson;
  onView: (view: SidebarProps["view"]) => void;
  onExpand: () => void;
}) {
  const nav = [
    { view: "calendar" as const, label: L.calendar, icon: DottedCalendarGlyph },
    { view: "upcoming" as const, label: L.upcoming, icon: Calendar17Glyph },
    { view: "invitations" as const, label: L.invitations, icon: InboxTrayGlyph },
  ];
  const railBtn = "relative grid h-8 w-10 place-items-center rounded-[10px] text-secondary hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] hover:text-foreground";
  return (
    <aside className="flex w-14 shrink-0 flex-col items-center px-2 pb-4 pt-2.5">
      <button type="button" aria-label={L.openNavigation} title={L.openNavigation} onClick={onExpand}
        className="grid h-9 w-10 place-items-center rounded-[10px] text-foreground hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]">
        <WorkspaceMark size={24} />
      </button>
      <nav className="mt-1.5 flex flex-col gap-2" aria-label={L.calendar}>
        {nav.map(({ view: v, label, icon: Icon }) => (
          <button key={v} type="button" aria-label={label} title={label} onClick={() => onView(v)}
            aria-current={view === v || undefined}
            className={cn(railBtn, view === v && "bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)] text-foreground")}>
            <Icon size={16} strokeWidth={1.6} />
          </button>
        ))}
      </nav>
      <div className="mt-5 flex flex-col gap-2" aria-hidden="true">
        {[DottedCalendarGlyph, LayersGlyph, UsersGlyph].map((Icon, i) => (
          <span key={i} className={railBtn}><Icon size={16} strokeWidth={1.6} /></span>
        ))}
      </div>
      <span className="flex-1" />
      <PersonOrb person={user} size={28} />
    </aside>
  );
}
