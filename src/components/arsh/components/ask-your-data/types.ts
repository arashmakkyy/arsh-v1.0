import type { ReactNode } from "react";

export type AskYourDataChart = "bar" | "line" | "table";

// Default series palette, derived from the foundation tone tokens with the
// lightness/chroma pinned so bars stay vivid in both themes (the raw tones
// swing muted in light and pastel in dark). Order: blue, purple, amber, teal.
export const SERIES_COLORS = [
  "oklch(from var(--tone-sky) calc(0.42 + l * 0.25) 0.19 calc(h + 17))",
  "oklch(from var(--tone-violet) calc(0.34 + l * 0.21) 0.2 calc(h + 32))",
  "oklch(from var(--tone-amber) calc(0.71 - l * 0.11) 0.155 calc(h + 52 - l * 81))",
  "oklch(from var(--tone-teal) calc(0.68 - l * 0.2) 0.11 calc(h + 42 - l * 64))",
];

export interface AskYourDataSeries {
  id: string;
  label: string;
  values: number[];
  color?: string;
}

export interface AskYourDataResult {
  title: string;
  subtitle?: string;
  categories: string[];
  series: AskYourDataSeries[];
  stacked?: boolean;
  legendValue?: "sum" | "last" | "none";
  chart?: AskYourDataChart;
  categoryLabel?: string;
  formatValue?: (value: number) => string;
  insight?: string;
  rowCount?: number;
  durationMs?: number;
}

export interface AskYourDataSource {
  name: string;
  dialect?: string;
  mark?: ReactNode;
}

export interface AskYourDataLabels {
  ask: string;
  stop: string;
  generatedSql: string;
  copySql: string;
  copied: string;
  questionFor: string;
  emptyTitle: string;
  emptyBody: string;
  writingSql: string;
  readingSchema: string;
  runningQuery: string;
  readOnlyOn: string;
  rows: string;
  lines: string;
  bar: string;
  line: string;
  table: string;
  total: string;
  category: string;
  noMatchingData: string;
  tryDifferent: string;
  tryAgain: string;
  queryFailed: string;
  couldNotWrite: string;
  simulated: string;
}

export const DEFAULT_LABELS: AskYourDataLabels = {
  ask: "Ask",
  stop: "Stop",
  generatedSql: "Generated SQL",
  copySql: "Copy SQL",
  copied: "Copied",
  questionFor: "Question for {source}",
  emptyTitle: "Ask in plain words",
  emptyBody: "Answers are charted from a read only query on {source}",
  writingSql: "Writing SQL",
  readingSchema: "Reading the {source} schema",
  runningQuery: "Running query",
  readOnlyOn: "Read only on {source}",
  rows: "rows",
  lines: "lines",
  bar: "Bar",
  line: "Line",
  table: "Table",
  total: "Total",
  category: "Category",
  noMatchingData: "No matching data",
  tryDifferent: "Try a different question",
  tryAgain: "Try again",
  queryFailed: "Query failed",
  couldNotWrite: "Could not write a query",
  simulated: "Simulated with sample data, nothing was queried.",
};

export interface AskYourDataProps {
  question?: string;
  defaultQuestion?: string;
  onQuestionChange?: (question: string) => void;
  placeholder?: string;
  source?: AskYourDataSource;
  suggestions?: string[];
  generateSql?: (
    question: string,
    ctx: { signal: AbortSignal; source: AskYourDataSource },
  ) => Promise<string | AsyncIterable<string>> | string | AsyncIterable<string>;
  runQuery?: (
    sql: string,
    ctx: {
      signal: AbortSignal;
      question: string;
      onProgress: (rowsScanned: number, totalRows?: number) => void;
    },
  ) => Promise<AskYourDataResult>;
  onResult?: (result: AskYourDataResult, details: { question: string; sql: string }) => void;
  onError?: (error: unknown, details: { question: string; stage: "sql" | "query" }) => void;
  chart?: AskYourDataChart;
  defaultChart?: AskYourDataChart;
  onChartChange?: (chart: AskYourDataChart) => void;
  autoRun?: boolean;
  keepSqlOpen?: boolean;
  labels?: Partial<AskYourDataLabels>;
  className?: string;
}
