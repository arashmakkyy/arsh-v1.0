import type { ReactNode } from "react";

export type EvalOutcome = "pass" | "fail" | "error";
export type EvalFilter = "all" | "failed" | "regressions" | "improved";

export interface EvalModel {
  name: string;
  brand?: "claude" | "openai";
  mark?: ReactNode;
}

export interface EvalCase {
  id: string;
  category: string;
  title: string;
  baseline: EvalOutcome;
  input?: string;
  expected?: string;
  baselineOutput?: string;
  baselineScores?: number[];
}

export interface EvalSuiteData {
  name: string;
  candidate: { version: string; model: EvalModel };
  baseline: { version: string; model: EvalModel };
  judge: EvalModel;
  categories?: string[];
  rubric: string[];
  cases: EvalCase[];
  estimate?: { costUsd: number; seconds: number };
}

export interface EvalCaseResult {
  caseId: string;
  outcome: EvalOutcome;
  output?: string;
  scores?: number[];
  rationale?: string;
  error?: string;
  costUsd?: number;
}

export interface EvalRunRecord {
  id: string;
  label: string;
  score: number;
  date?: string;
}

export interface EvalSuiteLabels {
  against: string;
  testCases: string;
  judge: string;
  run: string;
  stop: string;
  runAgain: string;
  score: string;
  notRunYet: string;
  scoring: string;
  scored: string;
  pts: string;
  lastRuns: string;
  baselineWord: string;
  cost: string;
  time: string;
  about: string;
  passed: string;
  failed: string;
  errors: string;
  regressions: string;
  pass: string;
  fail: string;
  error: string;
  regression: string;
  all: string;
  improved: string;
  triaged: string;
  showMore: string;
  showFewer: string;
  emptyBefore: string;
  emptyNone: string;
  input: string;
  expected: string;
  markExpected: string;
  openIssue: string;
  undo: string;
  markedExpected: string;
  issueOpened: string;
  simulatedRun: string;
  simulatedTriage: string;
  runFailed: string;
  tryAgain: string;
  same: string;
}

export const DEFAULT_LABELS: EvalSuiteLabels = {
  against: "against",
  testCases: "test cases",
  judge: "Judge",
  run: "Run",
  stop: "Stop",
  runAgain: "Run again",
  score: "Score",
  notRunYet: "Not run yet",
  scoring: "Scoring",
  scored: "scored",
  pts: "pts",
  lastRuns: "Last {count} runs",
  baselineWord: "baseline",
  cost: "Cost",
  time: "Time",
  about: "About",
  passed: "passed",
  failed: "failed",
  errors: "errors",
  regressions: "regressions",
  pass: "Pass",
  fail: "Fail",
  error: "Error",
  regression: "Regression",
  all: "All",
  improved: "Improved",
  triaged: "triaged",
  showMore: "Show {count} more",
  showFewer: "Show fewer",
  emptyBefore: "Run the suite to compare every case with {version}.",
  emptyNone: "No cases match this filter.",
  input: "Input",
  expected: "Expected",
  markExpected: "Mark as expected",
  openIssue: "Open issue",
  undo: "Undo",
  markedExpected: "Marked as expected. Later runs will not count it as a regression.",
  issueOpened: "Issue {key} opened.",
  simulatedRun: "Simulated run.",
  simulatedTriage: "Simulated triage.",
  runFailed: "The run failed.",
  tryAgain: "Try again",
  same: "Same",
};

export interface EvalSuiteProps {
  suite?: EvalSuiteData;
  runs?: EvalRunRecord[];
  onRun?: (
    suite: EvalSuiteData,
    context: { signal: AbortSignal; started: (caseId: string) => void },
  ) => AsyncIterable<EvalCaseResult> | Promise<EvalCaseResult[]>;
  onTriage?: (
    caseId: string,
    action: "expected" | "issue",
  ) => void | string | Promise<void | string>;
  defaultFilter?: EvalFilter;
  labels?: Partial<EvalSuiteLabels>;
  className?: string;
}

export function isRegression(c: EvalCase, r?: EvalCaseResult): boolean {
  return !!r && c.baseline === "pass" && r.outcome !== "pass";
}
export function isImproved(c: EvalCase, r?: EvalCaseResult): boolean {
  return !!r && c.baseline !== "pass" && r.outcome === "pass";
}
export function fmtPts(v: number): string {
  return (Math.round(Math.abs(v) * 10) / 10).toFixed(1);
}
export function fmtDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}
