import type { GanttStatus, GanttTask } from "./types";

export const DAY = 86400000;
export const parseDay = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y!, m! - 1, d!);
};
export const toISO = (t: number) => new Date(t).toISOString().slice(0, 10);
export const addDays = (iso: string, n: number) => toISO(parseDay(iso) + n * DAY);
export const diffDays = (a: string, b: string) => Math.round((parseDay(b) - parseDay(a)) / DAY);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const fmtDay = (iso: string) => {
  const d = new Date(parseDay(iso));
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
};
export const monthName = (t: number) =>
  ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][new Date(t).getUTCMonth()]!;
export const workdays = (start: string, end: string) => {
  let n = 0;
  for (let t = parseDay(start); t <= parseDay(end); t += DAY) {
    const dow = new Date(t).getUTCDay();
    if (dow !== 0 && dow !== 6) n++;
  }
  return n;
};

export function taskStatus(task: GanttTask, tasks: GanttTask[], today: string): GanttStatus {
  const conflict = (task.dependsOn ?? []).some((id) => {
    const dep = tasks.find((t) => t.id === id);
    return dep && parseDay(task.start) <= parseDay(dep.end) && !dep.milestone
      ? parseDay(task.start) < parseDay(dep.end)
      : dep?.milestone ? parseDay(task.start) < parseDay(dep.start) : false;
  });
  if (conflict) return "conflict";
  const p = task.progress ?? 0;
  if (task.milestone) return parseDay(today) >= parseDay(task.start) ? "reached" : "not-started";
  if (p >= 1) return "done";
  if (parseDay(today) < parseDay(task.start)) return "not-started";
  const span = diffDays(task.start, task.end) + 1;
  const elapsed = Math.min(span, diffDays(task.start, today) + 1) / span;
  return elapsed - p > 0.15 ? "behind" : "on-track";
}
export const STATUS_LABEL: Record<GanttStatus, string> = {
  done: "Done", reached: "Reached", "on-track": "On track",
  behind: "Behind", conflict: "Conflict", "not-started": "Not started",
};
