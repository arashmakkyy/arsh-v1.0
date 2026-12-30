export interface Person { id: string; name: string; tone?: string }
export interface PullRequest {
  title: string; number: number; repository?: string;
  headBranch: string; baseBranch: string; commitCount: number;
  author: Person; openedAt?: string;
}
export type DiffLineType = "hunk" | "ctx" | "add" | "del";
export interface DiffLine {
  id: string; type: DiffLineType; text: string;
  oldStart?: number; newStart?: number; context?: string;
}
export interface ReviewFile {
  id: string; path: string; language: "ts" | "md";
  status: "added" | "modified"; lines: DiffLine[];
}
export interface ReviewComment { id: string; author: Person; body: string; time: string }
export interface Suggestion { lines: string[]; replaces: string[]; applied?: boolean }
export interface ReviewThread {
  id: string; fileId: string; lineId: string; label: string;
  comments: ReviewComment[]; resolved?: boolean; pending?: boolean;
  suggestion?: Suggestion;
}
export interface CodeReviewLabels {
  approve?: string; approved?: string; viewed?: string; newFile?: string;
  applySuggestion?: string; reply?: string; resolve?: string; reopen?: string;
  suggestedChange?: string; resolved?: string; suggestionApplied?: string;
  youApproved?: string; undo?: string; tryAgain?: string; submitting?: string;
}
