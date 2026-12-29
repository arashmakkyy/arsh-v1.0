import type { CSSProperties } from "react";

export type DateReelMode = "datetime" | "date" | "time";

export interface DateReelPreset {
  label: string;
  value: Date | ((today: Date) => Date);
}

export interface DateReelLabels {
  day: string;
  month: string;
  date: string;
  year: string;
  hour: string;
  minute: string;
  period: string;
  at: string;
  today: string;
  quickPicks: string;
  confirm: string;
  confirming: string;
  confirmed: string;
  confirmFailed: string;
}

export const DEFAULT_LABELS: DateReelLabels = {
  day: "Day",
  month: "Month",
  date: "Date",
  year: "Year",
  hour: "Hour",
  minute: "Minute",
  period: "AM or PM",
  at: "at",
  today: "Today",
  quickPicks: "Quick picks",
  confirm: "Confirm",
  confirming: "Confirming",
  confirmed: "Confirmed",
  confirmFailed: "Try again",
};

export interface DateReelProps {
  mode?: DateReelMode;
  value?: Date;
  defaultValue?: Date;
  onChange?: (value: Date) => void;
  today?: Date;
  minDate?: Date;
  maxDate?: Date;
  minuteStep?: 1 | 5 | 10 | 15 | 30;
  hourCycle?: 12 | 24;
  locale?: string;
  presets?: DateReelPreset[] | false;
  title?: string;
  onConfirm?: (value: Date) => void | Promise<void>;
  labels?: Partial<DateReelLabels>;
  intro?: boolean;
  speed?: number;
  paused?: boolean;
  accent?: string;
  label?: string;
  className?: string;
  style?: CSSProperties;
}
