import type { BusyBlock, ScheduleDay, ScheduleRequest, SchedulerPerson, SlotSuggestion } from "./types";

export const SAMPLE_ORGANIZER: SchedulerPerson = {
  id: "sofia",
  name: "Sofia Ramirez",
  email: "sofia@fieldnote.example",
  calendar: "google",
  orb: "radial-gradient(circle closest-side at 50% 50%, transparent 76%, oklch(42% 0.16 272 / 0.55) 92%, oklch(38% 0.16 272 / 0.8) 100%), radial-gradient(ellipse 34% 26% at 28% 16%, oklch(98% 0.01 225 / 0.95) 0%, transparent 68%), radial-gradient(ellipse 44% 80% at 4% 52%, oklch(84% 0.09 238) 0%, transparent 68%), radial-gradient(ellipse 80% 38% at 44% 102%, oklch(90% 0.09 215) 0%, transparent 64%), radial-gradient(ellipse 52% 84% at 100% 36%, oklch(40% 0.17 272) 0%, transparent 68%), radial-gradient(circle at 44% 40%, oklch(70% 0.15 258) 0%, oklch(62% 0.17 264) 58%, oklch(50% 0.17 270) 100%)",
};

export const SAMPLE_DIRECTORY: SchedulerPerson[] = [
  {
    id: "maya",
    name: "Maya Chen",
    email: "maya@fieldnote.example",
    calendar: "google",
    orb: "radial-gradient(circle closest-side at 50% 50%, transparent 78%, oklch(62% 0.08 175 / 0.5) 93%, oklch(58% 0.08 175 / 0.75) 100%), radial-gradient(ellipse 34% 24% at 29% 14%, oklch(98% 0.01 70 / 0.9) 0%, transparent 68%), radial-gradient(ellipse 86% 34% at 50% 100%, oklch(94% 0.11 168) 0%, transparent 66%), radial-gradient(ellipse 66% 40% at 64% -10%, oklch(88% 0.09 185) 0%, transparent 68%), radial-gradient(ellipse 42% 52% at 98% 64%, oklch(82% 0.08 168) 0%, transparent 68%), radial-gradient(circle at 42% 46%, oklch(84% 0.08 50) 0%, oklch(80% 0.09 44) 58%, oklch(76% 0.06 130) 100%)",
  },
  {
    id: "leo",
    name: "Leo Martins",
    email: "leo@fieldnote.example",
    calendar: "outlook",
    orb: "radial-gradient(circle closest-side at 50% 50%, transparent 76%, oklch(40% 0.1 228 / 0.55) 92%, oklch(36% 0.1 228 / 0.8) 100%), radial-gradient(ellipse 32% 24% at 27% 15%, oklch(98% 0.01 220 / 0.95) 0%, transparent 68%), radial-gradient(ellipse 76% 40% at 46% 104%, oklch(86% 0.08 240) 0%, transparent 64%), radial-gradient(ellipse 54% 86% at 102% 40%, oklch(42% 0.11 225) 0%, transparent 70%), radial-gradient(ellipse 40% 54% at 90% 12%, oklch(58% 0.13 215) 0%, transparent 66%), radial-gradient(circle at 40% 42%, oklch(80% 0.09 238) 0%, oklch(70% 0.12 232) 55%, oklch(56% 0.12 230) 100%)",
  },
  {
    id: "priya",
    name: "Priya Nair",
    email: "priya@fieldnote.example",
    calendar: "google",
    orb: "radial-gradient(ellipse 40% 30% at 28% 15%, oklch(97% 0.02 330 / 0.9) 0%, transparent 70%), radial-gradient(ellipse 80% 38% at 50% 104%, oklch(88% 0.08 300) 0%, transparent 76%), radial-gradient(ellipse 56% 86% at 98% 40%, oklch(44% 0.15 320) 0%, transparent 74%), radial-gradient(circle at 42% 42%, oklch(80% 0.11 335) 0%, oklch(68% 0.15 328) 58%, oklch(54% 0.15 322) 100%)",
  },
  {
    id: "jonas",
    name: "Jonas Weber",
    email: "jonas@fieldnote.example",
    calendar: "outlook",
    orb: "radial-gradient(ellipse 40% 30% at 28% 15%, oklch(97% 0.02 165 / 0.9) 0%, transparent 70%), radial-gradient(ellipse 80% 38% at 50% 104%, oklch(90% 0.08 185) 0%, transparent 76%), radial-gradient(ellipse 56% 86% at 98% 40%, oklch(42% 0.1 185) 0%, transparent 74%), radial-gradient(circle at 42% 42%, oklch(80% 0.09 168) 0%, oklch(66% 0.12 176) 58%, oklch(52% 0.11 182) 100%)",
  },
];

