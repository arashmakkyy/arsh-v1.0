export interface SidePanelLabels {
  thisPage: string;
  selectionChip: (label: string) => string;
  askAbout: (title: string) => string;
  emptyNote: string;
  placeholder: string;
  send: string;
  stop: string;
  closeAssistant: string;
  openAssistant: (name: string) => string;
  askAboutSelection: string;
  apply: string;
  discard: string;
  undo: string;
  retry: string;
  appliedToPage: string;
  discarded: string;
  undone: string;
  stopped: string;
  didNotRespond: (model: string) => string;
  wordsMeta: (after: number, before: number) => string;
  addsColumn: (column: string) => string;
  updated: (label: string) => string;
  contextLabel: string;
  conversationLabel: string;
  readingPage: string;
  answerReady: string;
  answerReadyChange: (label: string) => string;
  appliedStatus: (label: string) => string;
  undoneStatus: (label: string) => string;
  discardedStatus: (label: string) => string;
  stoppedStatus: string;
  errorStatus: (model: string, detail: string) => string;
  selectionAdded: (label: string) => string;
  messageAssistant: string;
}

export const DEFAULT_LABELS: SidePanelLabels = {
  thisPage: "This page",
  selectionChip: (label) => `Selection: ${label}`,
  askAbout: (title) => `Ask about ${title}`,
  emptyNote: "Simulated replies. Review edits before applying.",
  placeholder: "Ask about this page",
  send: "Send",
  stop: "Stop",
  closeAssistant: "Close assistant",
  openAssistant: (name) => `Open ${name}`,
  askAboutSelection: "Ask about selection",
  apply: "Apply",
  discard: "Discard",
  undo: "Undo",
  retry: "Retry",
  appliedToPage: "Applied to the page",
  discarded: "Discarded",
  undone: "Undone",
  stopped: "Stopped",
  didNotRespond: (model) => `${model} did not respond`,
  wordsMeta: (after, before) => `${after} words, was ${before}`,
  addsColumn: (column) => `Adds ${column} column`,
  updated: (label) => `${label} updated`,
  contextLabel: "Context",
  conversationLabel: "Conversation",
  readingPage: "Reading the page",
  answerReady: "Answer ready",
  answerReadyChange: (label) =>
    `Answer ready with a proposed change to ${label}`,
  appliedStatus: (label) => `Applied. ${label} updated. Undo is available.`,
  undoneStatus: (label) => `Undone. ${label} restored.`,
  discardedStatus: (label) => `Discarded the proposed change to ${label}.`,
  stoppedStatus: "Stopped",
  errorStatus: (model, detail) =>
    `${model} did not respond. ${detail}. Retry is available.`,
  selectionAdded: (label) => `Added selection from ${label} as context`,
  messageAssistant: "Message assistant",
};
