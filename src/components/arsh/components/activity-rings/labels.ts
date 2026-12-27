/** Centralized copy and spoken-summary builders for Activity Rings. */
export const DEFAULT_LABELS = {
  /** Accessible name of the section. */
  section: "Activity",
  /** Accessible name of the week picker radiogroup. */
  dayPicker: "Day",
  /** Default center caption when no goal is isolated. */
  ofGoals: "of goals",
  /** Spoken summary of a legend row, e.g. "Move, 420 of 500 kcal, 84 percent". */
  goal: (label: string, value: string, goal: string, unit: string, percent: number) =>
    `${label}, ${value} of ${goal}${unit ? ` ${unit}` : ""}, ${percent} percent`,
  /** One goal inside the rings image label, e.g. "Move 84%". */
  ringPart: (label: string, percent: number) => `${label} ${percent}%`,
  /** Accessible label of the rings image. */
  rings: (day: string, parts: string[]) => {
    const body = parts.join(", ");
    return day && body ? `${day}: ${body}` : body || day;
  },
} as const;
