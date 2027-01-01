import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { ChevronDown, ChevronLeft, ChevronRight, LogOut, Plus } from "lucide-react";
import { useState } from "react";
import { cn } from "./cn";
import { monthGrid, sameDay, startOfDay } from "./dates";
import { CalendarGlyph, InboxGlyph, LayersGlyph, LinkGlyph, PanelGlyph, UsersGlyph } from "./glyphs";
import { AccountMark, IconButton, Orb, Switch, WorkspaceMark, toneOf } from "./ui";
import type { CalendarPage, CalendarSource, WeekCalendarLabels } from "./types";

export interface SidebarProps {
  L: WeekCalendarLabels; locale: string; today: Date; focused: Date; weekStartsOn: number;
  calendars: CalendarSource[]; hidden: ReadonlySet<string>; inviteCount: number;
  onToggleCalendar: (id: string) => void; onPickDay: (d: Date) => void;
  onNewEvent: () => void; onCollapse: () => void; page: CalendarPage;
  onPage: (p: CalendarPage) => void; sundayStart: boolean; onSundayStart: (v: boolean) => void;
  personalOnly: boolean; onPersonalOnly: (v: boolean) => void;
}
const menuCls = "z-50 min-w-[288px] rounded-[16px] border border-border bg-surface-raised p-1.5 shadow-[var(--shadow-floating)] outline-none";
const itemCls = "flex h-9 cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 text-[13px] text-foreground outline-none data-[highlighted]:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]";

