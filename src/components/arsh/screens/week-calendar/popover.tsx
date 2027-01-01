import { AlignLeft, Check, ChevronDown, Clock, Copy, MapPin, Trash2, Users, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "./cn";
import { at, fmtDuration, fmtRange, fmtTime, minutesOf } from "./dates";
import { CalendarGlyph } from "./glyphs";
import { CalIcon, Orb, VideoMark } from "./ui";
import type { CalendarEvent, CalendarSource, Rsvp, WeekCalendarLabels } from "./types";

function place(anchor: DOMRect, w: number, h: number, dy = -16, bottomMargin = 35): React.CSSProperties {
  const vw = window.innerWidth, vh = window.innerHeight;
  let x = anchor.right + 10;
  if (x + w > vw - 8) x = anchor.left - w - 17;
  x = Math.max(8, Math.min(x, vw - w - 8));
  const y = Math.max(8, Math.min(anchor.top + dy, vh - h - bottomMargin));
  return { position: "fixed", left: x, top: y, width: w, zIndex: 60 };
}
function useOutside(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const down = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) onClose(); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down, true); document.removeEventListener("keydown", key); };
  }, [onClose]);
  return ref;
}
export function CalendarChips({ calendars, value, onChange }: {
  calendars: CalendarSource[]; value: string; onChange: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {calendars.filter((c) => !c.readOnly).map((c) => (
        <button key={c.id} type="button" onClick={() => onChange(c.id)} aria-pressed={value === c.id}
          className={cn("flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] transition-colors",
            value === c.id
              ? "border-accent/50 bg-accent-subtle font-medium text-foreground"
              : "border-border text-secondary hover:text-foreground")}>
          <CalIcon calendar={c} size={14} />{c.name}
        </button>
      ))}
    </div>
  );
}
const timeOptions = Array.from({ length: 96 }, (_, i) => i * 15);
function TimeSelect({ value, onChange, locale, label }: { value: number; onChange: (m: number) => void; locale: string; label: string }) {
  return (
    <span className="relative flex-1">
      <select aria-label={label} value={value} onChange={(e) => onChange(Number(e.target.value))}
        className="h-9 w-full appearance-none rounded-[10px] border border-border bg-surface ps-3 pe-8 text-[13px] text-foreground outline-none focus:border-accent">
        {timeOptions.map((m) => (
          <option key={m} value={m}>{fmtTime(at(new Date(), Math.floor(m / 60), m % 60), locale)}</option>
        ))}
      </select>
      <ChevronDown size={14} strokeWidth={1.6} className="pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2 text-muted" />
    </span>
  );
}
export interface DetailsProps {
  L: WeekCalendarLabels; locale: string; event: CalendarEvent; anchor: DOMRect;
  calendars: CalendarSource[]; onClose: () => void;
  onSave: (e: CalendarEvent) => void; onDelete: (e: CalendarEvent) => void;
  onRespond: (e: CalendarEvent, rsvp: Rsvp) => void;
}
export function EventDetails(p: DetailsProps) {
  const e = p.event;
  const [title, setTitle] = useState(e.title);
  const [calendarId, setCalendarId] = useState(e.calendarId);
  const [startMin, setStartMin] = useState(minutesOf(e.start));
  const [endMin, setEndMin] = useState(minutesOf(e.end));
  const [copied, setCopied] = useState(false);
  const ref = useOutside(p.onClose);
  const isInvite = e.attendees?.some((a) => a.person.name === "Emma Collins" && a.rsvp === "waiting");
  const going = (e.attendees ?? []).filter((a) => a.rsvp === "yes").length;
  const save = () => {
    const start = at(e.start, Math.floor(startMin / 60), startMin % 60);
    const end = at(e.start, Math.floor(Math.max(endMin, startMin + 15) / 60), Math.max(endMin, startMin + 15) % 60);
    p.onSave({ ...e, title: title.trim() || e.title, calendarId, start, end });
    p.onClose();
  };
  return (
    <div ref={ref} role="dialog" aria-label={e.title} style={place(p.anchor, 360, 560)}
      className="max-h-[calc(100dvh-16px)] overflow-y-auto rounded-[18px] border border-border bg-surface-raised p-4 shadow-[var(--shadow-floating)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex items-start gap-2">
        <CalIcon calendar={p.calendars.find((c) => c.id === calendarId)} size={17} className="mt-2" />
        <input value={title} onChange={(ev) => setTitle(ev.target.value)} aria-label="Title"
          className="h-9 min-w-0 flex-1 rounded-[10px] bg-surface-muted px-3 text-[15px] font-medium tracking-[-0.01em] text-foreground outline-none" />
        <button type="button" aria-label="Close" onClick={p.onClose}
          className="grid size-8 shrink-0 place-items-center rounded-full text-secondary hover:bg-surface-muted hover:text-foreground">
          <X size={16} strokeWidth={1.6} />
        </button>
      </div>
      <div className="mt-2 flex items-center gap-2.5">
        <Clock size={15} strokeWidth={1.6} className="shrink-0 text-muted" />
        <span className="flex h-9 flex-1 items-center justify-between rounded-[10px] border border-border px-3 text-[13px] text-foreground">
          {e.start.getMonth() + 1}/{e.start.getDate()}/{e.start.getFullYear()}
          <CalendarGlyph size={14} className="shrink-0 text-muted" />
        </span>
      </div>
      <div className="mt-2 flex items-center gap-2 ps-[25px]">
        <TimeSelect label="Start time" value={startMin} onChange={setStartMin} locale={p.locale} />
        <span className="text-[12px] text-muted">to</span>
        <TimeSelect label="End time" value={endMin} onChange={setEndMin} locale={p.locale} />
      </div>
      <p className="mt-1 ps-[25px] text-[12px] text-muted">{fmtDuration(e.start, e.end)}</p>
      {isInvite && (
        <div className="mt-2.5 flex items-center gap-3 rounded-[12px] bg-surface-muted p-2 ps-3">
          <span className="flex-1 text-[13px] font-medium text-foreground">{p.L.going}</span>
          <div role="radiogroup" aria-label={p.L.going} className="flex rounded-full border border-border bg-surface p-[3px]">
            {([["yes", p.L.yes], ["maybe", p.L.maybe], ["no", p.L.no]] as Array<[Rsvp, string]>).map(([v, label]) => (
              <button key={v} type="button" role="radio" aria-checked={e.rsvp === v}
                onClick={() => p.onRespond(e, v)}
                className={cn("h-[26px] rounded-full px-3 text-[12.5px] text-secondary transition-colors",
                  e.rsvp === v && "bg-foreground font-medium text-background")}>{label}</button>
            ))}
          </div>
        </div>
      )}
      {e.location && (
        <p className="mt-2.5 flex items-center gap-2.5 text-[13px] text-foreground">
          <MapPin size={15} strokeWidth={1.6} className="shrink-0 text-muted" />{e.location}
        </p>
      )}
      {e.conference && (
        <div className="mt-2.5 flex items-center gap-2.5">
          <VideoMark provider={e.conference.provider} size={18} />
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-medium leading-[16px] text-foreground">{e.conference.provider === "zoom" ? "Zoom" : "Google Meet"}</span>
            <span className="block truncate text-[12px] leading-[15px] text-muted" dir="ltr">{e.conference.url}</span>
          </span>
          <button type="button" onClick={() => { void navigator.clipboard?.writeText(e.conference!.url); setCopied(true); }}
            className="flex h-8 items-center gap-1.5 rounded-full border border-border px-3 text-[12.5px] text-foreground transition-colors hover:bg-surface-muted">
            {copied ? <Check size={13} strokeWidth={1.6} /> : <Copy size={13} strokeWidth={1.6} />}
            {copied ? p.L.copied : p.L.copyLink}
          </button>
        </div>
      )}
      {e.attendees && e.attendees.length > 0 && (
        <div className="mt-2.5">
          <p className="flex items-center gap-2.5 text-[13px] text-foreground">
            <Users size={15} strokeWidth={1.6} className="shrink-0 text-muted" />
            <span className="font-medium">{e.attendees.length} {p.L.peopleCount}</span>
            <span className="text-muted">{going} going</span>
          </p>
          <div className="mt-1 ps-[25px]">
            {e.attendees.filter((a) => a.person.name !== "Emma Collins").map((a) => (
              <div key={a.person.id} className="flex h-8 items-center gap-2.5">
                <Orb name={a.person.name} size={24} vivid />
                <span className="flex-1 truncate text-[13px] text-foreground">{a.person.name}</span>
                <span className="text-[12px] text-muted">
                  {a.organizer ? p.L.organizer : a.rsvp === "yes" ? "Going" : a.rsvp === "maybe" ? "Maybe" : a.rsvp === "no" ? "Declined" : "Waiting"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      {e.description && (
        <p className="mt-2 flex gap-2.5 text-[13px] leading-[19px] text-secondary">
          <AlignLeft size={15} strokeWidth={1.6} className="mt-[2px] shrink-0 text-muted" />
          <span>{e.description}</span>
        </p>
      )}
      <div className="mt-3 ps-[25px]">
        <CalendarChips calendars={p.calendars} value={calendarId} onChange={setCalendarId} />
      </div>
      <div className="mt-3.5 flex items-center">
        <button type="button" onClick={() => { p.onDelete(e); p.onClose(); }}
          className="flex h-8 items-center gap-1.5 rounded-full px-2 text-[13px] text-danger transition-colors hover:bg-danger/10">
          <Trash2 size={15} strokeWidth={1.6} />{p.L.deleteEvent}
        </button>
        <span className="flex-1" />
        <button type="button" onClick={save}
          className="h-8 rounded-full bg-foreground px-3.5 text-[13px] text-background transition-transform active:scale-[0.97]">
          {p.L.done}
        </button>
      </div>
    </div>
  );
}
export interface QuickCreateProps {
  L: WeekCalendarLabels; locale: string; start: Date; end: Date; anchor: DOMRect;
  calendars: CalendarSource[]; onClose: () => void;
  onSave: (title: string, calendarId: string) => void;
}
export function QuickCreate(p: QuickCreateProps) {
  const [title, setTitle] = useState("");
  const [calendarId, setCalendarId] = useState(p.calendars[0]?.id ?? "northwind");
  const ref = useOutside(p.onClose);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { inputRef.current?.focus(); }, []);
  const dayLabel = new Intl.DateTimeFormat(p.locale, { weekday: "short", month: "short", day: "numeric" }).format(p.start);
  return (
    <div ref={ref} role="dialog" aria-label={p.L.newEvent} style={place(p.anchor, 320, 280, -4, 8)}
      className="rounded-[18px] border border-border bg-surface-raised p-4 shadow-[var(--shadow-floating)]">
      <input ref={inputRef} value={title} onChange={(e) => setTitle(e.target.value)}
        placeholder={p.L.addTitle} aria-label={p.L.addTitle}
        onKeyDown={(e) => { if (e.key === "Enter") p.onSave(title.trim() || p.L.newEvent, calendarId); }}
        className="h-10 w-full rounded-[10px] bg-surface-muted px-3 text-[15px] text-foreground outline-none placeholder:text-muted" />
      <p className="mt-3 flex items-center gap-2 text-[13px] text-secondary">
        <Clock size={15} strokeWidth={1.6} className="text-muted" />
        {dayLabel} {fmtRange(p.start, p.end, p.locale)}, {fmtDuration(p.start, p.end)}
      </p>
      <div className="mt-3">
        <CalendarChips calendars={p.calendars} value={calendarId} onChange={setCalendarId} />
      </div>
      <div className="mt-5 flex items-center gap-2">
        <span className="flex-1 text-[12px] text-muted">{p.L.pressEnterToSave}</span>
        <button type="button" onClick={p.onClose} className="h-9 rounded-full px-3 text-[13px] text-secondary hover:text-foreground">{p.L.cancel}</button>
        <button type="button" onClick={() => p.onSave(title.trim() || p.L.newEvent, calendarId)}
          className="h-8 rounded-full bg-foreground px-3.5 text-[13px] text-background transition-transform active:scale-[0.97]">{p.L.save}</button>
      </div>
    </div>
  );
}
