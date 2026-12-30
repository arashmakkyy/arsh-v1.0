import type { CategoryStat } from "./grid";
import {
  isImproved,
  isRegression,
  type EvalCaseResult,
  type EvalFilter,
  type EvalSuiteData,
} from "./types";

export function computeStats(suite: EvalSuiteData, results: Record<string, EvalCaseResult>) {
const categories: CategoryStat[] = (() => {
  const names = suite.categories ?? [...new Set(suite.cases.map((c) => c.category))];
  return names.map((name) => {
    const cases = suite.cases.filter((c) => c.category === name);
    const rs = cases.map((c) => results[c.id]).filter(Boolean) as EvalCaseResult[];
    return {
      name,
      cases,
      passed: rs.filter((r) => r.outcome === "pass").length,
      failed: rs.filter((r) => r.outcome === "fail").length,
      errors: rs.filter((r) => r.outcome === "error").length,
      scored: rs.length,
      baselinePassed: cases.filter((c) => c.baseline === "pass").length,
    };
  });
})();

const total = suite.cases.length;
const scored = Object.keys(results).length;
const passed = Object.values(results).filter((r) => r.outcome === "pass").length;
const baselineScore = total
  ? (suite.cases.filter((c) => c.baseline === "pass").length / total) * 100
  : 0;
const score = scored > 0 ? (passed / total) * 100 : null;
const regressions = suite.cases.filter((c) => isRegression(c, results[c.id]));
const improved = suite.cases.filter((c) => isImproved(c, results[c.id]));
const counts: Record<EvalFilter, number> = {
  all: total,
  failed: Object.values(results).filter((r) => r.outcome !== "pass").length,
  regressions: regressions.length,
  improved: improved.length,
};
  return { categories, total, scored, baselineScore, score, regressions, improved, counts };
}
