import type { AgentRunLabels } from "./types";

export const DEFAULT_LABELS: AgentRunLabels = {
  working: "Working",
  waiting: "Waiting for you",
  done: "Done",
  stopped: "Stopped",
  restart: "Restart run",
  start: "Start run",
  steps: "Steps",
  earlierSteps: (count) => (count === 1 ? "1 earlier step" : `${count} earlier steps`),
  stepsSummary: (count, seconds) => `${count} steps · ${seconds}s`,
  review: "Review",
  approved: "Approved",
  approvedByYou: "Approved by you",
  sentBack: "Sent back",
  approve: "Approve",
  reject: "Reject",
  cancel: "Cancel",
  sendBack: "Send back",
  whatShouldChange: "What should change?",
  notePlaceholder: "For example, make the limit configurable",
  nothingWritten: "Nothing is written until you approve.",
  added: "Added",
  removed: "Removed",
  filesChanged: (count) => (count === 1 ? "1 file changed" : `${count} files changed`),
  testsPassed: (passed, total) => `${passed} of ${total} tests passed`,
  openPullRequest: "Open pull request",
  opening: "Opening",
  pullRequestOpened: (number) => `PR #${number} opened`,
  pullRequestFailed: "Could not open the pull request. Try again.",
  simulatedPullRequest: (number) =>
    `Simulated: pull request #${number} opened. Nothing was sent to GitHub.`,
  waitingAnnouncement: (files) =>
    `Waiting for you. Review the changes to ${files} files, then approve or reject.`,
  doneAnnouncement: (seconds, passed, total) =>
    `Done in ${seconds}s. ${passed} of ${total} tests passed.`,
  stoppedAnnouncement: "The run stopped without writing the change.",
};
