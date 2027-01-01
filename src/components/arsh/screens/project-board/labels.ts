export interface ProjectBoardLabels {
  workspace: string; myTasks: string; inbox: string; projects: string;
  newProject: string; collapseSidebar: string; openNavigation: string;
  overview: string; tasks: string; activity: string; share: string;
  copied: string; failed: string; showDetails: string; hideDetails: string;
  progress: string; openTasks: string; launch: string; allTasks: string;
  newTask: string; ofDone: string; all: string; mine: string; thisWeek: string;
  allMilestones: string; milestone: string; open: string; events: string;
  event: string; comments: string; updates: string; codeAndDesign: string;
  team: string; links: string; lead: string; status: string; assignee: string;
  priority: string; due: string; subtasks: string; addSubtask: string;
  leaveComment: string; toSend: string; comment: string; untitledTask: string;
  markAllRead: string; unread: string; home: string; keyboardShortcuts: string;
  signOut: string; complete: string; reopen: string; overdue: string;
  dragHint: string; copyLink: string; back: string; clear: string;
  shortcutsTitle: string; close: string;
}

export const DEFAULT_LABELS: ProjectBoardLabels = {
  workspace: "Tidewater", myTasks: "My tasks", inbox: "Inbox", projects: "Projects",
  newProject: "New project", collapseSidebar: "Collapse sidebar",
  openNavigation: "Open navigation", overview: "Overview", tasks: "Tasks",
  activity: "Activity", share: "Share", copied: "Copied", failed: "Failed",
  showDetails: "Show project details", hideDetails: "Hide project details",
  progress: "Progress", openTasks: "Open tasks", launch: "Launch",
  allTasks: "All tasks", newTask: "New task", ofDone: "of", all: "All",
  mine: "Mine", thisWeek: "This week", allMilestones: "All milestones",
  milestone: "Milestone", open: "open", events: "events", event: "event",
  comments: "Comments", updates: "Updates", codeAndDesign: "Code and design",
  team: "Team", links: "Links", lead: "lead", status: "Status",
  assignee: "Assignee", priority: "Priority", due: "Due", subtasks: "Subtasks",
  addSubtask: "Add a subtask", leaveComment: "Leave a comment",
  toSend: "to send", comment: "Comment", untitledTask: "Untitled task",
  markAllRead: "Mark all read", unread: "unread", home: "Home",
  keyboardShortcuts: "Keyboard shortcuts", signOut: "Sign out",
  complete: "Complete", reopen: "Reopen", overdue: "Overdue",
  dragHint: "Drag the handle or press Alt and an arrow key to reorder. Press X to complete the focused task.",
  copyLink: "Copy link", back: "Back", clear: "Clear",
  shortcutsTitle: "Keyboard shortcuts", close: "Close",
};
