export interface Cohort {
  label: string;
  size: number;
  /** Retained workspaces per month since signup; null = not yet measured. */
  retained: (number | null)[];
}

export interface CohortSegment {
  id: string;
  label: string;
  cohorts: Cohort[];
}

export type CohortView = "heatmap" | "curves";

export interface CohortRetentionLabels {
  title: string;
  description: string;
  segmentGroup: string;
  viewGroup: string;
  heatmap: string;
  curves: string;
  month1: string;
  month6: string;
  newWorkspaces: string;
  deltaContext: string;
  signedUp: string;
  retainedLegend: string;
  averageLegend: string;
  cohortLegend: string;
  average: string;
  monthsSinceSignup: string;
  monthShort: string;
  cohortSuffix: string;
  month: string;
  stillActive: string;
  vsAverage: string;
  of: string;
  pts: string;
  chartLabel: string;
  keyboardHint: string;
  tableCaption: string;
  tableCohort: string;
  tableWorkspaces: string;
  tableMonth: string;
  notMeasured: string;
}

export const DEFAULT_LABELS: CohortRetentionLabels = {
  title: "Cohort retention",
  description: "Monthly activity after signup through August 2026.",
  segmentGroup: "Segment",
  viewGroup: "View",
  heatmap: "Heatmap",
  curves: "Curves",
  month1: "Month 1 retention",
  month6: "Month 6 retention",
  newWorkspaces: "New workspaces",
  deltaContext: "latest 3 vs first 3 cohorts",
  signedUp: "Signed up Aug 2025 to Jul 2026",
  retainedLegend: "% retained",
  averageLegend: "Average, size-weighted",
  cohortLegend: "One line per cohort",
  average: "Average",
  monthsSinceSignup: "Months since signup",
  monthShort: "Month",
  cohortSuffix: "cohort",
  month: "Month",
  stillActive: "Still active",
  vsAverage: "Vs average",
  of: "of",
  pts: "pts",
  chartLabel: "Cohort retention chart",
  keyboardHint:
    "Use the arrow keys to move between cohorts and months, Home and End to jump within a cohort, and Escape to clear.",
  tableCaption: "Share of all workspaces still active by months since signup",
  tableCohort: "Cohort",
  tableWorkspaces: "Workspaces",
  tableMonth: "Month",
  notMeasured: "Not yet measured",
};

export interface CohortRetentionProps {
  /** Segments with cohort sizes and retained counts. Defaults to sample data. */
  segments?: CohortSegment[];
  defaultSegmentId?: string;
  defaultView?: CohortView;
  labels?: Partial<CohortRetentionLabels>;
  className?: string;
}
