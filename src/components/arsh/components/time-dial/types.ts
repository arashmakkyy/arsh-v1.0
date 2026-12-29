export interface TimeDialCity {
  id: string;
  name: string;
  code: string;
  /** Minutes from UTC, in steps of 15. */
  offset: number;
}

export interface TimeDialLabels {
  home?: string;
  hint?: string;
  nextDay?: string;
  previousDay?: string;
  dayChip?: (days: number) => string;
  atWork?: string;
}

export interface TimeDialProps {
  cities: TimeDialCity[];
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  homeId?: string;
  defaultHomeId?: string;
  onHomeChange?: (id: string) => void;
  min?: number;
  max?: number;
  weekday?: number;
  hourCycle?: 12 | 24;
  workingHours?: [start: number, end: number];
  label?: string;
  labels?: TimeDialLabels;
  className?: string;
}
