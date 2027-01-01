import { ChevronDown, Clock, X } from "lucide-react";
import { useState } from "react";
import { cn } from "./cn";
import { fmt } from "./dates";
import type { MonthCalendarLabels } from "./labels";
import type { CalendarEvent, CalendarPerson, CalendarSource } from "./types";
import { CalIcon, PersonOrb } from "./ui";

export interface NewEventPanelProps {
  labels: MonthCalendarLabels;
  locale: string;
  date: string;
  endDate?: string;
  calendars: CalendarSource[];
  people: CalendarPerson[];
  userId: string;
  onCancel: () => void;
  onSave: (event: CalendarEvent) => Promise<void>;
}

const inputCls = "h-10 w-full rounded-[14px] border border-border bg-surface px-3 text-[13px] leading-[18.2px] text-foreground outline-none placeholder:text-muted focus:border-foreground";
const labelCls = "block text-[13px] font-medium leading-[18.2px] text-foreground";

function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={cn("grid size-[18px] shrink-0 place-items-center rounded-[6px] border transition-colors",
        checked ? "border-transparent bg-[var(--control-on)] text-[var(--control-glyph)]" : "border-border-strong text-transparent")}>
      <svg width="11" height="11" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M1.5 5.5 4 8 8.5 2" />
      </svg>
    </button>
  );
}