function CheckBox({ checked, label, onClick, tint }: { checked: boolean; label: string; onClick: () => void; tint?: string }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} aria-label={label} onClick={onClick}
      className="grid size-[18px] shrink-0 place-items-center rounded-[5px] transition-colors"
      style={checked
        ? { background: "var(--foreground)", color: "var(--background)" }
        : { boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${tint ?? "var(--foreground)"} ${tint ? 55 : 22}%, transparent)`, color: "transparent" }}>
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <path d="M4.25 9.25 L7.25 12.25 L13.75 5.75" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

export function Sidebar(p: SidebarProps) {
  const { L } = p;
  const [monthOffset, setMonthOffset] = useState(0);
  const [calOpen, setCalOpen] = useState(true);
  const [peopleOpen, setPeopleOpen] = useState(false);
  const base = new Date(p.focused.getFullYear(), p.focused.getMonth() + monthOffset, 1);
  const days = monthGrid(base.getFullYear(), base.getMonth(), p.weekStartsOn);
  const weekday = new Intl.DateTimeFormat(p.locale, { weekday: "narrow" });
  const groups: Array<[string, CalendarSource[]]> = [];
  for (const c of p.calendars) {
    const account = c.account ?? "";
    const g = groups.find(([a]) => a === account);
    if (g) g[1].push(c); else groups.push([account, [c]]);
  }
  const row = (c: CalendarSource) => {
    const people = c.account === "People";
    return (
    <div key={c.id} className={cn("flex h-[31px] items-center ps-[11px] pe-2", people ? "gap-2" : "gap-[9px]")}>
      <CheckBox checked={!p.hidden.has(c.id)} tint={people ? toneOf(c.color) : undefined} label={`${L.showCalendar} ${c.name}`} onClick={() => p.onToggleCalendar(c.id)} />
      {people && <Orb name={c.name} size={16} />}
      <span className={cn("truncate text-[13px] tracking-[-0.01em]",
        people ? "text-muted" : "text-foreground")}>{c.name}</span>
    </div>
    );
  };
  return (
    <div className="flex h-full min-h-0 flex-col p-2">
      <div className="flex items-center gap-1">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button type="button" className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-[10px] px-2 text-start outline-none transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] data-[state=open]:bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)]">
              <WorkspaceMark size={22} />
              <span className="truncate text-[13px] tracking-[-0.01em] text-foreground">Northwind</span>
              <ChevronDown size={14} strokeWidth={1.6} className="shrink-0 text-muted" />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content className={menuCls} align="start" sideOffset={4}>
              <div className={itemCls} onClick={(e) => e.preventDefault()}>
                <CalendarGlyph size={16} className="text-secondary" />
                <span className="flex-1">{L.sundayStart}</span>
                <Switch small label={L.sundayStart} checked={p.sundayStart} onChange={p.onSundayStart} />
              </div>
              <DropdownMenu.Item className={itemCls} onSelect={() => p.onPage("calendar")}>
                <CalendarGlyph size={16} className="text-secondary" />{L.calendar}
              </DropdownMenu.Item>
              <DropdownMenu.Item className={itemCls} onSelect={() => p.onPage("invites")}>
                <InboxGlyph size={16} className="text-secondary" />{L.invites} ({p.inviteCount})
              </DropdownMenu.Item>
              <DropdownMenu.Item className={itemCls} onSelect={() => p.onPage("scheduling")}>
                <LinkGlyph size={16} className="text-secondary" />{L.scheduling}
              </DropdownMenu.Item>
              <div className={itemCls} onClick={(e) => e.preventDefault()}>
                <LayersGlyph size={16} className="text-secondary" />
                <span className="flex-1">{L.personalOnly}</span>
                <Switch small label={L.personalOnly} checked={p.personalOnly} onChange={p.onPersonalOnly} />
              </div>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
        <IconButton label={L.collapseSidebar} onClick={p.onCollapse}><PanelGlyph size={16} /></IconButton>
      </div>
      {p.page === "calendar" && (<button type="button" onClick={p.onNewEvent}
        className="mt-1.5 flex h-8 items-center justify-center gap-1.5 rounded-[12px] bg-foreground text-[13px] text-background transition-transform active:scale-[0.97]">
        <Plus size={16} strokeWidth={1.6} />{L.newEvent}
      </button>)}
      <button type="button" onClick={() => { setMonthOffset(0); p.onPickDay(p.today); }}
        className="mt-3.5 flex h-7 items-center gap-2.5 rounded-[8px] px-2 text-[12px] text-muted">
        <CalendarGlyph size={16} />{L.jumpToDate}
      </button>
      <div className="mt-1 flex items-center px-2">
        <span className="flex-1 text-[13px] text-foreground">
          {new Intl.DateTimeFormat(p.locale, { month: "long", year: "numeric" }).format(base)}
        </span>
        <IconButton label={L.previousMonth} className="size-7" onClick={() => setMonthOffset((v) => v - 1)}>
          <ChevronLeft size={16} strokeWidth={1.6} className="rtl:-scale-x-100" />
        </IconButton>
        <IconButton label={L.nextMonth} className="size-7" onClick={() => setMonthOffset((v) => v + 1)}>
          <ChevronRight size={16} strokeWidth={1.6} className="rtl:-scale-x-100" />
        </IconButton>
      </div>
      <div className="mt-1 grid grid-cols-7 px-0.5" role="grid" aria-label={L.jumpToDate}>
        {days.slice(0, 7).map((d) => (
          <span key={d.toISOString()} className="grid h-7 place-items-center text-[11px] text-muted">{weekday.format(d)}</span>
        ))}
        {days.map((d, i) => {
          const inMonth = d.getMonth() === base.getMonth();
          const isToday = sameDay(d, p.today);
          const isFocused = sameDay(d, p.focused);
          const inFocusedWeek = days.slice(Math.floor(i / 7) * 7, Math.floor(i / 7) * 7 + 7)
            .some((x) => sameDay(x, p.focused));
          return (
            <button key={d.toISOString()} type="button" onClick={() => p.onPickDay(startOfDay(d))}
              aria-label={d.toDateString()} aria-current={isToday ? "date" : undefined}
              className={cn("grid h-[30px] place-items-center text-[13px] tracking-[-0.01em] transition-colors",
                inMonth ? "text-foreground" : "text-muted/60",
                inFocusedWeek && "bg-surface-muted",
                inFocusedWeek && i % 7 === 0 && "rounded-s-full",
                inFocusedWeek && i % 7 === 6 && "rounded-e-full")}>
              <span className={cn("grid size-7 place-items-center rounded-full",
                isFocused && "bg-[color-mix(in_oklab,var(--foreground)_75%,transparent)] text-foreground",
                !isFocused && "hover:bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)]")}>
                {d.getDate()}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-4 min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button type="button" onClick={() => setCalOpen((v) => !v)} aria-expanded={calOpen}
          className="flex h-[22px] items-center gap-2.5 rounded-[6px] px-3 text-[13px] text-muted">
          <LayersGlyph size={16} />{L.calendars}
        </button>
        {calOpen && groups.filter(([a]) => a !== "People").map(([account, cals]) => (
          <div key={account} className="mt-2">
            <div className="flex h-[26px] items-center gap-2.5 ps-[13px] pe-2 text-[12px] text-muted">
              <AccountMark account={account} size={14} />
              <span className="truncate" dir="ltr">{account}</span>
            </div>
            {cals.map(row)}
          </div>
        ))}
        <button type="button" onClick={() => setPeopleOpen((v) => !v)} aria-expanded={peopleOpen}
          className="mt-3 flex h-[26px] items-center gap-2.5 rounded-[6px] px-3 text-[13px] text-muted">
          <UsersGlyph size={14} />{L.people}
        </button>
        {peopleOpen && groups.find(([a]) => a === "People")?.[1].map(row)}
      </div>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button type="button" className="mt-2 flex h-11 items-center gap-2.5 rounded-[10px] px-2 text-start transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] data-[state=open]:bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)]">
            <Orb name="Emma Collins" size={28} vivid />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] leading-[16px] text-foreground">Emma Collins</span>
              <span className="block truncate text-[12px] leading-[15px] text-muted" dir="ltr">emma@northwind.studio</span>
            </span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="shrink-0 text-muted" aria-hidden="true">
              <path d="M7 4V20M17 19V4M10 7C10 7 7.79 4 7 4C6.21 4 4 7 4 7M20 17C20 17 17.79 20 17 20C16.21 20 14 17 14 17" />
            </svg>
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content className={cn(menuCls, "min-w-[256px]")} align="start" side="top" sideOffset={6}>
            <div className="flex items-center gap-2.5 px-2.5 py-2">
              <Orb name="Emma Collins" size={28} vivid />
              <span className="min-w-0">
                <span className="block truncate text-[13px] leading-[16px] text-foreground">Emma Collins</span>
                <span className="block truncate text-[12px] leading-[15px] text-muted" dir="ltr">emma@northwind.studio</span>
              </span>
            </div>
            <DropdownMenu.Separator className="my-1 h-px bg-border" />
            <DropdownMenu.Item className={itemCls}><LogOut size={16} strokeWidth={1.6} className="text-secondary" />{L.signOut}</DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  );
}
