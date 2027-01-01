export interface TeamDirectoryLabels {
  people: string; orgChart: string; timeOff: string; pinned: string; departments: string;
  offices: string; allMembers: string; workingNow: (working: number, total: number) => string;
  teamDirectory: string; grid: string; list: string; showProfile: string; hideProfile: string;
  findTeammate: string; searchPeople: string; allTeams: string; allStatuses: string; clear: string;
  invite: string; previousPeople: string; nextPeople: string; of: (a: string, b: number) => string;
  name: string; team: string; office: string; status: string; reportsTo: string; started: string;
  teamsPeople: (teams: number, people: number) => string; orgHint: string;
  waitingForYou: string; waitingCount: (n: number) => string; decline: string; approve: string;
  nextFourWeeks: string; approved: string; outNow: string;
  message: string; copyEmail: string; copied: string; failed: string;
  workingHours: string; overlap: (h: number) => string; yourDay: string; now: string; you: string;
  timesShown: (office: string) => string; email: string; phone: string; notAdded: string;
  directReports: string; askAbout: string; profiles: string; noOneTop: string;
  collapseSidebar: string; expandSidebar: string; openNavigation: string; closeNavigation: string;
  closeProfile: string; findPerson: string; yourProfile: string; appearAway: string;
  inviteTitle: (workspace: string) => string; workEmail: string; sendInvite: string; cancel: string;
  pendingInvites: string; favorite: string; addFavorite: (name: string) => string;
  removeFavorite: (name: string) => string; close: string; undo: string;
  statusOptions: Record<string, string>;
}

export const DEFAULT_LABELS: TeamDirectoryLabels = {
  people: "People", orgChart: "Org chart", timeOff: "Time off", pinned: "Pinned",
  departments: "Departments", offices: "Offices", allMembers: "All members",
  workingNow: (w, t) => `${w} of ${t} working now`,
  teamDirectory: "Team directory", grid: "Grid", list: "List",
  showProfile: "Show profile", hideProfile: "Hide profile",
  findTeammate: "Find a teammate", searchPeople: "Search people",
  allTeams: "All teams", allStatuses: "All statuses", clear: "Clear",
  invite: "Invite", previousPeople: "Previous people", nextPeople: "Next people",
  of: (a, b) => `${a} of ${b}`,
  name: "Name", team: "Team", office: "Office", status: "Status", reportsTo: "Reports to", started: "Started",
  teamsPeople: (t, p) => `${t} teams, ${p} people`,
  orgHint: "Drag someone onto a new manager to change who they report to. On the keyboard, use Reports to in their profile.",
  waitingForYou: "Waiting for you", waitingCount: (n) => `${n} waiting for you`,
  decline: "Decline", approve: "Approve", nextFourWeeks: "Next four weeks", approved: "Approved", outNow: "Out now",
  message: "Message", copyEmail: "Copy email", copied: "Copied", failed: "Failed",
  workingHours: "Working hours", overlap: (h) => `${h}h overlap with you`, yourDay: "Your day",
  now: "now", you: "You", timesShown: (o) => `Times shown in ${o} time.`,
  email: "Email", phone: "Phone", notAdded: "Not added", directReports: "Direct reports",
  askAbout: "Ask about", profiles: "Profiles", noOneTop: "No one, top of the chart",
  collapseSidebar: "Collapse sidebar", expandSidebar: "Expand sidebar",
  openNavigation: "Open navigation", closeNavigation: "Close navigation", closeProfile: "Close profile",
  findPerson: "Find a person", yourProfile: "Your profile", appearAway: "Appear away",
  inviteTitle: (w) => `Invite someone to ${w}`, workEmail: "Work email", sendInvite: "Send invite",
  cancel: "Cancel", pendingInvites: "Pending invites", favorite: "Favorite",
  addFavorite: (n) => `Add ${n.split(" ")[0]} to favorites`,
  removeFavorite: (n) => `Remove ${n.split(" ")[0]} from favorites`,
  close: "Close", undo: "Undo",
  statusOptions: { available: "Available", meeting: "In a meeting", offline: "Offline", out: "Out of office", starting: "Starting soon" },
};
