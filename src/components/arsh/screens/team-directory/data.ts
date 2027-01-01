import type { DirectoryPerson, OfficeClock, TimeOffRequest } from "./types";

/** Fixed sample clock: Thursday 12 November 2026, 14:32 in Zürich. */
export const DIRECTORY_NOW = "14:32";
export const TEAMS = ["Engineering", "Design", "Go-to-market", "Operations"] as const;

export const OFFICES: OfficeClock[] = [
  { name: "Zürich", time: "14:32", working: 6, total: 6, sun: "day" },
  { name: "London", time: "13:32", working: 3, total: 4, sun: "day" },
  { name: "New York", time: "08:32", working: 1, total: 3, sun: "horizon" },
  { name: "Remote", time: "13:32", working: 2, total: 3, sun: "day" },
];

type P = DirectoryPerson;
const person = (p: P): P => p;

export const DIRECTORY_PEOPLE: DirectoryPerson[] = [
  person({ id: "nathan-cole", name: "Nathan Cole", role: "Engineering manager", pronouns: "he/him", team: "Engineering",
    office: "Zürich", officeGroup: "Zürich", utcOffset: 0, hours: [9, 18], managerId: "diane-foster",
    email: "nathan@saltmarsh.co", phone: "+41 44 508 21 14", started: "Jun 14, 2021", tenure: "5 years, 4 months",
    bio: "Leads the engineering team and owns the delivery plan. Talk to Nathan about scope, release dates and who can pick up new work.",
    skills: ["Planning", "Go", "Postgres", "Hiring"], github: "github.com/ncole", linkedin: "linkedin.com/in/nathancole",
    statusOverride: { kind: "meeting", card: "Busy until 15:00", profile: "In a meeting until 15:00" } }),
  person({ id: "daniel-kim", name: "Daniel Kim", role: "Backend engineer", pronouns: "he/him", team: "Engineering",
    office: "Zürich", officeGroup: "Zürich", utcOffset: 0, hours: [9, 18], managerId: "nathan-cole",
    email: "daniel@saltmarsh.co", phone: "+41 44 508 21 37", started: "Sep 19, 2022", tenure: "4 years, 1 month",
    bio: "Builds the APIs and data models behind the product. Reach out to Daniel for integrations, billing logic and performance work.",
    skills: ["Go", "Postgres", "Stripe API"], github: "github.com/dkim", linkedin: "linkedin.com/in/danielkim" }),
  person({ id: "marcus-johnson", name: "Marcus Johnson", role: "Frontend engineer", pronouns: "he/him", team: "Engineering",
    office: "London", officeGroup: "London", utcOffset: -1, hours: [9, 18], managerId: "nathan-cole",
    email: "marcus@saltmarsh.co", phone: "+44 20 3808 4402", started: "Jan 9, 2023", tenure: "3 years, 10 months",
    bio: "Turns designs into components that feel as good in code as they do on screen. Marcus maintains the design system package.",
    skills: ["React", "TypeScript", "Accessibility"], github: "github.com/mjohnson", linkedin: "linkedin.com/in/marcusjohnson" }),
  person({ id: "mateo-alvarez", name: "Mateo Alvarez", role: "Mobile engineer", pronouns: "he/him", team: "Engineering",
    office: "Lisbon", officeGroup: "Remote", officeDetail: "Lisbon, remote", utcOffset: -1, hours: [10, 19], managerId: "nathan-cole",
    email: "mateo@saltmarsh.co", phone: "+351 21 340 5512", started: "Apr 2, 2024", tenure: "2 years, 7 months",
    bio: "Ships the iOS and Android apps. Mateo works late mornings to evenings, so London and Zürich overlap is best after lunch.",
    skills: ["Swift", "Kotlin", "React Native"], github: "github.com/malvarez" }),
  person({ id: "olivia-bennett", name: "Olivia Bennett", role: "Platform engineer", pronouns: "she/her", team: "Engineering",
    office: "London", officeGroup: "London", utcOffset: -1, hours: [9, 18], managerId: "nathan-cole",
    email: "olivia@saltmarsh.co", phone: "+44 20 3808 4471", started: "Mar 7, 2022", tenure: "4 years, 8 months",
    bio: "Keeps the platform fast and dependable: infrastructure, deploys and on call. Olivia is the person to ask about Kubernetes and the build pipeline.",
    skills: ["Kubernetes", "Terraform", "Observability"], github: "github.com/obennett",
    statusOverride: { kind: "out", card: "Out until Nov 16", profile: "Out until Nov 16" } }),
  person({ id: "jasmine-brooks", name: "Jasmine Brooks", role: "Design lead", pronouns: "she/her", team: "Design",
    office: "London", officeGroup: "London", utcOffset: -1, hours: [9, 17], managerId: "diane-foster",
    email: "jasmine@saltmarsh.co", phone: "+44 20 3808 4419", started: "Sep 6, 2021", tenure: "5 years, 2 months",
    bio: "Sets the direction for product and brand design. Jasmine runs the Tuesday critique and reviews every flow before it ships.",
    skills: ["Product design", "Research", "Critique"], linkedin: "linkedin.com/in/jasminebrooks" }),
  person({ id: "emma-collins", name: "Emma Collins", role: "Product designer", pronouns: "she/her", team: "Design",
    office: "Zürich", officeGroup: "Zürich", utcOffset: 0, hours: [9, 18], managerId: "jasmine-brooks",
    email: "emma@saltmarsh.co", phone: "+41 44 508 21 52", started: "May 15, 2023", tenure: "3 years, 5 months",
    bio: "Designs onboarding and the editor. Ask Emma about prototypes, interaction details or a second pair of eyes on a flow.",
    skills: ["Figma", "Prototyping", "Motion"], linkedin: "linkedin.com/in/emmacollins" }),
  person({ id: "tyler-hayes", name: "Tyler Hayes", role: "Head of sales", pronouns: "he/him", team: "Go-to-market",
    office: "New York", officeGroup: "New York", utcOffset: -6, hours: [8, 17], managerId: "diane-foster",
    email: "tyler@saltmarsh.co", phone: "+1 212 555 0147", started: "Jan 10, 2022", tenure: "4 years, 10 months",
    bio: "Leads sales, marketing and customer success. Tyler owns the revenue plan and the enterprise pipeline.",
    skills: ["Enterprise sales", "Forecasting"], linkedin: "linkedin.com/in/tylerhayes" }),
  person({ id: "ava-mitchell", name: "Ava Mitchell", role: "Marketing manager", pronouns: "she/her", team: "Go-to-market",
    office: "London", officeGroup: "London", utcOffset: -1, hours: [9, 18], managerId: "tyler-hayes",
    email: "ava@saltmarsh.co", phone: "+44 20 3808 4436", started: "Mar 13, 2023", tenure: "3 years, 7 months",
    bio: "Runs launches, the newsletter and the website. Send Ava anything that needs to go out to customers.",
    skills: ["Launches", "Content", "Webflow"], linkedin: "linkedin.com/in/avamitchell",
    statusOverride: { kind: "meeting", card: "Busy until 14:00", profile: "In a meeting until 14:00" } }),
  person({ id: "hannah-walsh", name: "Hannah Walsh", role: "Customer success", pronouns: "she/her", team: "Go-to-market",
    office: "Dublin", officeGroup: "Remote", officeDetail: "Dublin, remote", utcOffset: -1, hours: [8, 17], managerId: "tyler-hayes",
    email: "hannah@saltmarsh.co", started: "Feb 5, 2024", tenure: "2 years, 9 months",
    bio: "Onboards new enterprise accounts and knows which ones are blocked and why.",
    skills: ["Onboarding", "Zendesk"] }),
  person({ id: "ryan-sullivan", name: "Ryan Sullivan", role: "Account executive", pronouns: "he/him", team: "Go-to-market",
    office: "New York", officeGroup: "New York", utcOffset: -6, hours: [9, 18], managerId: "tyler-hayes",
    email: "ryan@saltmarsh.co", phone: "+1 212 555 0163", started: "Aug 21, 2023", tenure: "3 years, 2 months",
    bio: "Works with mid market teams from first call to signed contract. Loop in Ryan before any pricing conversation.",
    skills: ["Sales", "Negotiation", "HubSpot"], linkedin: "linkedin.com/in/ryansullivan" }),
  person({ id: "diane-foster", name: "Diane Foster", role: "Chief operating officer", pronouns: "she/her", team: "Operations",
    office: "Zürich", officeGroup: "Zürich", utcOffset: 0, hours: [8, 17], managerId: null,
    email: "diane@saltmarsh.co", phone: "+41 44 508 21 90", started: "Feb 1, 2021", tenure: "5 years, 9 months",
    bio: "Runs the studio day to day: hiring, finance and how the teams work together. Book time with Diane for budget questions or anything that crosses teams.",
    skills: ["Operations", "Hiring", "Finance"], linkedin: "linkedin.com/in/dianefoster" }),
  person({ id: "sofia-ramirez", name: "Sofia Ramirez", role: "Operations lead", pronouns: "she/her", team: "Operations",
    office: "New York", officeGroup: "New York", utcOffset: -6, hours: [9, 18], managerId: "diane-foster",
    email: "sofia@saltmarsh.co", phone: "+1 212 555 0118", started: "May 2, 2022", tenure: "4 years, 6 months",
    bio: "Keeps the business running across offices: vendors, payroll, travel and the tools everyone uses.",
    skills: ["People ops", "Payroll", "Vendors"], linkedin: "linkedin.com/in/sofiaramirez" }),
  person({ id: "andre-williams", name: "Andre Williams", role: "Finance partner", pronouns: "he/him", team: "Operations",
    office: "Zürich", officeGroup: "Zürich", utcOffset: 0, hours: [8, 17], managerId: "sofia-ramirez",
    email: "andre@saltmarsh.co", phone: "+41 44 508 21 71", started: "Oct 2, 2023", tenure: "3 years, 1 month",
    bio: "Owns budgets, forecasts and the monthly close. Andre approves purchases over CHF 2,000.",
    skills: ["FP&A", "Budgeting"] }),
  person({ id: "chloe-nguyen", name: "Chloe Nguyen", role: "Data analyst", pronouns: "she/her", team: "Operations",
    office: "Zürich", officeGroup: "Zürich", utcOffset: 0, hours: [9, 18], managerId: "sofia-ramirez",
    email: "chloe@saltmarsh.co", phone: "+41 44 508 21 88", started: "Jun 17, 2024", tenure: "2 years, 4 months",
    bio: "Builds the dashboards the studio runs on. Ask Chloe for numbers before you ask anyone else.",
    skills: ["SQL", "dbt", "Metabase"], github: "github.com/cnguyen" }),
  person({ id: "jordan-reyes", name: "Jordan Reyes", role: "Support specialist", pronouns: "they/them", team: "Operations",
    office: "Lisbon", officeGroup: "Remote", officeDetail: "Lisbon, remote", utcOffset: -1, hours: [9, 18], managerId: "sofia-ramirez",
    email: "jordan@saltmarsh.co", started: "Nov 17, 2026", tenure: "Not started yet",
    bio: "Jordan has not written a bio yet.", skills: [],
    statusOverride: { kind: "starting", card: "Starts Nov 17", profile: "Starts Nov 17" } }),
];

