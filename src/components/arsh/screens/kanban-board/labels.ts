export interface KanbanBoardLabels {
  newIssue: string; myIssues: string; currentCycle: string; allIssues: string;
  pinned: string; boards: string; projects: string; share: string; filter: string;
  priority: string; labels: string; assignee: string; status: string;
  issues: string; points: string; point: string; daysLeft: string; dayOf: string;
  of: string; overLimit: string; newProject: string; collapseSidebar: string;
  openNavigation: string; clearSearch: string; previousColumn: string; nextColumn: string;
  previousIssue: string; nextIssue: string; copyIssueLink: string; closeDetails: string;
  estimate: string; dueDate: string; cycle: string; noDueDate: string; notInCycle: string;
  dueSoon: string; overdue: string; subIssues: string; addSubIssue: string; links: string;
  activity: string; leaveComment: string; comment: string; toSend: string;
  addDescription: string; issueTitle: string; cancel: string; create: string;
  shortcuts: string; linkCopied: string; linkFailed: string; you: string;
  productTeam: string; sideProject: string; members: string;
  priorities: Record<string, string>;
  linkStates: Record<string, string>;
}

export const DEFAULT_LABELS: KanbanBoardLabels = {
  newIssue: "New issue", myIssues: "My issues", currentCycle: "Current cycle", allIssues: "All issues",
  pinned: "Pinned", boards: "Boards", projects: "Projects", share: "Share", filter: "Filter issues",
  priority: "Priority", labels: "Labels", assignee: "Assignee", status: "Status",
  issues: "issues", points: "points", point: "point", daysLeft: "days left", dayOf: "Day {day} of {total}",
  of: "of", overLimit: "Over limit", newProject: "New project", collapseSidebar: "Collapse sidebar",
  openNavigation: "Open navigation", clearSearch: "Clear search",
  previousColumn: "Previous column", nextColumn: "Next column",
  previousIssue: "Previous issue", nextIssue: "Next issue", copyIssueLink: "Copy issue link",
  closeDetails: "Close details", estimate: "Estimate", dueDate: "Due date", cycle: "Cycle",
  noDueDate: "No due date", notInCycle: "Not in a cycle", dueSoon: "due soon", overdue: "overdue",
  subIssues: "Sub-issues", addSubIssue: "Add a sub-issue", links: "Links", activity: "Activity",
  leaveComment: "Leave a comment", comment: "Comment", toSend: "to send",
  addDescription: "Add a description", issueTitle: "Issue title", cancel: "Cancel", create: "Create",
  shortcuts: "Keyboard shortcuts", linkCopied: "Link copied", linkFailed: "Could not copy the link",
  you: "you", productTeam: "Product team", sideProject: "Side project", members: "members",
  priorities: { urgent: "Urgent", high: "High", medium: "Medium", low: "Low", none: "No priority" },
  linkStates: { open: "Open", draft: "Draft", merged: "Merged" },
};
