import { useEffect, type RefObject } from "react";
import { addDays, addMonths } from "./dates";
import type { CalendarEvent, CalendarPanel } from "./types";

export interface KeyboardOptions {
  events: CalendarEvent[];
  focusedEvent: string | null;
  month: string;
  panel: CalendarPanel;
  selected: string;
  today: string;
  width: number;
  filterRef: RefObject<HTMLInputElement | null>;
  selectDay: (date: string, open: boolean) => void;
  setMonth: (month: string) => void;
  setPanel: (panel: CalendarPanel) => void;
  setSheet: (open: boolean) => void;
  setShortcuts: (open: boolean) => void;
  moveEvent: (event: CalendarEvent, start: string) => void;
  deleteEvent: (event: CalendarEvent) => void;
}

export function useCalendarKeyboard(o: KeyboardOptions) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = /INPUT|TEXTAREA|SELECT/.test(target.tagName) || target.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (o.width < 900) o.setSheet(true); else o.filterRef.current?.focus();
        return;
      }
      if (typing) { if (e.key === "Escape") (target as HTMLInputElement).blur(); return; }
      const focused = o.focusedEvent ? o.events.find((ev) => ev.id === o.focusedEvent) : undefined;
      if (e.altKey && focused && e.key.startsWith("Arrow")) {
        e.preventDefault();
        const delta = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" ? -7 : 7;
        o.moveEvent(focused, addDays(focused.start, delta));
        return;
      }
      const openDay = o.panel?.kind === "day";
      switch (e.key) {
        case "ArrowLeft": e.preventDefault(); o.selectDay(addDays(o.selected, -1), openDay); break;
        case "ArrowRight": e.preventDefault(); o.selectDay(addDays(o.selected, 1), openDay); break;
        case "ArrowUp": e.preventDefault(); o.selectDay(addDays(o.selected, -7), openDay); break;
        case "ArrowDown": e.preventDefault(); o.selectDay(addDays(o.selected, 7), openDay); break;
        case "Enter": case " ":
          if (target.dataset?.day) { e.preventDefault(); o.setPanel({ kind: "day", date: o.selected }); }
          break;
        case "PageUp": e.preventDefault(); o.setMonth(addMonths(o.month, -1)); break;
        case "PageDown": e.preventDefault(); o.setMonth(addMonths(o.month, 1)); break;
        case "t": case "T": o.selectDay(o.today, false); break;
        case "n": case "N": o.setPanel({ kind: "new", date: o.selected }); break;
        case "/": e.preventDefault(); o.filterRef.current?.focus(); break;
        case "?": o.setShortcuts(true); break;
        case "Delete": case "Backspace": if (focused) o.deleteEvent(focused); break;
        case "Escape":
          if (o.panel?.kind === "event" || o.panel?.kind === "new") o.setPanel({ kind: "day", date: o.selected });
          else o.setPanel(null);
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [o]);
}