const DAYS: ScheduleDay[] = [
  { id: "mon", label: "Mon, Nov 2" },
  { id: "tue", label: "Tue, Nov 3" },
  { id: "wed", label: "Wed, Nov 4" },
  { id: "thu", label: "Thu, Nov 5" },
  { id: "fri", label: "Fri, Nov 6" },
];

/** Sample calendars: busy blocks per person per day, minutes from midnight. */
export const SAMPLE_BUSY: Record<string, Record<string, BusyBlock[]>> = {
  sofia: {
    mon: [{ start: 540, end: 600, title: "Team standup" }, { start: 660, end: 720, title: "Roadmap review" }],
    tue: [{ start: 540, end: 555, title: "Standup" }, { start: 660, end: 705, title: "Design review" }],
    wed: [{ start: 540, end: 555, title: "Standup" }, { start: 660, end: 720, title: "Planning" }],
    thu: [{ start: 540, end: 570, title: "Standup" }, { start: 660, end: 690, title: "Customer call" }],
    fri: [{ start: 570, end: 630, title: "Focus time" }],
  },
  maya: {
    mon: [{ start: 600, end: 660, title: "Design crit" }],
    tue: [{ start: 540, end: 585, title: "Focus time" }, { start: 690, end: 720, title: "1:1 with Priya" }],
    wed: [{ start: 630, end: 720, title: "User interviews" }],
    thu: [{ start: 540, end: 600, title: "Focus time" }, { start: 615, end: 645, title: "Design sync" }],
    fri: [{ start: 540, end: 585, title: "Portfolio review" }],
  },
  leo: {
    mon: [{ start: 555, end: 615, title: "Sprint planning" }],
    tue: [{ start: 555, end: 585, title: "Inbox zero" }, { start: 645, end: 690, title: "Sprint planning" }],
    wed: [
      { start: 555, end: 585, title: "Inbox zero" },
      { start: 600, end: 630, title: "Arsh office hours", tentative: true },
    ],
    thu: [{ start: 600, end: 660, title: "Code review" }],
    fri: [{ start: 600, end: 645, title: "Release check" }],
  },
  priya: {
    tue: [{ start: 600, end: 645, title: "Hiring sync" }],
    wed: [{ start: 540, end: 600, title: "Focus time" }],
    thu: [{ start: 630, end: 690, title: "Vendor call" }],
  },
  jonas: {
    tue: [{ start: 570, end: 630, title: "Infra review" }],
    wed: [{ start: 660, end: 720, title: "Support rotation" }],
    thu: [{ start: 540, end: 585, title: "Focus time" }],
  },
};

export function parseScheduleRequest(query: string, directory: SchedulerPerson[] = SAMPLE_DIRECTORY): ScheduleRequest {
  const q = query.toLowerCase();
  const dur = q.match(/(\d+)\s*(hours?|hrs?|h\b|minutes?|mins?|m\b)/);
  const duration = dur?.[1] && dur[2] ? Number(dur[1]) * (dur[2].startsWith("h") ? 60 : 1) : 30;
  const people = directory.filter((p) => q.includes((p.name.split(" ")[0] ?? "").toLowerCase()));
  const window = q.includes("afternoon")
    ? { id: "afternoons", label: "Afternoons", start: 780, end: 1020 }
    : q.includes("evening")
      ? { id: "evenings", label: "Evenings", start: 1020, end: 1200 }
      : { id: "mornings", label: "Mornings", start: 540, end: 720 };
  const range = q.includes("tomorrow")
    ? { label: "Tomorrow", detail: "Nov 3", days: DAYS.slice(1, 2) }
    : q.includes("today")
      ? { label: "Today", detail: "Nov 2", days: DAYS.slice(0, 1) }
      : { label: "Next week", detail: "Nov 2–6", days: DAYS };
  return { duration, people: people.length ? people : directory.slice(0, 2), range, window };
}

