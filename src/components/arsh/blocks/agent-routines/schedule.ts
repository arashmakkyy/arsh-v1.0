import type { AgentRoutinesLabels, RoutineRun, RoutineSchedule } from "./types";

export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function parseTime(time: string): { hour: number; minute: number } {
  const [h = 9, m = 0] = time.split(":").map(Number);
  return { hour: Number.isFinite(h) ? h % 24 : 9, minute: Number.isFinite(m) ? m % 60 : 0 };
}

export function formatClock(hour: number, minute: number): string {
  return `${hour}:${String(minute).padStart(2, "0")}`;
}

export function scheduleWords(schedule: RoutineSchedule): string {
  const { hour, minute } = parseTime(schedule.time);
  const clock = formatClock(hour, minute);
  switch (schedule.frequency) {
    case "hourly":
      return `Every hour at :${String(minute).padStart(2, "0")}`;
    case "daily":
      return `Daily at ${clock}`;
    case "weekdays":
      return `Weekdays at ${clock}`;
    case "weekly":
      return `${DAY_NAMES[schedule.day ?? 1]}s at ${clock}`;
  }
}

export function cronExpression(schedule: RoutineSchedule): string {
  const { hour, minute } = parseTime(schedule.time);
  switch (schedule.frequency) {
    case "hourly":
      return `${minute} * * * *`;
    case "daily":
      return `${minute} ${hour} * * *`;
    case "weekdays":
      return `${minute} ${hour} * * 1-5`;
    case "weekly":
      return `${minute} ${hour} * * ${schedule.day ?? 1}`;
  }
}

function matchesDay(schedule: RoutineSchedule, date: Date): boolean {
  const day = date.getDay();
  switch (schedule.frequency) {
    case "hourly":
    case "daily":
      return true;
    case "weekdays":
      return day >= 1 && day <= 5;
    case "weekly":
      return day === (schedule.day ?? 1);
  }
}

/** Next run strictly after `now`, in local time. */
export function nextRun(schedule: RoutineSchedule, now: Date): Date {
  const { hour, minute } = parseTime(schedule.time);
  const candidate = new Date(now);
  candidate.setSeconds(0, 0);
  if (schedule.frequency === "hourly") {
    candidate.setMinutes(minute);
    if (candidate.getTime() <= now.getTime()) candidate.setHours(candidate.getHours() + 1);
    return candidate;
  }
  candidate.setHours(hour, minute, 0, 0);
  for (let i = 0; i < 8; i += 1) {
    if (candidate.getTime() > now.getTime() && matchesDay(schedule, candidate)) return candidate;
    candidate.setDate(candidate.getDate() + 1);
  }
  return candidate;
}

export function countdownWords(target: Date, now: Date): string {
  const diff = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  const days = Math.floor(diff / 86400);
  const hours = Math.floor((diff % 86400) / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;
  if (days > 0) return `In ${days} d ${hours} h`;
  if (hours > 0) return `In ${hours} h ${minutes} min`;
  return `In ${minutes} min ${seconds} s`;
}

export function runDate(run: RoutineRun): Date {
  return run.at instanceof Date ? run.at : new Date(run.at);
}

function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** "Today 6:00", "Yesterday 9:00", "Fri 16 Oct, 16:00" — relative to `now`. */
export function runWhen(date: Date, now: Date, labels: AgentRoutinesLabels): string {
  const clock = formatClock(date.getHours(), date.getMinutes());
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (sameDay(date, now)) return `${labels.today} ${clock}`;
  if (sameDay(date, yesterday)) return `${labels.yesterday} ${clock}`;
  return `${DAY_SHORT[date.getDay()]} ${date.getDate()} ${MONTH_SHORT[date.getMonth()]}, ${clock}`;
}

/** Lowercase relative form for the last-run pill: "yesterday 9:00", "today 6:00". */
export function runWhenLower(date: Date, now: Date, labels: AgentRoutinesLabels): string {
  const text = runWhen(date, now, labels);
  if (text.startsWith(labels.today) || text.startsWith(labels.yesterday)) {
    return text.charAt(0).toLowerCase() + text.slice(1);
  }
  return text;
}

export function durationWords(durationMs?: number): string {
  if (!durationMs) return "";
  const seconds = Math.round(durationMs / 1000);
  if (seconds < 60) return `${seconds} s`;
  return `${Math.floor(seconds / 60)} min ${seconds % 60} s`;
}
