import { BriefcaseGlyph, FlagGlyph, PlaneGlyph, RocketGlyph, SproutGlyph } from "./glyphs";
import { addDays, iso } from "./dates";
import type { CalendarEvent, CalendarPerson, CalendarReply, CalendarSource } from "./types";

/** Sample November 2026. Dates are offsets from Nov 1 so no frozen ISO
 *  strings live in the item; the default today is Nov 12, 2026. */
const NOV = iso(2026, 11, 1);
const d = (offset: number) => addDays(NOV, offset - 1);
export const SAMPLE_TODAY = d(12);

export const SAMPLE_PEOPLE: CalendarPerson[] = [
  { id: "emma-collins", name: "Emma Collins", email: "emma@copperline.studio" },
  { id: "marcus-johnson", name: "Marcus Johnson", email: "marcus@copperline.studio" },
  { id: "jasmine-brooks", name: "Jasmine Brooks", email: "jasmine@copperline.studio" },
  { id: "olivia-bennett", name: "Olivia Bennett", email: "olivia@copperline.studio" },
  { id: "chloe-nguyen", name: "Chloe Nguyen", email: "chloe@copperline.studio" },
  { id: "daniel-kim", name: "Daniel Kim", email: "daniel@copperline.studio" },
  { id: "sofia-ramirez", name: "Sofia Ramirez", email: "sofia@copperline.studio" },
  { id: "ava-mitchell", name: "Ava Mitchell", email: "ava@copperline.studio" },
  { id: "mateo-alvarez", name: "Mateo Alvarez", email: "mateo@copperline.studio" },
  { id: "nathan-cole", name: "Nathan Cole", email: "nathan@copperline.studio" },
  { id: "diane-foster", name: "Diane Foster", email: "diane@copperline.studio" },
  { id: "andre-williams", name: "Andre Williams", email: "andre@copperline.studio" },
];

export const SAMPLE_CALENDARS: CalendarSource[] = [
  { id: "work", name: "Work", color: "var(--tone-teal)", icon: BriefcaseGlyph },
  { id: "launch", name: "Launch", color: "var(--tone-violet)", icon: RocketGlyph },
  { id: "personal", name: "Personal", color: "var(--tone-amber)", icon: SproutGlyph },
  { id: "travel", name: "Travel", color: "var(--tone-sky)", icon: PlaneGlyph },
  { id: "holidays", name: "Holidays", color: "var(--tone-rose)", icon: FlagGlyph },
];

const yes = (...ids: string[]) => ids.map((id) => ({ id, status: "yes" as CalendarReply }));
const zoom = (id: string) => ({ provider: "zoom" as const, url: `zoom.us/j/${id}` });
const meet = (code: string) => ({ provider: "meet" as const, url: `meet.google.com/${code}` });

