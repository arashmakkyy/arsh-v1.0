export type Team = "Engineering" | "Design" | "Go-to-market" | "Operations";
export type DirectoryPage = "people" | "org" | "timeoff";
export type DirectoryView = "grid" | "list";
export type StatusKind = "available" | "meeting" | "out" | "starting" | "offline";

export interface DirectoryPerson {
  id: string;
  name: string;
  role: string;
  pronouns?: string;
  team: Team;
  /** Office label shown on cards, e.g. "Zürich" or "Lisbon". */
  office: string;
  /** Office group used by the sidebar clocks: Zürich, London, New York, Remote. */
  officeGroup: string;
  /** Profile office line, e.g. "Lisbon, remote". Defaults to office. */
  officeDetail?: string;
  /** Hours offset from the viewer office (Zürich). */
  utcOffset: number;
  /** Local working hours [start, end] in 24h. */
  hours: [number, number];
  managerId: string | null;
  email: string;
  phone?: string;
  started: string;
  tenure: string;
  bio: string;
  skills: string[];
  github?: string;
  linkedin?: string;
  avatar?: string;
  /** Status override: out, in a meeting, or joining soon. */
  statusOverride?: { kind: StatusKind; card: string; profile: string };
}

export interface TimeOffRequest {
  id: string;
  personId: string;
  kind: string;
  range: string;
  days: string;
  note?: string;
  status: "pending" | "approved";
  outNow?: boolean;
  /** Calendar bar placement in the four-week strip, in days from Nov 9. */
  bar?: { start: number; length: number; tone: "sky" | "orchid" | "pending"; label: string };
}

export interface OfficeClock {
  name: string;
  time: string;
  working: number;
  total: number;
  sun: "day" | "horizon";
}
