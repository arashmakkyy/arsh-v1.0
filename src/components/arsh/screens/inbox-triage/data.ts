import type { TriageAgent, TriageCustomer, TriageTag } from "./types";

export const AGENTS: TriageAgent[] = [
  { id: "hannah", name: "Hannah Walsh", role: "Support lead", capacity: 6 },
  { id: "jordan", name: "Jordan Reyes", role: "Support specialist", capacity: 5 },
  { id: "mateo", name: "Mateo Alvarez", role: "Support engineer", capacity: 5 },
  { id: "sofia", name: "Sofia Ramirez", role: "Billing operations", capacity: 4, away: "Back at 2 PM" },
];

export const TAGS: TriageTag[] = [
  { id: "bug", label: "Bug", tone: "rose", icon: "bug" },
  { id: "billing", label: "Billing", tone: "amber", icon: "billing" },
  { id: "feature", label: "Feature request", tone: "violet", icon: "feature" },
  { id: "onboarding", label: "Onboarding", tone: "sky", icon: "onboarding" },
  { id: "account", label: "Account", tone: "teal", icon: "account" },
];

export const SAVED_REPLIES: Array<{ title: string; body: string }> = [
  { title: "Looking into it", body: "Thanks for flagging this. I'm looking into it now and will update you here shortly." },
  { title: "Escalated to engineering", body: "I've escalated this to our engineering team and linked the issue so you can follow along." },
  { title: "Refund issued", body: "I've issued the refund. It should land back on your card within 5 to 10 business days." },
  { title: "Seats updated", body: "Your seats are updated. The prorated amount will appear on your next invoice." },
];

export const CUSTOMERS: TriageCustomer[] = [
  { id: "emma", name: "Emma Collins", email: "emma@brightwave.studio", company: "Brightwave Studio", plan: "Team, annual, 34 seats", localTime: "4:42 PM in Lisbon", since: "Mar 2024", mrr: "$1,240", lastInvoice: "$14,880.00 paid Mar 1", nextInvoice: "Mar 1, 2027", history: [{ subject: "Bulk move notes between projects", meta: "Resolved, Sep 18" }, { subject: "Invoice with VAT number", meta: "Resolved, Mar 4" }] },
  { id: "marcus", name: "Marcus Johnson", email: "marcus.j@kestrelhealth.com", company: "Kestrel Health", plan: "Business, monthly, 40 seats", localTime: "10:42 AM in Chicago", since: "Jan 2025", mrr: "$480", lastInvoice: "$480.00 paid Nov 1 (twice)", nextInvoice: "Dec 1", duplicateCharge: "$480.00 on Nov 1", history: [{ subject: "HIPAA agreement for the Business plan", meta: "Resolved, Jan 9" }] },
  { id: "olivia", name: "Olivia Bennett", email: "olivia@arclight.io", company: "Arclight", plan: "Enterprise, 220 seats", localTime: "11:42 AM in Toronto", since: "Jun 2023", mrr: "$6,600", lastInvoice: "$19,800.00 paid Oct 1", nextInvoice: "Jan 1, 2027", history: [{ subject: "SCIM provisioning beta", meta: "Snoozed, Nov 9" }, { subject: "Okta app catalog listing", meta: "Resolved, Aug 2" }, { subject: "Audit log export to S3", meta: "Resolved, May 27" }] },
  { id: "ryan", name: "Ryan Sullivan", email: "ryan@northpeak.co", company: "Northpeak", plan: "Team, monthly, 18 seats", localTime: "9:42 AM in Denver", since: "Aug 2025", mrr: "$270", lastInvoice: "$270.00 paid Nov 3", nextInvoice: "Dec 3", history: [{ subject: "Quote for the annual plan", meta: "Snoozed, Nov 10" }] },
  { id: "chloe", name: "Chloe Nguyen", email: "chloe@tessellate.design", company: "Tessellate", plan: "Solo, annual, 1 seat", localTime: "3:42 AM in Melbourne", since: "Feb 2026", mrr: "$12", lastInvoice: "$144.00 paid Feb 14", nextInvoice: "Feb 14, 2027", history: [] },
  { id: "ava", name: "Ava Mitchell", email: "ava@marlowco.com", company: "Marlow & Co", plan: "Team, annual, 26 seats", localTime: "4:42 PM in London", since: "Nov 2024", mrr: "$390", lastInvoice: "$4,680.00 paid Nov 2", nextInvoice: "Nov 2, 2027", history: [{ subject: "Reset two-factor for a teammate", meta: "Resolved, Yesterday" }] },
  { id: "daniel", name: "Daniel Kim", email: "daniel@quantalabs.dev", company: "Quanta Labs", plan: "Business, annual, 64 seats", localTime: "1:42 AM in Seoul", since: "Apr 2024", mrr: "$1,520", lastInvoice: "$18,240.00 paid Apr 1", nextInvoice: "Apr 1, 2027", history: [{ subject: "API rate limits for bulk import", meta: "Resolved, Nov 10" }] },
  { id: "tyler", name: "Tyler Hayes", email: "tyler@halcyon.org", company: "Halcyon Research", plan: "Business trial, 12 seats", localTime: "11:42 AM in Boston", since: "Nov 2026", mrr: "Trial", lastInvoice: "Trial ends Nov 26", nextInvoice: "Nov 26", history: [] },
  { id: "andre", name: "Andre Williams", email: "andre.w@ledgerline.com", company: "Ledgerline", plan: "Team, monthly, 22 seats", localTime: "11:42 AM in Atlanta", since: "Jul 2025", mrr: "$330", lastInvoice: "$330.00 paid Nov 7", nextInvoice: "Dec 7", history: [] },
  { id: "nathan", name: "Nathan Cole", email: "nathan@brightpath.edu", company: "Brightpath University", plan: "Education, 140 seats", localTime: "4:42 PM in Edinburgh", since: "Sep 2025", mrr: "$700", lastInvoice: "$8,400.00 paid Sep 1", nextInvoice: "Sep 1, 2027", history: [] },
  { id: "diane", name: "Diane Foster", email: "diane@orbitalfreight.com", company: "Orbital Freight", plan: "Business, annual, 40 seats", localTime: "5:42 PM in Rotterdam", since: "Oct 2026", mrr: "$950", lastInvoice: "$11,400.00 paid Oct 28", nextInvoice: "Oct 28, 2027", history: [] },
  { id: "jasmine", name: "Jasmine Brooks", email: "jasmine@pinecrest.fm", company: "Pinecrest Audio", plan: "Team, monthly, 8 seats", localTime: "10:42 AM in Austin", since: "May 2025", mrr: "$120", lastInvoice: "$120.00 paid Nov 5", nextInvoice: "Dec 5", history: [] },
];