function busyFor(personId: string, dayId: string): BusyBlock[] {
  return SAMPLE_BUSY[personId]?.[dayId] ?? [];
}

interface Candidate { day: ScheduleDay; start: number; score: number; reason: string; conflicts: SlotSuggestion["conflicts"] }

export function findScheduleSlots(request: ScheduleRequest, organizer: SchedulerPerson = SAMPLE_ORGANIZER): SlotSuggestion[] {
  const attendees = [organizer, ...request.people];
  const { duration, window } = request;
  const candidates: Candidate[] = [];
  for (const day of request.range.days) {
    for (let start = window.start; start + duration <= window.end; start += 15) {
      const end = start + duration;
      const conflicts: SlotSuggestion["conflicts"] = [];
      let hard = 0;
      let buffer = Infinity;
      let afterTitle = "";
      for (const person of attendees) {
        for (const block of busyFor(person.id, day.id)) {
          if (block.start < end && start < block.end) {
            if (block.tentative) conflicts.push({ personId: person.id, title: block.title, tentative: true });
            else hard += 1;
          } else {
            buffer = Math.min(buffer, block.start >= end ? block.start - end : start - block.end);
            if (block.end === start && person.id === organizer.id) afterTitle = block.title;
          }
        }
      }
      if (hard > 0) continue;
      // Prefer mid-morning starts, a real buffer, and slots right after your own events.
      let score = Math.abs(start - 600) / 15 + conflicts.length * 6 + request.range.days.indexOf(day) * 3;
      if (afterTitle) score -= 6;
      if (buffer >= 15) score -= 4;
      if (day.id === "tue") score -= 2;
      if (day.id === "thu") score -= 1;
      const firstConflict = conflicts[0];
      const reason = firstConflict
        ? `${request.people.find((p) => p.id === firstConflict.personId)?.name.split(" ")[0] ?? "A guest"}’s ${firstConflict.title} is tentative`
        : afterTitle
          ? `Everyone free, right after your ${afterTitle}`
          : buffer >= 15 && buffer !== Infinity
            ? `Everyone free, ${Math.min(buffer, 30)} min buffer`
            : "Everyone free";
      candidates.push({ day, start, score, reason, conflicts });
    }
  }
  candidates.sort((a, b) => a.score - b.score);
  const picked: Candidate[] = [];
  for (const c of candidates) {
    if (picked.some((p) => p.day.id === c.day.id && Math.abs(p.start - c.start) < 60)) continue;
    picked.push(c);
    if (picked.length === 3) break;
  }
  // Ranked order for the sample week: best first, then the next clean slot, then the tentative one.
  picked.sort((a, b) => a.conflicts.length - b.conflicts.length || a.score - b.score);
  return picked.map((c, i) => ({
    id: `${c.day.id}-${c.start}`,
    day: c.day,
    start: c.start,
    end: c.start + duration,
    reason: i === 0 && c.conflicts.length === 0 ? c.reason : c.reason,
    conflicts: c.conflicts,
    busy: Object.fromEntries(attendees.map((p) => [p.id, busyFor(p.id, c.day.id)])),
  }));
}

export function formatTime(minutes: number): string {
  const h24 = Math.floor(minutes / 60);
  const m = minutes % 60;
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return m === 0 ? `${h} ${suffix}` : `${h}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function formatRange(start: number, end: number): string {
  const a = formatClock(start);
  const b = formatClock(end);
  const suffix = b.slice(-2);
  return a.endsWith(suffix) ? `${a.slice(0, -3)}–${b}` : `${a}–${b}`;
}

export function formatClock(minutes: number): string {
  const h24 = Math.floor(minutes / 60);
  const m = minutes % 60;
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}:${String(m).padStart(2, "0")} ${suffix}`;
}
