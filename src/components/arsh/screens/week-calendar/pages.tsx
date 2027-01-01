import { Check, Copy, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "./cn";
import { SAMPLE_BOOKINGS, SAMPLE_HOURS, SAMPLE_LINKS, type BookingLink } from "./data";
import { fmtRange } from "./dates";
import { CalIcon, Orb, Switch, VideoMark } from "./ui";
import type { CalendarEvent, CalendarSource, Rsvp, WeekCalendarLabels } from "./types";

export function PageHeader({ title, sub, action }: { title: string; sub: string; action?: React.ReactNode }) {
  return (
    <header className="flex h-[53px] shrink-0 items-center gap-2 border-b border-border-subtle px-5">
      <h1 className="text-[13px] font-medium text-foreground">{title}</h1>
      <span className="text-[13px] text-muted">{sub}</span>
      <span className="flex-1" />{action}
    </header>
  );
}
export function InvitesPage({ L, locale, invites, replies, calendars, onRespond, onOpen }: {
  L: WeekCalendarLabels; locale: string; invites: CalendarEvent[]; replies: CalendarEvent[];
  calendars: CalendarSource[]; onRespond: (e: CalendarEvent, r: Rsvp) => void;
  onOpen: (e: CalendarEvent, rect: DOMRect) => void;
}) {
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const monthDay = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" });
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="mx-auto w-full max-w-[864px]">
        <h2 className="text-[13px] font-medium tracking-[-0.01em] text-foreground">{L.waitingForYou}
          <span className="ms-2 font-normal text-muted">{invites.length}</span></h2>
        <div className="mt-3 overflow-hidden rounded-[16px] border border-border">
          {invites.length === 0 && <p className="px-4 py-6 text-[13px] text-muted">No invites waiting.</p>}
          {invites.map((e, i) => {
            const others = (e.attendees?.length ?? 1) - 2;
            return (
              <div key={e.id} className={cn("flex flex-wrap items-center gap-3 px-4 py-3.5", i > 0 && "border-t border-border-subtle")}>
                <button type="button" onClick={(ev) => onOpen(e, (ev.currentTarget as HTMLElement).getBoundingClientRect())}
                  className="grid size-[46px] shrink-0 place-items-center rounded-[12px] text-center"
                  style={{ background: "color-mix(in oklab, var(--tone-violet) 12%, var(--surface))", color: "color-mix(in oklab, var(--tone-violet) 75%, var(--foreground))" }}>
                  <span><span className="block text-[10.5px] leading-none">{weekday.format(e.start)}</span>
                  <span className="mt-0.5 block text-[17px] font-medium leading-none">{e.start.getDate()}</span></span>
                </button>
                <div className="min-w-[180px] flex-1">
                  <p className="font-display text-[13px] font-medium leading-[18px] tracking-[-0.01em] text-foreground">{e.title}</p>
                  <p className="flex flex-wrap items-center gap-x-2 text-[12.5px] leading-[17px] text-secondary">
                    {monthDay.format(e.start)}, {fmtRange(e.start, e.end, locale)}
                    {e.conference && <span className="inline-flex items-center gap-1"><VideoMark provider={e.conference.provider} size={14} />
                      {e.conference.provider === "zoom" ? "Zoom" : "Google Meet"}</span>}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] leading-[17px] text-muted">
                    <Orb name={e.organizer?.name ?? "?"} size={16} vivid />
                    {e.organizer?.name} {L.invitedYou}{others > 0 ? ` and ${others} other${others > 1 ? "s" : ""}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => onRespond(e, "no")}
                    className="h-8 rounded-full px-3 text-[13px] text-secondary transition-colors hover:text-foreground">{L.decline}</button>
                  <button type="button" onClick={() => onRespond(e, "maybe")}
                    className="h-8 rounded-full border border-border px-3.5 text-[13px] text-foreground transition-colors hover:bg-surface-muted">{L.maybe}</button>
                  <button type="button" onClick={() => onRespond(e, "yes")}
                    className="flex h-8 items-center gap-1.5 rounded-full bg-foreground px-3.5 text-[13px] font-medium text-background transition-transform active:scale-[0.97]">
                    <Check size={14} strokeWidth={1.8} />{L.accept}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <h2 className="mt-8 text-[13px] font-medium tracking-[-0.01em] text-foreground">{L.replies}
          <span className="ms-2 font-normal text-muted">this week</span></h2>
        <div className="mt-2">
          {replies.map((e) => {
            const emmaOrganizer = e.attendees?.some((a) => a.person.name === "Emma Collins" && a.organizer);
            const atts = (e.attendees ?? []).filter((a) => emmaOrganizer || a.person.name !== "Emma Collins");
            const going = atts.filter((a) => a.rsvp === "yes").length;
            const maybe = atts.filter((a) => a.rsvp === "maybe").length;
            const waiting = atts.filter((a) => a.rsvp === "waiting").length;
            const summary = [`${going} going`, maybe ? `${maybe} maybe` : "", waiting ? `${waiting} ${L.waiting}` : ""].filter(Boolean).join(" · ");
            return (
              <div key={e.id} className="flex items-center gap-3 py-3">
                <CalIcon calendar={calendars.find((c) => c.id === e.calendarId)} size={16} className="ms-1" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-[13px] font-medium leading-[18px] tracking-[-0.01em] text-foreground">{e.title}</p>
                  <p className="text-[12.5px] leading-[17px] text-secondary">
                    {weekday.format(e.start)}, {monthDay.format(e.start)}, {fmtRange(e.start, e.end, locale)}
                  </p>
                </div>
                <span className="flex items-center">
                  {atts.slice(0, 4).map((a, i) => <Orb key={a.person.id} name={a.person.name} size={24} vivid className={cn(i > 0 && "-ms-1.5")} />)}
                </span>
                <span className="w-[130px] shrink-0 text-end text-[12.5px] text-secondary">{summary}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
export function SchedulingPage({ L }: { L: WeekCalendarLabels }) {
  const [links, setLinks] = useState<BookingLink[]>(SAMPLE_LINKS);
  const [hours, setHours] = useState(SAMPLE_HOURS);
  const [copied, setCopied] = useState<string | null>(null);
  const onCount = links.filter((l) => l.on).length;
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="mx-auto grid w-full max-w-[1024px] gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <h2 className="text-[13px] font-medium tracking-[-0.01em] text-foreground">{L.bookingLinks}
            <span className="ms-2 font-normal text-muted">{onCount} on</span></h2>
          <div className="mt-3 overflow-hidden rounded-[16px] border border-border">
            {links.map((l, i) => (
              <div key={l.id} className={cn("flex flex-wrap items-center gap-2.5 px-4 py-3.5", i > 0 && "border-t border-border-subtle")}>
                <span className={cn("grid size-[38px] shrink-0 place-items-center rounded-[11px] border border-border-subtle", !l.on && "opacity-50")}>
                  <VideoMark provider={l.provider} size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className={cn("font-display text-[13px] font-medium leading-[18px] tracking-[-0.01em]", l.on ? "text-foreground" : "text-muted")}>{l.name}</p>
                  <p className="flex flex-wrap gap-x-2 text-[12.5px] leading-[17px] tracking-[-0.01em] text-secondary">
                    <span>{l.minutes} min on {l.provider === "zoom" ? "Zoom" : "Google Meet"}</span>
                    <span className="whitespace-nowrap text-[12px] text-muted" dir="ltr">{l.slug}</span>
                  </p>
                </div>
                <span className="whitespace-nowrap text-[12px] text-secondary">{l.on ? `${l.booked} booked this week` : L.paused}</span>
                <button type="button" aria-label={`${L.copyLink} ${l.name}`}
                  onClick={() => { void navigator.clipboard?.writeText(`https://${l.slug}`); setCopied(l.id); }}
                  className="flex h-[30px] items-center gap-1.5 rounded-full border border-border px-3 text-[12.5px] text-foreground transition-colors hover:bg-surface-muted">
                  {copied === l.id ? <Check size={13} strokeWidth={1.6} /> : <Copy size={13} strokeWidth={1.6} />}
                  {copied === l.id ? L.copied : L.copyLink}
                </button>
                <Switch label={`${l.name} link ${l.on ? "on" : "off"}`} checked={l.on}
                  onChange={(v) => setLinks((ls) => ls.map((x) => x.id === l.id ? { ...x, on: v } : x))} />
              </div>
            ))}
          </div>
          <h2 className="mt-8 text-[13px] font-medium tracking-[-0.01em] text-foreground">{L.bookedNextWeek}
            <span className="ms-2 font-normal text-muted">{SAMPLE_BOOKINGS.length}</span></h2>
          <div className="mt-2">
            {SAMPLE_BOOKINGS.map((b) => (
              <div key={b.name} className="flex items-center gap-3 py-3">
                <Orb name={b.name} size={28} vivid />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-[13px] font-medium leading-[18px] tracking-[-0.01em] text-foreground">{b.name}</p>
                  <p className="text-[12.5px] leading-[17px] text-secondary">{b.link}</p>
                </div>
                <span className="text-[12.5px] text-secondary">{b.when}</span>
              </div>
            ))}
          </div>
        </div>
        <aside className="h-fit rounded-[16px] border border-border p-4">
          <h2 className="text-[13px] font-medium tracking-[-0.01em] text-foreground">{L.weeklyHours}
            <span className="ms-2 font-normal text-muted">{hours.filter((h) => h.on).length} days open</span></h2>
          <div className="mt-2">
            {hours.map((h) => (
              <div key={h.day} className="flex h-[38px] items-center gap-2">
                <span className={cn("w-[86px] text-[13px] font-medium", h.on ? "text-foreground" : "text-muted")}>{h.day}</span>
                <span className="flex-1 text-[12.5px] text-secondary">{h.on ? h.range : L.unavailable}</span>
                <Switch label={`Bookable on ${h.day}`} checked={h.on}
                  onChange={(v) => setHours((hs) => hs.map((x) => x.day === h.day ? { ...x, on: v } : x))} />
              </div>
            ))}
          </div>
          <p className="mt-3 text-[12px] leading-[17px] text-muted">
            Times are in your local zone. Bookings keep 10 minutes free between meetings.
          </p>
        </aside>
      </div>
    </div>
  );
}
export function NewLinkButton({ L }: { L: WeekCalendarLabels }) {
  return (
    <button type="button" className="flex h-8 items-center gap-1.5 rounded-full bg-foreground px-3.5 text-[13px] font-medium text-background transition-transform active:scale-[0.97]">
      <Plus size={15} strokeWidth={1.6} />{L.newLink}
    </button>
  );
}
export function AgendaPanel({ L, locale }: { L: WeekCalendarLabels; locale: string }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t); }, []);
  const zones: Array<[string, string | undefined]> = [
    [L.localTime, undefined], ["New York", "America/New_York"], ["London", "Europe/London"], ["Tokyo", "Asia/Tokyo"],
  ];
  const zoneLabel = (tz?: string) => new Intl.DateTimeFormat(locale, { timeZone: tz, timeZoneName: "short" })
    .formatToParts(now).find((x) => x.type === "timeZoneName")?.value ?? "";
  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <h2 className="text-[13px] font-medium text-foreground">{L.timeZones}</h2>
      <div className="mt-3">
        {zones.map(([name, tz]) => {
          const dayDiff = tz ? Math.round((new Date(now.toLocaleString("en-US", { timeZone: tz })).setHours(0, 0, 0, 0)
            - new Date(now.toLocaleString("en-US")).setHours(0, 0, 0, 0)) / 86400000) : 0;
          return (
            <div key={name} className="flex h-[34px] items-center gap-2 text-[13px]">
              <span className="font-medium text-foreground">{name}</span>
              <span className="flex-1 truncate text-[12px] text-muted">
                {zoneLabel(tz)}{dayDiff > 0 ? ", tomorrow" : dayDiff < 0 ? ", yesterday" : ""}
              </span>
              <span className="text-foreground">
                {new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: tz }).format(now)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
