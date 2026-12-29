import type { ReactNode } from "react";

export type ToolCallStatus =
  | "running"
  | "success"
  | "error"
  | "approval"
  | "denied";

export type BuiltInTool = "github" | "linear" | "postgres" | "slack" | "gmail" | "web";

export type ToolCallTool = BuiltInTool | { name: string; mark: ReactNode };

export type ToolCallValue =
  | string
  | number
  | boolean
  | null
  | ToolCallValue[]
  | { [key: string]: ToolCallValue };

export interface ToolCallListItem {
  lead?: string;
  title: string;
  tag?: string;
}

export type ToolCallOutput =
  | { type: "list"; items: ToolCallListItem[] }
  | { type: "table"; columns: string[]; rows: (string | number | null)[][] }
  | { type: "json"; value: ToolCallValue }
  | { type: "text"; text: string };

export interface ToolCallData {
  id: string;
  tool: ToolCallTool;
  title: string;
  titles?: Partial<Record<ToolCallStatus, string>>;
  status: ToolCallStatus;
  input?: Record<string, ToolCallValue>;
  output?: ToolCallOutput;
  summary?: string;
  message?: string;
  durationMs?: number;
}

export interface ToolCallLabels {
  input: string;
  output: string;
  error: string;
  allow: string;
  deny: string;
  retry: string;
  copy: string;
  copied: string;
  copyFailed: string;
  showMoreLines: string;
  showMoreRows: string;
  showLess: string;
  runsAfterAllow: string;
  usingTools: string;
  usedTools: string;
  waitingApproval: string;
  failedCount: string;
  toolSingular: string;
  toolPlural: string;
  running: string;
  done: string;
  failed: string;
  needsApproval: string;
  denied: string;
  simulated: string;
}

export const DEFAULT_LABELS: ToolCallLabels = {
  input: "Input",
  output: "Output",
  error: "Error",
  allow: "Allow",
  deny: "Deny",
  retry: "Retry",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Copy failed",
  showMoreLines: "Show {count} more lines",
  showMoreRows: "Show {count} more rows",
  showLess: "Show less",
  runsAfterAllow: "Runs after you allow it.",
  usingTools: "Using {count} {tools}",
  usedTools: "Used {count} {tools}",
  waitingApproval: "Waiting for approval",
  failedCount: "{count} failed",
  toolSingular: "tool",
  toolPlural: "tools",
  running: "Running",
  done: "Done",
  failed: "Failed",
  needsApproval: "Needs approval",
  denied: "Denied",
  simulated: "This preview simulates the action, so nothing was sent.",
};

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? `{${key}}`),
  );
}

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

export function deriveSummary(call: ToolCallData): string | undefined {
  if (call.summary) return call.summary;
  const out = call.output;
  if (!out) return undefined;
  if (out.type === "list")
    return `${out.items.length} ${out.items.length === 1 ? "result" : "results"}`;
  if (out.type === "table")
    return `${out.rows.length} ${out.rows.length === 1 ? "row" : "rows"}`;
  if (out.type === "json" && out.value && typeof out.value === "object" && !Array.isArray(out.value)) {
    const n = Object.keys(out.value).length;
    return `${n} ${n === 1 ? "field" : "fields"}`;
  }
  return undefined;
}
