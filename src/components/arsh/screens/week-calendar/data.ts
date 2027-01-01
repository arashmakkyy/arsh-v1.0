import { addDays, at } from "./dates";
import type { CalendarAttendee, CalendarEvent, CalendarPerson, CalendarSource } from "./types";

export const SAMPLE_TODAY = new Date(2026, 10, 12);
const P = (name: string): CalendarPerson => ({ id: name.toLowerCase().replace(/[^a-z]+/g, "-"), name });
export const SAMPLE_PEOPLE: CalendarPerson[] = [
  "Emma Collins", "Diane Foster", "Nathan Cole", "Jasmine Brooks", "Tyler Hayes",
  "Jordan Reyes", "Ryan Sullivan", "Mateo Alvarez", "Chloe Bennett", "Daniel Kim",
  "Sofia Ramirez", "Marcus Johnson", "Ava Mitchell", "Andre Williams", "Olivia Bennett",
].map(P);
const person = (name: string) => SAMPLE_PEOPLE.find((p) => p.name === name) ?? P(name);
const att = (name: string, rsvp: CalendarAttendee["rsvp"] = "yes", organizer = false): CalendarAttendee =>
  ({ person: person(name), rsvp, organizer });

export const SAMPLE_CALENDARS: CalendarSource[] = [
  { id: "northwind", name: "Northwind", color: "sky", account: "emma@northwind.studio" },
  { id: "team", name: "Team meetings", color: "violet", account: "emma@northwind.studio" },
  { id: "focus", name: "Focus time", color: "teal", account: "emma@northwind.studio" },
  { id: "holidays", name: "US holidays", color: "rose", account: "emma@northwind.studio" },
  { id: "personal", name: "Personal", color: "green", account: "iCloud" },
  { id: "travel", name: "Travel", color: "amber", account: "iCloud" },
  { id: "marcus", name: "Marcus Johnson", color: "green", account: "People", hidden: true, readOnly: true },
  { id: "sofia", name: "Sofia Ramirez", color: "blue", account: "People", hidden: true, readOnly: true },
];

function ev(id: string, title: string, day: Date, sh: number, sm: number, eh: number, em: number,
  calendarId: string, extra: Partial<CalendarEvent> = {}): CalendarEvent {
  return { id, title, start: at(day, sh, sm), end: at(day, eh, em), calendarId, ...extra };
}
const D = (m: number, d: number) => new Date(2026, m, d);

function mainWeek(): CalendarEvent[] {
  return [
    { id: "offsite", title: "Leadership offsite", start: D(10, 12), end: D(10, 14), calendarId: "northwind", allDay: true },
    ev("q1", "Q1 planning", D(10, 9), 9, 30, 11, 30, "focus", { description: "Goals, owners and the first two milestones for the quarter." }),
    ev("lunch-sofia", "Lunch with Sofia", D(10, 9), 12, 0, 13, 0, "personal"),
    ev("hiring", "Hiring debrief", D(10, 9), 15, 30, 16, 15, "team", {
      organizer: person("Emma Collins"), attendees: [att("Nathan Cole"), att("Jasmine Brooks", "maybe")] }),
    ev("design", "Design review", D(10, 10), 10, 0, 11, 30, "northwind", {
      attendees: [att("Emma Collins", "yes", true), att("Chloe Bennett"), att("Daniel Kim", "waiting"), att("Olivia Bennett", "waiting")],
      description: "Walk the new onboarding flow and the empty states." }),
    ev("portfolio", "Portfolio review", D(10, 10), 12, 0, 13, 0, "team", {
      organizer: person("Mateo Alvarez"), rsvp: undefined,
      conference: { provider: "zoom", url: "zoom.us/j/88123094412" },
      attendees: [att("Mateo Alvarez", "yes", true), att("Emma Collins", "waiting")] }),
    ev("stripe", "Stripe call", D(10, 10), 14, 30, 15, 30, "northwind", {
      attendees: [att("Emma Collins", "yes", true), att("Ryan Sullivan")] }),
    ev("dentist", "Dentist", D(10, 10), 17, 0, 17, 45, "personal"),
    ev("sprint", "Sprint planning", D(10, 11), 9, 30, 10, 30, "team", {
      attendees: [att("Emma Collins", "yes", true), att("Daniel Kim"), att("Chloe Bennett", "maybe")] }),
    ev("flight-ny", "Flight to New York", D(10, 11), 12, 30, 18, 5, "travel", { location: "SFO · Gate F12" }),
    ev("strategy", "Strategy session", D(10, 12), 9, 30, 12, 0, "northwind", {
      location: "Brooklyn Navy Yard",
      description: "2027 bets, pricing and the platform roadmap. Laptops closed for the first hour.",
      attendees: [att("Diane Foster", "yes", true), att("Nathan Cole"), att("Jasmine Brooks"), att("Tyler Hayes"), att("Emma Collins")] }),
    ev("workshop", "Team workshop", D(10, 12), 13, 0, 16, 30, "northwind", {
      location: "Brooklyn Navy Yard",
      attendees: [att("Emma Collins", "yes", true), att("Daniel Kim"), att("Olivia Bennett")] }),
    ev("metrics", "Metrics review", D(10, 13), 9, 0, 10, 0, "northwind"),
    ev("github", "GitHub sync", D(10, 13), 11, 30, 12, 30, "northwind", {
      organizer: person("Jordan Reyes"),
      conference: { provider: "zoom", url: "zoom.us/j/66318402277" },
      description: "Co-marketing for the Universe recap and the Actions integration launch.",
      attendees: [att("Jordan Reyes", "yes", true), att("Ryan Sullivan"), att("Emma Collins", "waiting")] }),
    ev("flight-sf", "Flight to SF", D(10, 13), 14, 0, 19, 30, "travel", { location: "JFK · Terminal 7" }),
    ev("farmers", "Farmers market", D(10, 14), 9, 30, 11, 0, "personal"),
    ev("brunch", "Brunch", D(10, 15), 11, 0, 12, 30, "personal"),
    ev("qbr", "Quarterly business review", D(10, 16), 10, 0, 11, 0, "northwind", {
      organizer: person("Diane Foster"),
      conference: { provider: "meet", url: "meet.google.com/qbr-northwind" },
      attendees: [att("Diane Foster", "yes", true), att("Nathan Cole"), att("Tyler Hayes"), att("Emma Collins", "waiting")] }),
    { id: "thanksgiving", title: "Thanksgiving break", start: D(10, 26), end: D(10, 28), calendarId: "holidays", allDay: true },
  ];
}

