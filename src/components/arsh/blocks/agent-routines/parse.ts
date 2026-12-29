import { DAY_NAMES } from "./schedule";
import type { RoutineSchedule, RoutineSource } from "./types";

export interface Draft {
  name: string;
  schedule: RoutineSchedule | null;
  sources: RoutineSource[];
  destination: string | null;
}

export function parseSentence(text: string): Draft {
  const lower = text.toLowerCase();
  let schedule: RoutineSchedule | null = null;
  const timeMatch = lower.match(/(\d{1,2}):(\d{2})/);
  const time = timeMatch
    ? `${String(Number(timeMatch[1]) % 24).padStart(2, "0")}:${timeMatch[2]}`
    : "09:00";
  const dayIndex = DAY_NAMES.findIndex(d => lower.includes(d.toLowerCase()));
  if (/every hour|hourly/.test(lower)) schedule = { frequency: "hourly", time: `00:${time.split(":")[1]}` };
  else if (/weekday/.test(lower)) schedule = { frequency: "weekdays", time };
  else if (dayIndex >= 0) schedule = { frequency: "weekly", time, day: dayIndex };
  else if (/every day|daily/.test(lower)) schedule = { frequency: "daily", time };

  const sources: RoutineSource[] = [];
  if (/linear|issues/.test(lower)) sources.push("linear");
  if (/github|pull request|merged pr|prs\b/.test(lower)) sources.push("github");
  if (/sentry|errors|spikes/.test(lower)) sources.push("sentry");
  if (/calendar|meetings/.test(lower)) sources.push("google-calendar");
  if (/notion|docs/.test(lower)) sources.push("notion");

  const channel = lower.match(/#[a-z][\w-]*/);
  const destination = channel ? channel[0] : /direct message|\bdm\b/.test(lower) ? "Direct message" : null;

  const cleaned = text
    .replace(/every (monday|tuesday|wednesday|thursday|friday|saturday|sunday|day|hour|weekday)s?/gi, "")
    .replace(/at \d{1,2}:\d{2}/gi, "")
    .replace(/to #[a-z][\w-]*/gi, "")
    .replace(/^[\s,]+|[\s,]+$/g, "")
    .trim();
  const name = cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : "";
  return { name, schedule, sources, destination };
}

