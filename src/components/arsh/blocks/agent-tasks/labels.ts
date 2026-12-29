import type { AgentTasksLabels } from "./types";

export const DEFAULT_LABELS: AgentTasksLabels = {
  placeholder: "Describe a task",
  repository: "Repository",
  branch: "Branch",
  model: "Model",
  start: "Start",
  filters: { all: "All", running: "Running", review: "Review", merged: "Merged" },
  queued: "Queued",
  waitingForRunner: "Waiting for a runner",
  settingUp: "Setting up environment",
  running: "Running",
  ready: "Ready",
  failed: "Failed",
  cancelled: "Cancelled",
  merged: "Merged",
  checksPassed: "Checks passed",
  checksFailed: "Checks failed",
  checksPending: "Checks pending",
  files: count => `${count} ${count === 1 ? "file" : "files"}`,
  linesAdded: count => `${count} lines added`,
  linesRemoved: count => `${count} removed`,
  filesChanged: count => `${count} files changed`,
  createPullRequest: "Create pull request",
  creatingPullRequest: "Creating pull request",
  pullRequestOpen: number => `PR #${number} open`,
  pullRequestMerged: number => `PR #${number}`,
  tryAgain: "Try again",
  cancel: "Cancel",
  retry: "Retry",
  archive: "Archive task",
  archived: title => `Archived “${title}”`,
  undo: "Undo",
  steps: "Steps",
  changedFiles: "Changed files",
  stepDone: "Done",
  stepActive: "In progress",
  stepFailed: "Failed",
  stepPending: "Pending",
  fileAdded: "Added",
  fileModified: "Modified",
  fileDeleted: "Deleted",
  empty: "No tasks here yet.",
  startError: "The task could not be started. Nothing ran.",
  simulatedNote: "Simulated preview, nothing runs for real.",
  startedAnnouncement: title => `Started “${title}”.`,
  finishedAnnouncement: title => `“${title}” is ready for review.`,
  cancelledAnnouncement: title => `Cancelled “${title}”.`,
  retriedAnnouncement: title => `Retrying “${title}”.`,
  archivedAnnouncement: title => `Archived “${title}”.`,
  pullRequestAnnouncement: number => `Pull request #${number} is open.`,
};

/** Compact duration: 3s, 1m 57s, 9m. */
export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (minutes === 0) return `${rest}s`;
  return rest === 0 ? `${minutes}m` : `${minutes}m ${rest}s`;
}

/** Spoken duration: "1 minute 57 seconds". */
export function spokenDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  const parts: string[] = [];
  if (minutes > 0) parts.push(`${minutes} ${minutes === 1 ? "minute" : "minutes"}`);
  if (rest > 0 || minutes === 0) {
    parts.push(`${rest} ${rest === 1 ? "second" : "seconds"}`);
  }
  return parts.join(" ");
}