export const SAMPLE_EVENTS: CalendarEvent[] = [
  { id: "halloween", title: "Halloween", calendarId: "holidays", start: d(0) },
  { id: "sprint-2", title: "Sprint planning", calendarId: "work", start: d(2), time: "09:30", endTime: "10:15",
    organizer: "emma-collins", rsvp: "yes", video: meet("kfz-qwrt-mbx"),
    attendees: yes("emma-collins", "marcus-johnson", "olivia-bennett", "daniel-kim", "chloe-nguyen") },
  { id: "billing", title: "Billing review", calendarId: "work", start: d(3), time: "11:00", endTime: "12:00",
    organizer: "jasmine-brooks", rsvp: "yes", video: zoom("85509124470"),
    attendees: yes("jasmine-brooks", "emma-collins", "marcus-johnson") },
  { id: "lumen-call", title: "Lumen call", calendarId: "work", start: d(4), time: "14:00", endTime: "14:45",
    organizer: "olivia-bennett", rsvp: "yes", video: zoom("86120934412"),
    attendees: yes("olivia-bennett", "emma-collins", "sofia-ramirez") },
  { id: "pricing-freeze", title: "Pricing freeze", calendarId: "launch", start: d(5),
    notes: "No copy or price changes after today without Ava's sign off." },
  { id: "lucerne", title: "Weekend in Lucerne", calendarId: "travel", start: d(7), end: d(8), location: "Hotel Des Balances" },
  { id: "sprint-9", title: "Sprint planning", calendarId: "work", start: d(9), time: "09:30", endTime: "10:15",
    organizer: "emma-collins", rsvp: "yes", video: meet("kfz-qwrt-mbx"),
    attendees: yes("emma-collins", "marcus-johnson", "olivia-bennett", "daniel-kim", "chloe-nguyen") },
  { id: "press-kit", title: "Press kit review", calendarId: "launch", start: d(10), time: "11:00", endTime: "12:00",
    organizer: "ava-mitchell", rsvp: "yes", video: zoom("87734410276"),
    attendees: yes("ava-mitchell", "emma-collins", "jasmine-brooks") },
  { id: "content-freeze", title: "Content freeze", calendarId: "launch", start: d(11) },
  { id: "quarterly", title: "Quarterly planning", calendarId: "work", start: d(12), end: d(13),
    location: "Studio, 4th floor", notes: "Two days to agree on Q1 bets. Bring one page per team." },
  { id: "design-crit", title: "Design crit", calendarId: "work", start: d(12), time: "10:00", endTime: "10:45",
    organizer: "jasmine-brooks", rsvp: "yes", video: zoom("88123094451"),
    notes: "Onboarding checklist and the new empty states. Jasmine shares the Figma file before.",
    attendees: [...yes("jasmine-brooks", "emma-collins", "chloe-nguyen"), { id: "mateo-alvarez", status: "maybe" }] },
  { id: "interviews", title: "Interviews", calendarId: "work", start: d(12), time: "14:00", endTime: "15:30",
    organizer: "chloe-nguyen", rsvp: "yes", video: zoom("89011237745"),
    notes: "Three admins from mid size teams. Focus on how they set up approvals.",
    attendees: yes("chloe-nguyen", "emma-collins", "olivia-bennett") },
  { id: "investors", title: "Investors", calendarId: "work", start: d(13), time: "11:00", endTime: "11:45",
    organizer: "diane-foster", rsvp: "maybe", video: zoom("81240098813"),
    attendees: [{ id: "diane-foster", status: "yes" }, { id: "emma-collins", status: "maybe" }, { id: "andre-williams", status: "yes" }] },
  { id: "launch-week", title: "Launch week", calendarId: "launch", start: d(16), end: d(20) },
  { id: "lumen-sync", title: "Lumen sync", calendarId: "work", start: d(16), time: "13:00", endTime: "13:45",
    organizer: "olivia-bennett", rsvp: "pending", video: zoom("86120934412"),
    notes: "Walk through the approvals beta before it opens to all of their teams.",
    attendees: yes("olivia-bennett", "sofia-ramirez").concat({ id: "emma-collins", status: "pending" }) },
  { id: "launch-3", title: "Launch 3.0", calendarId: "launch", start: d(17), time: "08:00", endTime: "08:30",
    organizer: "ava-mitchell", rsvp: "yes", video: meet("hwd-mjsa-qpe"),
    attendees: yes("ava-mitchell", "emma-collins", "marcus-johnson", "daniel-kim", "olivia-bennett") },
  { id: "hiring", title: "Hiring panel", calendarId: "work", start: d(18), time: "10:00", endTime: "11:00",
    organizer: "nathan-cole", rsvp: "pending", video: meet("vbn-kpra-wsd"),
    notes: "Portfolio review with the second round candidate. Scorecards are in the hiring folder.",
    attendees: [{ id: "nathan-cole", status: "yes" }, { id: "emma-collins", status: "pending" }, { id: "jasmine-brooks", status: "yes" }] },
  { id: "launch-party", title: "Launch party", calendarId: "launch", start: d(19), time: "19:00", endTime: "23:00",
    organizer: "ava-mitchell", rsvp: "yes", location: "Frau Gerolds Garten",
    attendees: yes("ava-mitchell", "emma-collins", "marcus-johnson", "jasmine-brooks", "olivia-bennett", "chloe-nguyen", "daniel-kim") },
  { id: "ava-birthday", title: "Ava's birthday", calendarId: "personal", start: d(21) },
  { id: "config", title: "Config Europe", calendarId: "travel", start: d(24), end: d(26), location: "Station Berlin" },
  { id: "thanksgiving", title: "Thanksgiving", calendarId: "holidays", start: d(26) },
  { id: "brunch", title: "Brunch", calendarId: "personal", start: d(28), time: "10:30", endTime: "12:00", location: "Kafi Schoffel" },
  { id: "sprint-30", title: "Sprint planning", calendarId: "work", start: d(30), time: "09:30", endTime: "10:15",
    organizer: "emma-collins", rsvp: "yes", video: meet("kfz-qwrt-mbx"),
    attendees: yes("emma-collins", "marcus-johnson", "olivia-bennett", "daniel-kim", "chloe-nguyen") },
  { id: "offsite", title: "Offsite prep", calendarId: "work", start: d(33), time: "15:00", endTime: "16:00",
    organizer: "diane-foster", rsvp: "pending", video: zoom("82219904417"),
    notes: "Pick the venue and dates for the January offsite.",
    attendees: [{ id: "diane-foster", status: "yes" }, { id: "emma-collins", status: "pending" },
      { id: "nathan-cole", status: "yes" }, { id: "ava-mitchell", status: "yes" }] },
];