export const DIRECTORY_TIME_OFF: TimeOffRequest[] = [
  { id: "to-daniel", personId: "daniel-kim", kind: "Vacation", range: "Nov 30 to Dec 4", days: "5 days",
    note: "Skiing in Laax. The billing migration ships the week before.", status: "pending",
    bar: { start: 21, length: 5, tone: "pending", label: "Vacation, pending" } },
  { id: "to-ryan", personId: "ryan-sullivan", kind: "Personal day", range: "Nov 13", days: "1 day", status: "pending",
    bar: { start: 4, length: 1, tone: "pending", label: "Personal day, pending" } },
  { id: "to-olivia", personId: "olivia-bennett", kind: "Vacation", range: "Nov 10 to 16", days: "5 days", status: "approved", outNow: true,
    bar: { start: 1, length: 7, tone: "sky", label: "Vacation" } },
  { id: "to-emma", personId: "emma-collins", kind: "Vacation", range: "Nov 23 to 27", days: "5 days", status: "approved",
    bar: { start: 14, length: 5, tone: "orchid", label: "Vacation" } },
  { id: "to-marcus", personId: "marcus-johnson", kind: "Vacation", range: "Dec 21 to Jan 1", days: "8 days", status: "approved" },
  { id: "to-ava", personId: "ava-mitchell", kind: "Parental leave", range: "Feb 1 to Apr 30", days: "64 days", status: "approved" },
];

