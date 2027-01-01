import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { LogOut } from "lucide-react";
import {
  ArrowUpDownGlyph, Calendar17Glyph, ChevronDownGlyph, ChevronRightGlyph,
  DottedCalendarGlyph, InboxTrayGlyph, KeyboardGlyph, LayersGlyph,
  PanelLeftGlyph, UserPlusGlyph, UsersGlyph,
} from "./glyphs";
import { cn } from "./cn";
import { addDays, fmt, gridDays, monthTitle } from "./dates";
import type { MonthCalendarLabels } from "./labels";
import type { CalendarPerson, CalendarSource } from "./types";
import { CalIcon, PersonOrb, WorkspaceMark } from "./ui";

export type CalendarView = "calendar" | "upcoming" | "invitations";

export interface SidebarProps {
  labels: MonthCalendarLabels;
  locale: string;
  view: CalendarView;
  onView: (view: CalendarView) => void;
  invitations: number;
  month: string;
  selected: string;
  today: string;
  weekStartsOn: 0 | 1;
  onSelectDay: (date: string) => void;
  calendars: CalendarSource[];
  counts: Record<string, number>;
  hidden: Set<string>;
  onToggleCalendar: (id: string) => void;
  onOnlyCalendar: (id: string) => void;
  team: CalendarPerson[];
  teamOpen: boolean;
  onTeamOpen: () => void;
  teammate: string | null;
  onTeammate: (id: string | null) => void;
  onAddTeammate: () => void;
  user?: CalendarPerson;
  onCollapse?: () => void;
  mondayStart: boolean;
  onMondayStart: (value: boolean) => void;
  showWeekends: boolean;
  onShowWeekends: (value: boolean) => void;
  onShortcuts: () => void;
}

const rowCls = "flex h-8 w-full items-center gap-2.5 rounded-[8px] px-3 text-start text-[13px] leading-[18.2px] text-secondary transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]";
const menuCls = "z-50 w-[288px] rounded-[14px] border border-border bg-surface-raised p-1.5 shadow-floating";
const menuItemCls = "flex h-9 cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 text-[13px] leading-[18.2px] text-foreground outline-none data-[highlighted]:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]";

function Switch({ on }: { on: boolean }) {
  return (
    <span aria-hidden="true" className={cn("ms-auto flex h-4 w-7 shrink-0 items-center rounded-full p-0.5 transition-colors",
      on ? "justify-end bg-foreground" : "justify-start bg-[color-mix(in_oklab,var(--foreground)_18%,transparent)]")}>
      <span className="size-3 rounded-full bg-background shadow-resting" />
    </span>
  );
}