export function NewEventPanel(p: NewEventPanelProps) {
  const L = p.labels;
  const [title, setTitle] = useState("");
  const [allDay, setAllDay] = useState(Boolean(p.endDate && p.endDate !== p.date));
  const [start, setStart] = useState("10:00");
  const [end, setEnd] = useState("11:00");
  const [location, setLocation] = useState("");
  const [zoomLink, setZoomLink] = useState(false);
  const [guests, setGuests] = useState<Set<string>>(new Set());
  const [calendarId, setCalendarId] = useState(p.calendars[0]?.id ?? "work");
  const [calOpen, setCalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cal = p.calendars.find((c) => c.id === calendarId);
  const teammates = p.people.filter((person) => person.id !== p.userId).slice(0, 7);

  const save = async () => {
    const event: CalendarEvent = {
      id: `event-${Date.now()}`,
      title: title.trim() || L.newEvent,
      calendarId,
      start: p.date,
      ...(allDay
        ? (p.endDate && p.endDate !== p.date ? { end: p.endDate } : {})
        : { time: start, endTime: end }),
      ...(location.trim() ? { location: location.trim() } : {}),
      ...(zoomLink ? { video: { provider: "zoom" as const, url: "zoom.us/j/80000000000" } } : {}),
      ...(guests.size ? {
        organizer: p.userId, rsvp: "yes" as const,
        attendees: [{ id: p.userId, status: "yes" as const },
          ...[...guests].map((id) => ({ id, status: "pending" as const }))],
      } : {}),
    };
    try { await p.onSave(event); } catch (err) { setError(err instanceof Error ? err.message : String(err)); }
  };

  return (
    <form className="flex h-full min-h-0 flex-col" onSubmit={(e) => { e.preventDefault(); void save(); }}>
      <div className="flex shrink-0 items-center pe-[17px] ps-[19px] pt-4">
        <h2 className="flex-1 text-[15px] font-medium leading-[16.5px] text-foreground [font-family:var(--font-display)]">{L.newEvent}</h2>
        <button type="button" aria-label={L.close} onClick={p.onCancel}
          className="grid size-8 place-items-center rounded-[12px] text-secondary hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] hover:text-foreground">
          <X size={16} strokeWidth={1.6} />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto pb-6 pe-[17px] ps-[19px] pt-5">
        <label className={labelCls} htmlFor="mc-title">{L.title}</label>
        <input id="mc-title" autoFocus value={title} onChange={(e) => setTitle(e.target.value)}
          placeholder={L.addTitle} className={cn(inputCls, "mt-2")} />
        <p className="mt-4 flex items-center gap-2.5 text-[13px] leading-[18.2px] text-foreground">
          <Clock size={16} strokeWidth={1.6} className="shrink-0 text-muted" />
          <bdi dir="ltr">{fmt(p.date, p.locale, { weekday: "long", month: "long", day: "numeric" })}
            {p.endDate && p.endDate !== p.date
              ? ` to ${fmt(p.endDate, p.locale, { month: "long", day: "numeric" })}` : ""}</bdi>
        </p>
        <div className="mt-3 flex items-center gap-2.5">
          <Checkbox checked={allDay} onChange={setAllDay} label={L.allDay} />
          <span className="text-[13px] font-medium leading-[18.2px] text-foreground">{L.allDay}</span>
        </div>
        {!allDay ? (
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div>
              <label className={labelCls} htmlFor="mc-start">{L.starts}</label>
              <div className="relative mt-2">
                <input id="mc-start" type="time" value={start} onChange={(e) => setStart(e.target.value)}
                  className={cn(inputCls, "pe-9 [&::-webkit-calendar-picker-indicator]:hidden")} />
                <Clock size={15} strokeWidth={1.6} className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-muted" />
              </div>
            </div>
            <div>
              <label className={labelCls} htmlFor="mc-end">{L.ends}</label>
              <div className="relative mt-2">
                <input id="mc-end" type="time" value={end} onChange={(e) => setEnd(e.target.value)}
                  className={cn(inputCls, "pe-9 [&::-webkit-calendar-picker-indicator]:hidden")} />
                <Clock size={15} strokeWidth={1.6} className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-muted" />
              </div>
            </div>
          </div>
        ) : null}
        <label className={cn(labelCls, "mt-5")} htmlFor="mc-location">{L.location}</label>
        <input id="mc-location" value={location} onChange={(e) => setLocation(e.target.value)}
          placeholder={L.locationPlaceholder} className={cn(inputCls, "mt-2")} />
        <div className="mt-4 flex items-start gap-2.5">
          <Checkbox checked={zoomLink} onChange={setZoomLink} label={L.addZoomLink} />
          <span>
            <span className="block text-[13px] font-medium leading-[18.2px] text-foreground">{L.addZoomLink}</span>
            <span className="block text-[12px] leading-[16.8px] text-muted">{L.zoomLinkHint}</span>
          </span>
        </div>
        <h3 className={cn(labelCls, "mt-6 capitalize")}>{L.guests}</h3>
        <div className="mt-2.5 flex items-center gap-1.5">
          {teammates.map((person) => {
            const on = guests.has(person.id);
            return (
              <button key={person.id} type="button" aria-pressed={on} aria-label={person.name} title={person.name}
                onClick={() => setGuests((prev) => {
                  const next = new Set(prev);
                  if (on) next.delete(person.id); else next.add(person.id);
                  return next;
                })}
                className={cn("rounded-full transition-opacity", on ? "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-surface" : "opacity-70 hover:opacity-100")}>
                <PersonOrb person={person} size={24} />
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-[12px] leading-[16.8px] text-muted">{L.guestsHint}</p>
        <div className="relative mt-6">
          <h3 className={labelCls}>{L.calendarLabel}</h3>
          <button type="button" aria-haspopup="listbox" aria-expanded={calOpen} onClick={() => setCalOpen(!calOpen)}
            className="mt-2 flex h-11 w-full items-center gap-2.5 rounded-[14px] border border-border bg-surface px-3 text-start text-[13px] leading-[18.2px] text-foreground hover:bg-[color-mix(in_oklab,var(--foreground)_3%,transparent)]">
            <span className="flex-1 truncate">{cal?.name}</span>
            <ChevronDown size={16} strokeWidth={1.6} className="shrink-0 text-muted" />
          </button>
          {calOpen ? (
            <ul role="listbox" className="absolute inset-x-0 top-full z-20 mt-1.5 rounded-[14px] border border-border bg-surface-raised p-1.5 shadow-floating">
              {p.calendars.map((c) => (
                <li key={c.id}>
                  <button type="button" role="option" aria-selected={c.id === calendarId}
                    onClick={() => { setCalendarId(c.id); setCalOpen(false); }}
                    className="flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-1.5 text-start text-[13px] leading-[18.2px] text-foreground hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]">
                    <CalIcon calendar={c} size={16} /> {c.name}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {error ? <p role="alert" className="mt-4 text-[13px] leading-[18.2px] text-tone-rose">{error}</p> : null}
      </div>
      <div className="flex shrink-0 items-center justify-end gap-2 pb-4 pe-[17px] ps-[19px] pt-2">
        <button type="button" onClick={p.onCancel}
          className="h-[38px] rounded-[14px] px-3.5 text-[13px] leading-[18.2px] text-secondary hover:text-foreground">
          {L.cancel}
        </button>
        <button type="submit"
          className="h-[38px] rounded-[14px] bg-foreground px-4 text-[13px] font-medium leading-[18.2px] text-background transition-transform active:scale-[0.97]">
          {L.saveEvent}
        </button>
      </div>
    </form>
  );
}