/** Deterministic recurring pattern for the surrounding sample weeks. */
function patternWeek(monday: Date, seed: number): CalendarEvent[] {
  const out: CalendarEvent[] = [];
  const day = (i: number) => addDays(monday, i);
  const key = `${monday.getMonth()}-${monday.getDate()}`;
  for (let i = 0; i < 5; i++)
    out.push(ev(`standup-${key}-${i}`, "Team standup", day(i), 9, 0, 9, 15, "team"));
  const pick = <T,>(arr: T[], n: number) => arr[(seed + n) % arr.length]!;
  out.push(ev(`lunch-${key}`, "Lunch with Daniel", day(pick([0, 3, 1, 4, 2, 0], 1)), 12, 0, 13, 0, "personal"));
  out.push(ev(`focus-${key}`, "Focus: deep work", day(pick([0, 3, 2, 1, 4, 0], 2)), 13, 0, 15, 0, "focus"));
  out.push(ev(`product-${key}`, "Product review", day(pick([3, 1, 2, 0, 4, 3], 3)), 10, 0, 11, 0, "northwind"));
  out.push(ev(`spec-${key}`, "Spec writing", day(pick([1, 4, 0, 3, 2, 1], 4)), 10, 30, 12, 0, "focus"));
  out.push(ev(`partner-${key}`, "Partner sync", day(pick([4, 0, 3, 2, 1, 4], 5)), 14, 0, 14, 45, "team"));
  out.push(ev(`roadmap-${key}`, "Roadmap grooming", day(pick([2, 4, 1, 3, 0, 2], 6)), 9, 30, 10, 30, "team"));
  out.push(ev(`research-${key}`, "Research readout", day(pick([1, 1, 4, 2, 0, 3], 7)), 15, 30, 16, 30, "northwind"));
  out.push(ev(`interview-${key}`, "Interview: product designer", day(pick([2, 0, 3, 1, 4, 2], 8)), 14, 30, 15, 30, "team"));
  out.push(ev(`pilates-${key}`, "Pilates", day(pick([3, 0, 1, 4, 2, 3], 9)), 18, 0, 19, 0, "personal"));
  out.push(ev(`farmers-${key}`, "Farmers market", day(5), 9, 30, 11, 0, "personal"));
  if (seed % 2 === 0) out.push(ev(`run-${key}`, "Long run", day(6), 9, 0, 10, 30, "personal"));
  if (seed % 2 === 1) out.push(ev(`oneone-${key}`, "1:1 with Chloe", day(pick([3, 4, 1, 2, 0, 3], 10)), 11, 30, 12, 0, "team"));
  return out;
}

export function sampleEvents(): CalendarEvent[] {
  const mondays = [D(9, 19), D(9, 26), D(10, 2), D(10, 16), D(10, 23), D(10, 30)];
  return [...mainWeek(), ...mondays.flatMap((m, i) => patternWeek(m, i + 1))];
}

export interface BookingLink { id: string; name: string; minutes: number; provider: "meet" | "zoom"; slug: string; booked: number; on: boolean }
export const SAMPLE_LINKS: BookingLink[] = [
  { id: "intro", name: "Intro call", minutes: 30, provider: "meet", slug: "cal.northwind.studio/emma/intro", booked: 4, on: true },
  { id: "design", name: "Design review", minutes: 45, provider: "zoom", slug: "cal.northwind.studio/emma/design-review", booked: 2, on: true },
  { id: "office", name: "Office hours", minutes: 20, provider: "meet", slug: "cal.northwind.studio/emma/office-hours", booked: 0, on: false },
];
export const SAMPLE_BOOKINGS = [
  { name: "Ryan Sullivan", link: "Intro call", when: "Mon, Nov 16, 2:00 PM" },
  { name: "Ava Mitchell", link: "Design review", when: "Tue, Nov 17, 11:15 AM" },
  { name: "Andre Williams", link: "Intro call", when: "Thu, Nov 19, 4:30 PM" },
];
export const SAMPLE_HOURS = [
  { day: "Monday", range: "9:00 AM – 5:00 PM", on: true },
  { day: "Tuesday", range: "9:00 AM – 5:00 PM", on: true },
  { day: "Wednesday", range: "10:00 AM – 4:00 PM", on: true },
  { day: "Thursday", range: "9:00 AM – 5:00 PM", on: true },
  { day: "Friday", range: "9:00 AM – 1:00 PM", on: true },
  { day: "Saturday", range: "Unavailable", on: false },
  { day: "Sunday", range: "Unavailable", on: false },
];