export function Sidebar(p: SidebarProps) {
  const L = p.labels;
  const days = gridDays(p.month, p.weekStartsOn);
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    fmt(addDays(days[0]!, i), p.locale, { weekday: "narrow" }));
  const nav: Array<{ view: CalendarView; label: string; icon: typeof DottedCalendarGlyph; count?: number }> = [
    { view: "calendar", label: L.calendar, icon: DottedCalendarGlyph },
    { view: "upcoming", label: L.upcoming, icon: Calendar17Glyph },
    { view: "invitations", label: L.invitations, icon: InboxTrayGlyph, count: p.invitations },
  ];
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-1 px-2 pt-2.5">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button type="button" className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-[10px] px-2 text-start hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] data-[state=open]:bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)]">
              <WorkspaceMark size={24} className="text-foreground" />
              <span className="truncate text-[13px] font-medium leading-[18.2px] text-foreground">{L.workspace}</span>
              <ChevronDownGlyph size={14} className="shrink-0 text-muted" />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content className={menuCls} align="start" sideOffset={4}>
              <DropdownMenu.Item className={menuItemCls} onSelect={(e) => { e.preventDefault(); p.onMondayStart(!p.mondayStart); }}>
                <Calendar17Glyph size={16} className="shrink-0 text-secondary" /> {L.mondayStart} <Switch on={p.mondayStart} />
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItemCls} onSelect={(e) => { e.preventDefault(); p.onShowWeekends(!p.showWeekends); }}>
                <DottedCalendarGlyph size={16} className="shrink-0 text-secondary" /> {L.showWeekends} <Switch on={p.showWeekends} />
              </DropdownMenu.Item>
              <DropdownMenu.Separator className="my-1 h-px bg-border" />
              <DropdownMenu.Item className={menuItemCls} onSelect={p.onShortcuts}>
                <KeyboardGlyph size={16} className="shrink-0 text-secondary" />
                <span className="flex-1">{L.keyboardShortcuts}</span>
                <span className="text-[12px] text-muted">?</span>
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItemCls}><LayersGlyph size={16} className="shrink-0 text-secondary" /> {L.workspace} Labs</DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
        {p.onCollapse ? (
          <button type="button" aria-label={L.collapseSidebar} title={L.collapseSidebar} onClick={p.onCollapse}
            className="grid size-8 shrink-0 place-items-center rounded-[12px] text-secondary hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] hover:text-foreground">
            <PanelLeftGlyph size={16} />
          </button>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2 [mask-image:linear-gradient(to_bottom,black_calc(100%-28px),transparent)]">
        <nav className="mt-1.5 flex flex-col gap-px" aria-label={L.calendar}>
          {nav.map(({ view, label, icon: Icon, count }) => (
            <button key={view} type="button" onClick={() => p.onView(view)} aria-current={p.view === view || undefined}
              className={cn(rowCls, p.view === view && !p.teammate && "bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)] text-foreground")}>
              <Icon size={16} strokeWidth={1.6} className="shrink-0" />
              <span className="flex-1 truncate">{label}</span>
              {count ? <span className="text-[12px] text-muted">{count}</span> : null}
            </button>
          ))}
        </nav>

        <div className="mt-4 flex items-center gap-2.5 px-3 text-[12px] font-medium leading-[16.8px] text-muted">
          <DottedCalendarGlyph size={16} className="shrink-0" />
          <span>{L.jumpToDate}</span>
        </div>
        <div className="mt-3 px-2.5 text-[13px] font-medium leading-4 text-foreground">
          <bdi dir="ltr">{monthTitle(p.month, p.locale)}</bdi>
        </div>
        <div className="mt-[9px] px-1 pb-2">
          <div className="grid grid-cols-7">
            {weekdays.map((w, i) => (
              <span key={i} className="grid h-[26px] place-items-center text-[12px] leading-[16.8px] text-muted">{w}</span>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-y-1">
            {days.map((day) => {
              const inMonth = day.startsWith(p.month);
              const isSelected = day === p.selected;
              return (
                <button key={day} type="button" onClick={() => p.onSelectDay(day)}
                  aria-label={fmt(day, p.locale, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
                  className={cn("mx-auto grid size-[26px] place-items-center rounded-full text-[12px] leading-[16.8px] transition-colors",
                    isSelected ? "bg-[color-mix(in_oklab,var(--foreground)_82%,var(--background))] font-medium text-background"
                      : inMonth ? "text-foreground hover:bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)]"
                      : "text-muted hover:bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)]")}>
                  {Number(day.slice(8))}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex h-[22px] items-center gap-2.5 px-3 text-[13px] leading-[18.2px] text-muted">
          <LayersGlyph size={16} className="shrink-0" />
          <span>{L.myCalendars}</span>
        </div>
        <ul className="mt-1 flex flex-col gap-px">
          {p.calendars.map((cal) => {
            const off = p.hidden.has(cal.id);
            return (
              <li key={cal.id} className="group relative">
                <button type="button" aria-pressed={!off} onClick={() => p.onToggleCalendar(cal.id)}
                  className={cn(rowCls, off && "opacity-45")}>
                  <CalIcon calendar={cal} size={16} />
                  <span className="flex-1 truncate">{cal.name}</span>
                  <span className="text-[12px] text-muted group-hover:opacity-0">{p.counts[cal.id] ?? 0}</span>
                </button>
                <button type="button" aria-label={`${L.only}: ${cal.name}`} onClick={() => p.onOnlyCalendar(cal.id)}
                  className="absolute end-0 top-0 h-8 rounded-[12px] px-3 text-[13px] leading-[18.2px] text-secondary opacity-0 transition-opacity hover:text-foreground focus:opacity-100 group-hover:opacity-100">
                  {L.only}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-1 flex items-start gap-1">
          <button type="button" onClick={p.onTeamOpen} aria-expanded={p.teamOpen}
            className="mt-2.5 flex h-[22px] min-w-0 flex-1 items-center gap-2.5 rounded-[6px] px-3 text-start text-[13px] leading-[18.2px] text-muted hover:text-foreground">
            <UsersGlyph size={16} className="shrink-0" />
            <span className="truncate">{L.teamCalendars}</span>
            {p.teamOpen ? null
              : <ChevronRightGlyph size={14} className="shrink-0 rtl:-scale-x-100" />}
          </button>
          <button type="button" aria-label={L.addTeammate} title={L.addTeammate} onClick={p.onAddTeammate}
            className="grid size-8 shrink-0 place-items-center rounded-[12px] text-secondary hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] hover:text-foreground">
            <UserPlusGlyph size={14} />
          </button>
        </div>
        {p.teamOpen ? (
          <ul className="mt-1 flex flex-col gap-px">
            {p.team.map((person) => (
              <li key={person.id}>
                <button type="button" aria-pressed={p.teammate === person.id}
                  onClick={() => p.onTeammate(p.teammate === person.id ? null : person.id)}
                  className={cn(rowCls, p.teammate === person.id && "bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)] text-foreground")}>
                  <PersonOrb person={person} size={16} />
                  <span className="flex-1 truncate">{person.name}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="px-2 pb-2 pt-2">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button type="button" className="flex h-11 w-full items-center gap-2 rounded-[10px] px-1.5 text-start hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] data-[state=open]:bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)]">
              <PersonOrb person={p.user} size={28} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium leading-[17.5px] text-foreground">{p.user?.name}</span>
                <span className="block truncate text-[12px] leading-[16.8px] text-muted"><bdi dir="ltr">{p.user?.email}</bdi></span>
              </span>
              <ArrowUpDownGlyph size={14} className="shrink-0 text-muted" />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content className={cn(menuCls, "w-64")} align="start" side="top" sideOffset={6}>
              <div className="flex items-center gap-2.5 px-2 pb-2.5 pt-1.5">
                <PersonOrb person={p.user} size={28} />
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium leading-[17.5px] text-foreground">{p.user?.name}</span>
                  <span className="block truncate text-[12px] leading-[16.8px] text-muted"><bdi dir="ltr">{p.user?.email}</bdi></span>
                </span>
              </div>
              <DropdownMenu.Separator className="my-[1.5px] h-px bg-border" />
              <DropdownMenu.Item className={menuItemCls}><LogOut size={16} strokeWidth={1.6} className="shrink-0 text-secondary rtl:-scale-x-100" /> {L.signOut}</DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </div>
  );
}
