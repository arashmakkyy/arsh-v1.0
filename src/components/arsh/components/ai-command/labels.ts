import type { AiCommandLabels } from "./types";

export const DEFAULT_LABELS: AiCommandLabels = {
  search: "Search",
  ask: "Ask AI",
  searchInput: "Search or ask",
  searchPlaceholder: "Search or ask a question",
  askPlaceholder: "Ask anything about your workspace",
  suggested: "Suggested",
  pages: "Pages",
  actions: "Actions",
  connectedApps: "Connected apps",
  suggestedQuestions: "Try asking",
  nextSteps: "Suggested actions",
  thinking: "Searching your workspace",
  writing: "Writing",
  ready: "Answer ready",
  reading: (count) => `Reading ${count} ${count === 1 ? "source" : "sources"}`,
  answeredFrom: (count) => `Answered from ${count} ${count === 1 ? "source" : "sources"}`,
  answeredStatus: "Answered",
  errorTitle: "Couldn't finish that answer",
  errorBody: "Something went wrong while answering. Try again.",
  retry: "Retry",
  actionFailed: "Action failed",
  close: "Close command palette",
  clear: "Clear search",
  modeGroup: "Mode",
  navigateHint: "Navigate",
  openHint: "Open",
  askHint: "Ask",
  backHint: "Back",
  runHint: "Run",
  resultsLabel: "Results",
  questionsLabel: "Questions",
  askAi: "Ask AI",
  sourcesLabel: "Sources",
  copyAnswer: "Copy answer",
  copied: "Copied",
  copyAnnouncement: "Copy answer: Copied",
  askAbout: (query) => `Ask “${query}”`,
  citationLabel: (index, title) => `Source ${index}: ${title}`,
  resultsCount: (count) => `${count} ${count === 1 ? "result" : "results"}`,
  asked: (question) => `Asking: ${question}`,
  answered: (question) => `Answer ready for: ${question}`,
  answerReady: (actions, summary) =>
    actions > 0
      ? `Answer ready, ${actions} suggested ${actions === 1 ? "action" : "actions"}. ${summary}`
      : `Answer ready. ${summary}`,
  actionRunning: (label) => `Running: ${label}`,
  actionDone: (label) => `Done: ${label}`,
  actionError: (label) => `Failed: ${label}`,
  simulated: "Simulated, nothing was sent",
  simulatedOpen: "Simulated, no page was opened",
};

export function mergeLabels(overrides?: Partial<AiCommandLabels>): AiCommandLabels {
  return overrides ? { ...DEFAULT_LABELS, ...overrides } : DEFAULT_LABELS;
}
