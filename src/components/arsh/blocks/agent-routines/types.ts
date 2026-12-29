export type RoutineFrequency = "hourly" | "daily" | "weekdays" | "weekly";

export interface RoutineSchedule {
  frequency: RoutineFrequency;
  /** 24 hour "HH:MM"; for hourly only the minute is used. */
  time: string;
  /** Day of week 0-6 (Sunday first), used by weekly schedules. */
  day?: number;
}

export type RoutineSource = "linear" | "github" | "sentry" | "google-calendar" | "notion";

export type RoutineModel =
  | "claude-opus-5-5"
  | "claude-sonnet-5-5"
  | "claude-haiku-5-5"
  | "gpt-6-luna"
  | "gemini-3-8-flash";

export type RoutineRunStatus = "success" | "failed" | "skipped";

export interface RoutineRun {
  id: string;
  status: RoutineRunStatus;
  /** Epoch milliseconds, a Date, or an ISO date-time string. */
  at: number | Date | string;
  summary: string;
  durationMs?: number;
}

export interface Routine {
  id: string;
  name: string;
  instruction: string;
  schedule: RoutineSchedule;
  sources: RoutineSource[];
  /** "#channel" or "Direct message". */
  destination: string;
  model: RoutineModel;
  enabled: boolean;
  /** Run history, oldest first; only the last 14 show. */
  history: RoutineRun[];
  /** Latest run output: first line is the title, "- " lines are list items. */
  report?: string;
  /** Step labels shown while a run is in progress. */
  steps?: string[];
  /** Series color 1 to 4 for the run progress line. */
  accent?: 1 | 2 | 3 | 4;
}

export interface RoutineRunResult {
  run: RoutineRun;
  report?: string;
}

export interface AgentRoutinesLabels {
  newRoutine: string;
  runNow: string;
  stop: string;
  running: string;
  paused: string;
  latestRun: string;
  instructions: string;
  schedule: string;
  postedTo: string;
  sentAsDirectMessage: string;
  directMessage: string;
  describeRoutine: string;
  runs: string;
  reads: string;
  postsTo: string;
  when: string;
  chooseSources: string;
  cancel: string;
  addRoutine: string;
  useExample: string;
  exampleSentence: string;
  parseHint: string;
  parseNote: string;
  hourly: string;
  daily: string;
  weekdays: string;
  weekly: string;
  time: string;
  day: string;
  minutePastHour: string;
  cron: string;
  succeeded: string;
  failed: string;
  skipped: string;
  today: string;
  yesterday: string;
  last: string;
  onSchedule: string;
  simulatedNote: string;
}

export interface AgentRoutinesProps {
  routines?: Routine[];
  onRun?: (routine: Routine) => Promise<RoutineRunResult> | RoutineRunResult | void;
  onToggle?: (id: string, enabled: boolean) => void;
  onSave?: (routine: Routine, meta: { created: boolean }) => void;
  now?: number | Date;
  defaultOpenId?: string | null;
  title?: string;
  labels?: Partial<AgentRoutinesLabels>;
  className?: string;
}
