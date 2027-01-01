export type CrmStatus = "Customer" | "Lead" | "Partner" | "At risk";
export type CrmBrand = "Stripe" | "Spotify" | "GitHub" | "Netflix" | "Coinbase" | "NVIDIA" | "Substack";
export type CrmPage = "people" | "companies" | "deals" | "tasks";
export type CrmView = "all" | "mine" | "starred" | "cold";

export interface CrmDeal {
  id: string;
  name: string;
  amount: number;
  /** Index into `stages`. The last stage counts as won. */
  stage: number;
  closeDate?: string;
}

export interface CrmActivity {
  id: string;
  kind: "meeting" | "email" | "call" | "note" | "deal" | "invoice" | "system";
  title: string;
  body?: string;
  /** Display date, e.g. "Nov 10" or "Today, 10:24". */
  at: string;
  author?: string;
  /** Timeline group label, e.g. "Today", "This week", "November". */
  date?: string;
  /** Source tool mark shown after the author line. */
  via?: "Google Calendar" | "Stripe" | "LinkedIn";
}

export interface CrmContact {
  id: string;
  name: string;
  role: string;
  company: string;
  avatar?: string;
  /** Orb hue used when no portrait URL is supplied. */
  hue?: number;
  email: string;
  phone: string;
  location: string;
  owner: string;
  tag: CrmStatus;
  lastContact: string;
  lastContactAt?: string;
  starred?: boolean;
  brand?: CrmBrand;
  domain?: string;
  source?: string;
  deals: CrmDeal[];
  activity: CrmActivity[];
}

export interface CrmOwner {
  name: string;
  avatar?: string;
  hue?: number;
}

export interface CrmTask {
  id: string;
  title: string;
  contactId: string;
  /** ISO day the task is due. */
  due: string;
  done?: boolean;
}

export interface CrmContactsLabels {
  contacts: string;
  companies: string;
  deals: string;
  tasks: string;
  savedLists: string;
  myContacts: string;
  favorites: string;
  goingCold: string;
  followUps: string;
  people: string;
  copyCsv: string;
  copied: string;
  failed: string;
  newContact: string;
  searchContacts: string;
  status: string;
  owner: string;
  properties: string;
  person: string;
  company: string;
  openPipeline: string;
  lastTouch: string;
  noOpenDeals: string;
  ofPeople: string;
  selected: string;
  favorite: string;
  setStatus: string;
  delete: string;
  clearSelection: string;
  undo: string;
  statusIsAnyOf: string;
  ownerIsAnyOf: string;
  you: string;
  shownInTable: string;
  resetColumns: string;
  copyEmail: string;
  logCall: string;
  logged: string;
  addNote: string;
  email: string;
  phone: string;
  location: string;
  source: string;
  activity: string;
  notes: string;
  won: string;
  moveTo: string;
  closes: string;
  newNote: string;
  saveNote: string;
  toSave: string;
  writeNoteAbout: string;
  compactRows: string;
  openSandbox: string;
  signOut: string;
  name: string;
  fullName: string;
  companyName: string;
  cancel: string;
  createContact: string;
  allContacts: string;
  search: string;
  viewPeople: string;
  openCompanyHint: string;
  wonIn: string;
  of: string;
  addTaskFor: string;
  dueToday: string;
  addTask: string;
  overdue: string;
  today: string;
  tomorrow: string;
  yesterday: string;
  upcoming: string;
  completed: string;
  dueOrOverdue: string;
  open: string;
  at: string;
  notAdded: string;
}

export const DEFAULT_LABELS: CrmContactsLabels = {
  contacts: "Contacts",
  companies: "Companies",
  deals: "Deals",
  tasks: "Tasks",
  savedLists: "Saved lists",
  myContacts: "My contacts",
  favorites: "Favorites",
  goingCold: "Going cold",
  followUps: "Follow ups",
  people: "people",
  copyCsv: "Copy CSV",
  copied: "Copied",
  failed: "Failed",
  newContact: "New contact",
  searchContacts: "Search contacts",
  status: "Status",
  owner: "Owner",
  properties: "Properties",
  person: "Person",
  company: "Company",
  openPipeline: "Open pipeline",
  lastTouch: "Last touch",
  noOpenDeals: "No open deals",
  ofPeople: "of",
  selected: "selected",
  favorite: "Favorite",
  setStatus: "Set status",
  delete: "Delete",
  clearSelection: "Clear selection",
  undo: "Undo",
  statusIsAnyOf: "Status is any of",
  ownerIsAnyOf: "Owner is any of",
  you: "you",
  shownInTable: "Shown in the table",
  resetColumns: "Reset columns",
  copyEmail: "Copy email",
  logCall: "Log call",
  logged: "Logged",
  addNote: "Add note",
  email: "Email",
  phone: "Phone",
  location: "Location",
  source: "Source",
  activity: "Activity",
  notes: "Notes",
  won: "Won",
  moveTo: "Move to",
  closes: "closes",
  newNote: "New note",
  saveNote: "Save note",
  toSave: "to save",
  writeNoteAbout: "Write a note about",
  compactRows: "Compact rows",
  openSandbox: "Open the sandbox",
  signOut: "Sign out",
  name: "Name",
  fullName: "Full name",
  companyName: "Company name",
  cancel: "Cancel",
  createContact: "Create contact",
  allContacts: "All contacts",
  search: "Search",
  viewPeople: "View people",
  openCompanyHint: "Open a company to see its people",
  wonIn: "Won in",
  of: "of",
  addTaskFor: "Add a task for",
  dueToday: "due today",
  addTask: "Add task",
  overdue: "Overdue",
  today: "Today",
  tomorrow: "Tomorrow",
  yesterday: "Yesterday",
  upcoming: "Upcoming",
  completed: "Completed",
  dueOrOverdue: "due or overdue",
  open: "open",
  at: "at",
  notAdded: "Not added",
};
