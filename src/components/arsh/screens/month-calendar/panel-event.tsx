import { ArrowLeft, ChevronDown, Clock, Copy, MapPin, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { cn } from "./cn";
import { durationLabel, fmt, panelTime } from "./dates";
import type { MonthCalendarLabels } from "./labels";
import type { CalendarEvent, CalendarPerson, CalendarReply, CalendarSource } from "./types";
import { CalIcon, PersonOrb, VideoMark } from "./ui";

export interface EventPanelProps {
  labels: MonthCalendarLabels;
  locale: string;
  event: CalendarEvent;
  contextDate?: string;
  calendars: CalendarSource[];
  people: Map<string, CalendarPerson>;
  userId: string;
  onBack: () => void;
  onDelete: (event: CalendarEvent) => void;
  onReply: (event: CalendarEvent, reply: CalendarReply) => void;
  onCalendarChange: (event: CalendarEvent, calendarId: string) => void;
}

export function EventPanel(p: EventPanelProps) {
  const L = p.labels;
  const e = p.event;
  const cal = p.calendars.find((c) => c.id === e.calendarId);
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");
  const [calOpen, setCalOpen] = useState(false);
  const guests = e.attendees ?? [];
  const going = guests.filter((g) => g.status === "yes").length;
  const isGuest = guests.some((g) => g.id === p.userId) && e.organizer !== p.userId;
  const reply = e.rsvp ?? "yes";
  const when = e.time
    ? `${fmt(e.start, p.locale, { weekday: "short", month: "short", day: "numeric" })}, ${panelTime(e.time, p.locale)} to ${panelTime(e.endTime ?? e.time, p.locale)}`
    : e.end && e.end !== e.start
      ? `${fmt(e.start, p.locale, { month: "short", day: "numeric" })} to ${fmt(e.end, p.locale, { month: "short", day: "numeric" })}, ${L.allDay.toLowerCase()}`
      : `${fmt(e.start, p.locale, { weekday: "short", month: "short", day: "numeric" })}, ${L.allDay.toLowerCase()}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${e.video?.url ?? ""}`);
      setCopied("ok");
    } catch { setCopied("fail"); }
    setTimeout(() => setCopied("idle"), 2000);
  };
  const statusLabel = (s: CalendarReply) =>
    s === "yes" ? L.going : s === "maybe" ? L.maybe : s === "no" ? L.no : L.awaitingReply.replace(` ${L.yourReply.toLowerCase()}`, " reply");

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center gap-1 px-3 pt-3">
        <button type="button" aria-label={L.backToDay} onClick={p.onBack}
          className="grid size-8 place-items-center rounded-[12px] text-secondary hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] hover:text-foreground">
          <ArrowLeft size={16} strokeWidth={1.6} className="rtl:-scale-x-100" />
        </button>
        <span className="flex-1 text-[13px] leading-[18.2px] text-secondary">
          <bdi dir="ltr">{fmt(p.contextDate ?? e.start, p.locale, { weekday: "short", month: "short", day: "numeric" })}</bdi>
        </span>
        <button type="button" aria-label={L.deleteEvent} title={L.deleteEvent} onClick={() => p.onDelete(e)}
          className="grid size-8 place-items-center rounded-[12px] text-secondary hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] hover:text-foreground">
          <Trash2 size={16} strokeWidth={1.6} />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pb-6 pe-[17px] ps-[19px] pt-11">
        <div className="flex items-start gap-2">
          <CalIcon calendar={cal} size={18} className="mt-0.5" />
          <div className="min-w-0 flex-1">
            <h2 className="text-[18px] font-medium leading-[19.8px] text-foreground [font-family:var(--font-display)]">{e.title}</h2>
            <p className="mt-1 text-[13px] leading-[18.2px] text-secondary"><bdi dir="ltr">{when}</bdi></p>
          </div>
        </div>

        {e.time ? (
          <p className="mt-4 flex items-center gap-2.5 text-[13px] leading-[18.2px] text-foreground">
            <Clock size={16} strokeWidth={1.6} className="shrink-0 text-muted" />
            {durationLabel(e.time, e.endTime ?? e.time)} · ends <bdi dir="ltr">{panelTime(e.endTime ?? e.time, p.locale)}</bdi>
          </p>
        ) : null}
        {e.location ? (
          <p className="mt-4 flex items-center gap-2.5 text-[13px] leading-[18.2px] text-foreground">
            <MapPin size={16} strokeWidth={1.6} className="shrink-0 text-muted" /> {e.location}
          </p>
        ) : null}

        {e.video ? (
          <div className="mt-4">
            <span className="sr-only">{L.videoCall}</span>
            <div className="flex items-center gap-2">
              <VideoMark provider={e.video.provider} size={18} />
              <span className="text-[13px] leading-[18.2px] text-foreground">
                {e.video.provider === "zoom" ? "Zoom" : "Google Meet"}
              </span>
              <span className="min-w-0 flex-1 truncate text-[12px] leading-[17.5px] tracking-[0.01em] text-muted">
                <bdi dir="ltr">{e.video.url}</bdi>
              </span>
              <button type="button" onClick={copy}
                className="flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-border px-3 text-[13px] leading-[18.2px] text-foreground hover:bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)]">
                <Copy size={14} strokeWidth={1.6} />
                {copied === "ok" ? L.copied : copied === "fail" ? L.copyFailed : L.copyLink}
              </button>
            </div>
          </div>
        ) : null}

        {isGuest ? (
          <div className="mt-3">
            <h3 className="text-[12px] leading-[16.8px] text-muted">
              {reply === "pending" && e.organizer
                ? `${p.people.get(e.organizer)?.name ?? ""} ${L.invitedYou}`
                : L.yourReply}
            </h3>
            <div className="mt-2 grid grid-cols-3 rounded-[14px] bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] p-1" role="group" aria-label={L.yourReply}>
              {(["yes", "maybe", "no"] as CalendarReply[]).map((value) => (
                <button key={value} type="button" aria-pressed={reply === value} onClick={() => p.onReply(e, value)}
                  className={cn("h-7 rounded-[10px] text-[13px] leading-[18.2px] transition-colors",
                    reply === value ? "bg-surface-raised text-foreground shadow-resting [font-weight:450]" : "text-muted hover:text-foreground")}>
                  {value === "yes" ? L.going : value === "maybe" ? L.maybe : L.no}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {guests.length ? (
          <div className="mt-4">
            <h3 className="flex items-center gap-2 text-[12px] leading-[16.8px] text-muted">
              <Users size={14} strokeWidth={1.6} />
              {guests.length} {L.guests} · {going} {L.going.toLowerCase()}
            </h3>
            <ul className="mt-1 flex flex-col gap-2">
              {guests.map((g) => {
                const person = p.people.get(g.id);
                return (
                  <li key={g.id} className="flex items-center gap-3">
                    <PersonOrb person={person} size={28} vivid />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] leading-[18.2px] text-foreground">
                        {person?.name ?? g.id}{g.id === p.userId ? ` (${L.you})` : ""}
                      </span>
                      {e.organizer === g.id ? (
                        <span className="block text-[11.5px] leading-[16.1px] text-muted">{L.organizer}</span>
                      ) : null}
                    </span>
                    <span className={cn("shrink-0 text-[12px] leading-[16.8px]",
                      g.status === "yes" ? "text-tone-green" : g.status === "maybe" ? "text-tone-amber" : "text-muted")}>
                      {g.status === "pending" ? "Awaiting reply" : statusLabel(g.status)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        {e.notes ? (
          <div className="mt-6">
            <h3 className="text-[12px] leading-[16.8px] text-muted">{L.notes}</h3>
            <p className="mt-1.5 text-[13px] leading-[19.5px] text-secondary">{e.notes}</p>
          </div>
        ) : null}

        <div className="relative mt-4">
          <h3 className="text-[12px] leading-[16.8px] text-muted">{L.calendarLabel}</h3>
          <button type="button" aria-haspopup="listbox" aria-expanded={calOpen} onClick={() => setCalOpen(!calOpen)}
            className="mt-2 flex h-11 w-full items-center gap-2.5 rounded-[14px] border border-border bg-surface px-3 text-start text-[13px] leading-[18.2px] text-foreground hover:bg-[color-mix(in_oklab,var(--foreground)_3%,transparent)]">
            <span className="flex-1 truncate">{cal?.name}</span>
            <ChevronDown size={16} strokeWidth={1.6} className="shrink-0 text-muted" />
          </button>
          {calOpen ? (
            <ul role="listbox" className="absolute inset-x-0 top-full z-20 mt-1.5 rounded-[14px] border border-border bg-surface-raised p-1.5 shadow-floating">
              {p.calendars.map((c) => (
                <li key={c.id}>
                  <button type="button" role="option" aria-selected={c.id === e.calendarId}
                    onClick={() => { setCalOpen(false); p.onCalendarChange(e, c.id); }}
                    className="flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-1.5 text-start text-[13px] leading-[18.2px] text-foreground hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]">
                    <CalIcon calendar={c} size={16} /> {c.name}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </div>
  );
}
