import type { DemoEntry } from "../registry";
import { BudgetVarianceDemo } from "./BudgetVarianceDemo";

export const demo: DemoEntry = {
  id: "budget-variance",
  title: "Budget Variance",
  kind: "block",
  tier: "pro",
  Component: BudgetVarianceDemo,
};