/** Local clock for a person at the fixed sample instant (14:32 Zürich). */
export function localTime(p: DirectoryPerson): string {
  const mins = 14 * 60 + 32 + p.utcOffset * 60;
  const h = Math.floor(mins / 60), m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function statusOf(p: DirectoryPerson): { kind: import("./types").StatusKind; card: string; profile: string } {
  if (p.statusOverride) return p.statusOverride;
  const local = 14 + 32 / 60 + p.utcOffset;
  if (local < p.hours[0]) {
    const label = `Online at ${String(p.hours[0]).padStart(2, "0")}:00`;
    return { kind: "starting", card: label, profile: label };
  }
  if (local >= p.hours[1]) return { kind: "offline", card: "Offline", profile: "Offline" };
  return { kind: "available", card: "Available", profile: "Available" };
}

/** Overlap in whole hours between a person and the viewer, in viewer time. */
export function overlapHours(p: DirectoryPerson, viewer: DirectoryPerson): number {
  const start = Math.max(p.hours[0] - p.utcOffset, viewer.hours[0] - viewer.utcOffset);
  const end = Math.min(p.hours[1] - p.utcOffset, viewer.hours[1] - viewer.utcOffset);
  return Math.max(0, end - start);
}

/** Canonical roster order used by departments, org chart and direct reports. */
export const ROSTER_ORDER = [
  "nathan-cole", "olivia-bennett", "daniel-kim", "marcus-johnson", "mateo-alvarez",
  "jasmine-brooks", "emma-collins", "tyler-hayes", "ryan-sullivan", "ava-mitchell",
  "hannah-walsh", "diane-foster", "sofia-ramirez", "andre-williams", "chloe-nguyen", "jordan-reyes",
];
export function byRoster(a: DirectoryPerson, b: DirectoryPerson): number {
  return ROSTER_ORDER.indexOf(a.id) - ROSTER_ORDER.indexOf(b.id);
}
