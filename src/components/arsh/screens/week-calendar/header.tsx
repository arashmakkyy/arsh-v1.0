import { ChevronLeft, ChevronRight, Menu, Plus } from "lucide-react";
import { cn } from "./cn";
import { PanelGlyph } from "./glyphs";
import { IconButton } from "./ui";
import type { CalendarView, WeekCalendarLabels } from "./types";

export interface HeaderProps {
  L: WeekCalendarLabels; title: string; weekNumber: number; view: CalendarView;
  narrow: boolean; compact: boolean; collapsed: boolean; agenda: boolean;
  onToday: () => void; onMove: (dir: number) => void; onView: (v: CalendarView) => void;
  onNewEvent: () => void; onToggleAgenda: () => void; onOpenSidebar: () => void;
}
export function Segmented({ L, view, narrow, onView }: Pick<HeaderProps, "L" | "view" | "narrow" | "onView">) {
  const options: Array<[CalendarView, string]> = narrow
    ? [["3day", L.threeDays], ["day", L.day], ["agenda", L.agenda]]
    : [["week", L.week], ["workweek", L.workWeek], ["day", L.day]];
  return (
    <div role="tablist" aria-label="View" className={cn("flex rounded-[14px] bg-surface-muted p-[2px]", narrow && "mx-[21px]")}>
      {options.map(([v, label]) => {
        const active = narrow ? (v === "3day" ? view !== "day" && view !== "agenda" : view === v) : view === v;
        return (
          <button key={v} type="button" role="tab" aria-selected={active} onClick={() => onView(v)}
            className={cn("h-[26px] rounded-[11px] px-2.5 text-[12.5px] transition-colors", narrow && "flex-1",
              active ? "bg-surface text-foreground shadow-[var(--shadow-resting)]" : "text-secondary hover:text-foreground")}>
            {label}
          </button>
        );
      })}
    </div>
  );
}
export function CalendarHeader(p: HeaderProps) {
  const { L } = p;
  return (
    <header className={cn("flex shrink-0 items-center border-b border-border-subtle",
      p.narrow ? "h-12 gap-0 ps-[6px] pe-2" : "h-[53px] gap-2 px-5", p.compact && !p.narrow && "px-3")}>
      {p.compact && (
        <IconButton label={L.expandSidebar} onClick={p.onOpenSidebar}><Menu size={17} strokeWidth={1.6} /></IconButton>
      )}
      <h1 className={cn("text-[13px] font-medium text-foreground",
        p.narrow ? "ms-2 min-w-0 flex-1 overflow-hidden whitespace-nowrap tracking-[0.04em]" : "truncate tracking-[-0.03em]")}>{p.title}</h1>
      {!p.narrow && <span className="text-[13px] text-muted">Week {p.weekNumber}</span>}
      {!p.narrow && <span className="flex-1" />}
      {!p.narrow && (
        <button type="button" onClick={p.onToday}
          className="h-8 rounded-[12px] border border-border px-3 text-[13px] text-foreground transition-colors hover:bg-surface-muted">{L.today}</button>
      )}
      <IconButton label={L.previousWeek} className="w-[42px]" onClick={() => p.onMove(-1)}>
        <ChevronLeft size={16} strokeWidth={1.6} className="rtl:-scale-x-100" /></IconButton>
      <IconButton label={L.nextWeek} className="w-[42px]" onClick={() => p.onMove(1)}>
        <ChevronRight size={16} strokeWidth={1.6} className="rtl:-scale-x-100" /></IconButton>
      {!p.narrow && <Segmented L={L} view={p.view} narrow={false} onView={p.onView} />}
      {(p.compact || p.collapsed) && (
        <button type="button" aria-label={L.newEvent} onClick={p.onNewEvent}
          className={cn("grid h-8 w-[42px] shrink-0 place-items-center rounded-[12px] bg-foreground text-background transition-transform active:scale-[0.97]", p.narrow && "ms-2")}>
          <Plus size={16} strokeWidth={1.6} /></button>
      )}
      <IconButton label={p.agenda ? L.hideAgenda : L.showAgenda} active={p.agenda} onClick={p.onToggleAgenda} className={p.narrow ? "ms-2" : undefined}>
        <PanelGlyph size={16} /></IconButton>
    </header>
  );
}
