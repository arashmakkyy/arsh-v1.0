import { addDays, addMinutes } from "./dates";
import type { CalendarEvent, CalendarView } from "./types";

export interface KeyboardActions {
  move: (dir: number) => void; today: Date; setFocused: (d: Date) => void;
  newEvent: () => void; setView: (v: CalendarView) => void;
  selected: { e: CalendarEvent; rect: DOMRect } | null;
  setSelected: (s: { e: CalendarEvent; rect: DOMRect } | null) => void;
  update: (next: CalendarEvent, prev: CalendarEvent) => void;
  remove: (e: CalendarEvent) => void; undo: () => void; closeAll: () => void;
}
export function handleCalendarKey(ev: React.KeyboardEvent, a: KeyboardActions) {
  const target = ev.target as HTMLElement;
  if (/INPUT|TEXTAREA|SELECT/.test(target.tagName)) return;
  if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); a.undo(); return; }
  if (ev.altKey && a.selected) {
    const e = a.selected.e;
    const mins = ev.key === "ArrowUp" ? -15 : ev.key === "ArrowDown" ? 15 : 0;
    const dayDelta = ev.key === "ArrowLeft" ? -1 : ev.key === "ArrowRight" ? 1 : 0;
    if (mins || dayDelta) {
      ev.preventDefault();
      const start = addMinutes(addDays(e.start, dayDelta), ev.shiftKey ? 0 : mins);
      const end = addMinutes(addDays(e.end, dayDelta), mins);
      a.update({ ...e, start, end }, e);
      a.setSelected({ e: { ...e, start, end }, rect: a.selected.rect });
    }
    return;
  }
  switch (ev.key) {
    case "ArrowLeft": a.move(-1); break;
    case "ArrowRight": a.move(1); break;
    case "t": case "T": a.setFocused(a.today); break;
    case "n": case "N": a.newEvent(); break;
    case "d": case "D": a.setView("day"); break;
    case "w": case "W": a.setView("week"); break;
    case "Escape": a.closeAll(); break;
    case "Delete": case "Backspace":
      if (a.selected) { a.remove(a.selected.e); a.setSelected(null); } break;
    default: return;
  }
}
