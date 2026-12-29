export interface BudgetLine {
  id: string;
  name: string;
  /** Budget amount keyed by period id. */
  budget: Record<string, number>;
  /** Actual spend keyed by period id. */
  actual: Record<string, number>;
}

export interface BudgetDepartment {
  id: string;
  name: string;
  owner: { name: string; avatar?: string };
  lines: BudgetLine[];
}

export interface BudgetPeriod {
  id: string;
  /** Short label for the switch. */
  label: string;
  /** Description shown under the title. */
  description: string;
  /** Phrase for screen reader sentences, e.g. "in September". */
  phrase: string;
}

export interface BudgetVarianceLabels {
  department: string;
  actual: string;
  budget: string;
  variance: string;
  total: string;
  departments: (count: number) => string;
  of: string;
  over: string;
  under: string;
  onPlan: string;
  favorable: string;
  unfavorable: string;
  spentOf: string;
  overBudget: string;
  underBudget: string;
  showing: string;
  legendOver: string;
  legendBand: (low: number, high: number) => string;
  periodGroup: string;
}

export const DEFAULT_LABELS: BudgetVarianceLabels = {
  department: "Department",
  actual: "Actual",
  budget: "Budget",
  variance: "Variance",
  total: "Total operating spend",
  departments: (count) => `${count} departments`,
  of: "of",
  over: "over",
  under: "under",
  onPlan: "on plan",
  favorable: "favorable",
  unfavorable: "unfavorable",
  spentOf: "spent of",
  overBudget: "over budget",
  underBudget: "under budget",
  showing: "Showing",
  legendOver: "Over budget",
  legendBand: (low, high) => `${low} to ${high}% of budget`,
  periodGroup: "Reporting period",
};

export interface BudgetVarianceProps {
  departments?: BudgetDepartment[];
  periods?: BudgetPeriod[];
  defaultPeriod?: string;
  defaultExpanded?: string | null;
  ranges?: [number, number];
  onPlanThreshold?: number;
  currency?: string;
  title?: string;
  description?: string;
  onPeriodChange?: (periodId: string) => void;
  onDepartmentToggle?: (departmentId: string, open: boolean) => void;
  labels?: Partial<BudgetVarianceLabels>;
  className?: string;
}
