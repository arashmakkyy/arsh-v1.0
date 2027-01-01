import { cn } from "./cn";
import { addDays, durationLabel, fmt, panelTime } from "./dates";
import type { MonthCalendarLabels } from "./labels";
import type { CalendarEvent, CalendarPerson, CalendarReply, CalendarSource } from "./types";
import { CalIcon, PersonOrb, VideoMark } from "./ui";

export interface ViewsProps {
  labels: MonthCalendarLabels;
  locale: string;
  today: string;
  events: CalendarEvent[];
  calendars: Map<string, CalendarSource>;
  people: Map<string, CalendarPerson>;
  userId: string;
  onOpenEvent: (event: CalendarEvent) => void;
  onReply: (event: CalendarEvent, reply: CalendarReply) => void;
  onViewInCalendar: (event: CalendarEvent) => void;
}

export function EventRow({ p, event }: { p: ViewsProps; event: CalendarEvent }) {
  const L = p.labels;
  const cal = p.calendars.get(event.calendarId);
  return (
    <button type="button" onClick={() => p.onOpenEvent(event)}
      className={cn("flex w-full items-start gap-3 rounded-[10px] px-1 py-2 text-start hover:bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)]",
        event.video || event.location || event.rsvp === "pending" ? "min-h-[54px]" : "min-h-[37px]")}>
      <span className="w-[62px] shrink-0">
        <span className="block text-[12.5px] leading-[17.5px] text-foreground">
          {event.time ? <bdi dir="ltr">{panelTime(event.time, p.locale)}</bdi> : L.allDay}
        </span>
        {event.time ? (
          <span className="block text-[11.5px] leading-[16.1px] text-muted">
            {durationLabel(event.time, event.endTime ?? event.time)}
          </span>
        ) : null}
      </span>
      <CalIcon calendar={cal} size={16} className="mt-0.5" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-medium leading-[18.2px] text-foreground">{event.title}</span>
        {event.video || event.location || event.rsvp === "pending" ? (
          <span className="mt-0.5 flex items-center gap-1.5 text-[12px] leading-[16.8px] text-muted">
            {event.video ? <VideoMark provider={event.video.provider} size={14} /> : null}
            <span className="truncate">
              {event.video ? (event.video.provider === "zoom" ? "Zoom" : "Google Meet") : event.location}
              {event.rsvp === "pending" ? `${event.video || event.location ? " · " : ""}${L.awaitingReply}` : ""}
            </span>
          </span>
        ) : null}
      </span>
    </button>
  );
}

export function UpcomingView(p: ViewsProps) {
  const L = p.labels;
  const until = addDays(p.today, 28);
  const days: Array<{ date: string; events: CalendarEvent[] }> = [];
  for (let i = 0; i <= 28; i++) {
    const date = addDays(p.today, i);
    const events = p.events
      .filter((e) => e.start <= date && (e.end ?? e.start) >= date)
      .sort((a, b) => (a.time ?? "") < (b.time ?? "") ? -1 : 1);
    if (events.length) days.push({ date, events });
  }
  void until;
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-[724px] px-4 pb-10 pt-[19px] min-[900px]:px-0">
        {days.map(({ date, events }) => (
          <section key={date} className="mt-[18px] first:mt-0">
            <h2 className="flex items-baseline gap-2 border-b border-border-subtle pb-2 text-[13px] leading-[14.3px]">
              <span className="font-medium text-foreground">
                {date === p.today ? L.today
                  : date === addDays(p.today, 1) ? "Tomorrow"
                  : <bdi dir="ltr">{fmt(date, p.locale, { weekday: "short", month: "short", day: "numeric" })}</bdi>}
              </span>
              {date === p.today || date === addDays(p.today, 1) ? (
                <span className="text-muted">
                  <bdi dir="ltr">{fmt(date, p.locale, { month: "short", day: "numeric" })}</bdi>
                </span>
              ) : null}
            </h2>
            <div className="mt-1.5 flex flex-col">
              {events.map((e) => <EventRow key={`${e.id}-${date}`} p={p} event={e} />)}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export function InvitationsView(p: ViewsProps) {
  const L = p.labels;
  const invites = p.events.filter((e) => e.rsvp === "pending")
    .sort((a, b) => (a.start < b.start ? -1 : 1));
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-[724px] flex-col gap-3 px-4 pb-10 pt-[21px] min-[900px]:px-0">
        {invites.map((e) => {
          const cal = p.calendars.get(e.calendarId);
          const organizer = e.organizer ? p.people.get(e.organizer) : undefined;
          const guests = e.attendees ?? [];
          return (
            <article key={e.id} className="rounded-[14px] border border-border bg-surface px-[18px] py-4">
              <div className="flex items-center gap-2.5">
                <PersonOrb person={organizer} size={28} vivid="invitations" />
                <p className="min-w-0 flex-1 truncate text-[13px] leading-[18.2px] text-secondary">
                  <span className="font-medium text-foreground">{organizer?.name}</span> {L.invitedYou}
                </p>
                <span className="flex shrink-0 items-center gap-1.5 text-[12px] leading-[16.8px] text-muted">
                  <CalIcon calendar={cal} size={15} /> {cal?.name}
                </span>
              </div>
              <h2 className="mt-3 text-[16px] font-medium leading-[17.6px] text-foreground">{e.title}</h2>
              <p className="mt-1 text-[13px] leading-[18.2px] text-secondary">
                <bdi dir="ltr">{fmt(e.start, p.locale, { weekday: "short", month: "short", day: "numeric" })}
                  {e.time ? `, ${panelTime(e.time, p.locale)} to ${panelTime(e.endTime ?? e.time, p.locale)}` : ""}</bdi>
              </p>
              <div className="mt-2 flex items-center gap-3">
                {e.video ? (
                  <span className="flex items-center gap-1.5 text-[12.5px] leading-[17.5px] text-muted">
                    <VideoMark provider={e.video.provider} size={15} />
                    {e.video.provider === "zoom" ? "Zoom" : "Google Meet"}
                  </span>
                ) : null}
                <span className="flex items-center">
                  {guests.map((g, i) => (
                    <PersonOrb key={g.id} person={p.people.get(g.id)} size={28} vivid="invitations"
                      className={i ? "-ms-[6px] ring-2 ring-surface" : "ring-2 ring-surface"} />
                  ))}
                </span>
                <span className="text-[12.5px] leading-[17.5px] text-muted">{guests.length} {L.guests}</span>
              </div>
              {e.notes ? <p className="mt-2.5 text-[13px] leading-[19.5px] text-secondary">{e.notes}</p> : null}
              <div className="mt-3.5 flex items-center gap-2">
                <button type="button" onClick={() => p.onReply(e, "yes")}
                  className="h-8 rounded-full bg-foreground px-4 text-[13px] font-medium leading-[18.2px] text-background transition-transform active:scale-[0.97]">
                  {L.accept}
                </button>
                <button type="button" onClick={() => p.onReply(e, "maybe")}
                  className="h-8 rounded-full border border-border px-4 text-[13px] leading-[18.2px] text-foreground hover:bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)]">
                  {L.maybe}
                </button>
                <button type="button" onClick={() => p.onReply(e, "no")}
                  className="h-8 rounded-[12px] px-3 text-[13px] leading-[18.2px] text-secondary hover:text-foreground">
                  {L.decline}
                </button>
                <span className="flex-1" />
                <button type="button" onClick={() => p.onViewInCalendar(e)}
                  className="h-8 rounded-[12px] px-2 text-[13px] leading-[18.2px] text-secondary hover:text-foreground">
                  {L.viewInCalendar}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
