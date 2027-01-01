import type { CrmContact, CrmOwner, CrmTask } from "./types";

const BASE = Date.UTC(2026, 10, 12);
export const SAMPLE_TODAY = new Date(BASE).toISOString().slice(0, 10);
const day = (offset: number) => new Date(BASE + offset * 86400000).toISOString().slice(0, 10);

export const SAMPLE_OWNERS: CrmOwner[] = [
  { name: "Ryan Sullivan", hue: 262 },
  { name: "Tyler Hayes", hue: 18 },
  { name: "Ava Mitchell", hue: 222 },
];

export const SAMPLE_CONTACTS: CrmContact[] = [
  {
    id: "olivia-bennett", name: "Olivia Bennett", role: "Head of platform", company: "Stripe", hue: 268,
    email: "olivia.bennett@stripe.com", phone: "+1 415 555 0142", location: "San Francisco",
    owner: "Ryan Sullivan", tag: "Customer", lastContact: "Today", lastContactAt: day(0),
    starred: true, brand: "Stripe", domain: "stripe.com", source: "Referral",
    deals: [
      { id: "d-olivia-1", name: "Enterprise renewal", amount: 148000, stage: 2, closeDate: day(22) },
      { id: "d-olivia-2", name: "Analytics add-on", amount: 24500, stage: 1, closeDate: day(36) },
    ],
    activity: [
      { id: "a1", kind: "meeting", title: "Renewal review", body: "Walked through usage and the security questionnaire. Legal wants the DPA back by Friday.", at: "Today, 10:24", author: "Ryan Sullivan", date: "Today", via: "Google Calendar" },
      { id: "a2", kind: "email", title: "Sent the updated order form", body: "Three year term with the analytics add-on priced separately.", at: "Nov 10", author: "Ryan Sullivan", date: "This week" },
      { id: "a3", kind: "invoice", title: "Invoice for October paid", at: "Nov 3", date: "November", via: "Stripe" },
      { id: "a4", kind: "note", title: "Prefers async updates", body: "Keep threads short. Loop in Daniel for anything touching SSO.", at: "Oct 21", author: "Ryan Sullivan", date: "October" },
      { id: "a5", kind: "deal", title: "Analytics add-on moved to Proposal", at: "Oct 14", date: "October" },
    ],
  },
  {
    id: "marcus-johnson", name: "Marcus Johnson", role: "VP engineering", company: "Lumen Health", hue: 150,
    email: "marcus@lumenhealth.com", phone: "+1 646 555 0187", location: "New York",
    owner: "Tyler Hayes", tag: "Lead", lastContact: "Yesterday", lastContactAt: day(-1),
    domain: "lumenhealth.com", source: "LinkedIn",
    deals: [{ id: "d-marcus-1", name: "Pilot for 40 seats", amount: 36000, stage: 0, closeDate: day(64) }],
    activity: [
      { id: "a1", kind: "call", title: "Discovery call", body: "Evaluating three vendors. Decision in Q1, budget already approved.", at: "Yesterday, 16:05", author: "Tyler Hayes", date: "This week" },
      { id: "a2", kind: "system", title: "Intro from Hannah Walsh", at: "Nov 6", author: "Hannah Walsh", date: "This week" },
      { id: "a3", kind: "system", title: "Connected after the HLTH panel", at: "Oct 30", author: "Tyler Hayes", date: "October", via: "LinkedIn" },
    ],
  },
  {
    id: "emma-collins", name: "Emma Collins", role: "Design director", company: "Netflix", hue: 232,
    email: "emma.collins@netflix.com", phone: "+1 310 555 0175", location: "Los Angeles",
    owner: "Ryan Sullivan", tag: "Lead", lastContact: "Yesterday", lastContactAt: day(-1),
    starred: true, brand: "Netflix", domain: "netflix.com", source: "LinkedIn",
    deals: [{ id: "d-emma-1", name: "Design org pilot", amount: 88000, stage: 1, closeDate: day(57) }],
    activity: [
      { id: "a1", kind: "email", title: "Pilot scope and pricing", body: "Sent the 60 seat pilot proposal with a February start.", at: "Yesterday, 11:40", author: "Ryan Sullivan", date: "This week" },
      { id: "a2", kind: "meeting", title: "Design systems walkthrough", at: "Nov 4", author: "Ryan Sullivan", date: "November", via: "Google Calendar" },
      { id: "a3", kind: "note", title: "Cares about token parity", body: "Wants the dark mode audit before legal review.", at: "Oct 27", author: "Ryan Sullivan", date: "October" },
    ],
  },
  {
    id: "nathan-cole", name: "Nathan Cole", role: "Engineering manager", company: "GitHub", hue: 300,
    email: "nathan.cole@github.com", phone: "+1 303 555 0108", location: "Denver",
    owner: "Tyler Hayes", tag: "Customer", lastContact: "Nov 10", lastContactAt: day(-2),
    brand: "GitHub", domain: "github.com", source: "Event",
    deals: [
      { id: "d-nathan-1", name: "Second team rollout", amount: 72000, stage: 1, closeDate: day(92) },
      { id: "d-nathan-2", name: "Support upgrade", amount: 9600, stage: 3, closeDate: day(-15) },
    ],
    activity: [
      { id: "a1", kind: "meeting", title: "Rollout planning", body: "Platform team wants SAML first. Shared the migration guide.", at: "Nov 10", author: "Tyler Hayes", date: "This week", via: "Google Calendar" },
      { id: "a2", kind: "deal", title: "Support upgrade won", at: "Oct 28", date: "October", via: "Stripe" },
    ],
  },
  {
    id: "sofia-ramirez", name: "Sofia Ramirez", role: "Partnerships lead", company: "Spotify", hue: 228,
    email: "sofia.ramirez@spotify.com", phone: "+34 91 555 0110", location: "Madrid",
    owner: "Ryan Sullivan", tag: "Partner", lastContact: "Nov 9", lastContactAt: day(-3),
    starred: true, brand: "Spotify", domain: "spotify.com", source: "Event",
    deals: [{ id: "d-sofia-1", name: "Reseller agreement", amount: 60000, stage: 3, closeDate: day(-3) }],
    activity: [
      { id: "a1", kind: "deal", title: "Reseller agreement won", at: "Nov 9", date: "This week", via: "Stripe" },
      { id: "a2", kind: "meeting", title: "Joint roadmap session", body: "Two co-marketing launches planned for January.", at: "Nov 2", author: "Ryan Sullivan", date: "November", via: "Google Calendar" },
      { id: "a3", kind: "email", title: "Shared the partner deck", at: "Oct 18", author: "Ryan Sullivan", date: "October" },
    ],
  },
  {
    id: "mateo-alvarez", name: "Mateo Alvarez", role: "Developer relations", company: "NVIDIA", hue: 205,
    email: "malvarez@nvidia.com", phone: "+1 408 555 0126", location: "Santa Clara",
    owner: "Ava Mitchell", tag: "Lead", lastContact: "Nov 8", lastContactAt: day(-4),
    brand: "NVIDIA", domain: "nvidia.com", source: "Event",
    deals: [{ id: "d-mateo-1", name: "Developer portal", amount: 46000, stage: 0, closeDate: day(106) }],
    activity: [
      { id: "a1", kind: "system", title: "Met at the GTC booth", body: "Wants a portal for their SDK docs. Follow up after their freeze.", at: "Nov 8", author: "Ava Mitchell", date: "This week" },
    ],
  },
  {
    id: "hannah-walsh", name: "Hannah Walsh", role: "Head of creator success", company: "Substack", hue: 168,
    email: "hannah@substack.com", phone: "+1 512 555 0121", location: "Austin",
    owner: "Ava Mitchell", tag: "Partner", lastContact: "Nov 6", lastContactAt: day(-6),
    brand: "Substack", domain: "substack.com", source: "Referral",
    deals: [],
    activity: [
      { id: "a1", kind: "system", title: "Referred Lumen Health", at: "Nov 6", author: "Hannah Walsh", date: "This week" },
      { id: "a2", kind: "meeting", title: "Quarterly partner sync", at: "Oct 15", author: "Ava Mitchell", date: "October", via: "Google Calendar" },
    ],
  },
  {
    id: "chloe-nguyen", name: "Chloe Nguyen", role: "Data platform lead", company: "Coinbase", hue: 32,
    email: "chloe.nguyen@coinbase.com", phone: "+1 312 555 0164", location: "Chicago",
    owner: "Ava Mitchell", tag: "Lead", lastContact: "Nov 5", lastContactAt: day(-7),
    brand: "Coinbase", domain: "coinbase.com", source: "Website",
    deals: [{ id: "d-chloe-1", name: "Warehouse sync", amount: 54000, stage: 1, closeDate: day(79) }],
    activity: [
      { id: "a1", kind: "meeting", title: "Product demo", body: "Liked the warehouse sync. Needs a Snowflake connector before a pilot.", at: "Nov 5", author: "Ava Mitchell", date: "November", via: "Google Calendar" },
      { id: "a2", kind: "system", title: "Requested a trial workspace", at: "Oct 29", date: "October" },
    ],
  },
  {
    id: "andre-williams", name: "Andre Williams", role: "Finance director", company: "Harbor & Co", hue: 258,
    email: "andre@harborco.com", phone: "+44 20 5555 0199", location: "London",
    owner: "Ryan Sullivan", tag: "Customer", lastContact: "Nov 4", lastContactAt: day(-8),
    domain: "harborco.com", source: "Outbound",
    deals: [{ id: "d-andre-1", name: "Seat expansion", amount: 19200, stage: 2, closeDate: day(15) }],
    activity: [
      { id: "a1", kind: "meeting", title: "Budget check in", body: "Approved 20 more seats for Q1.", at: "Nov 4", author: "Ryan Sullivan", date: "November" },
      { id: "a2", kind: "invoice", title: "Invoice for October paid", at: "Nov 1", date: "November", via: "Stripe" },
    ],
  },
  {
    id: "jasmine-brooks", name: "Jasmine Brooks", role: "Head of design", company: "Fieldwork", hue: 318,
    email: "jasmine@fieldwork.co", phone: "+1 503 555 0150", location: "Portland",
    owner: "Ava Mitchell", tag: "Customer", lastContact: "Oct 30", lastContactAt: day(-13),
    domain: "fieldwork.co", source: "Website",
    deals: [{ id: "d-jasmine-1", name: "Annual plan", amount: 28800, stage: 3, closeDate: day(-13) }],
    activity: [
      { id: "a1", kind: "deal", title: "Annual plan won", at: "Oct 30", date: "October", via: "Stripe" },
      { id: "a2", kind: "meeting", title: "Onboarding kickoff", at: "Oct 24", author: "Ava Mitchell", date: "October", via: "Google Calendar" },
    ],
  },
  {
    id: "diane-foster", name: "Diane Foster", role: "Chief operating officer", company: "Tandem", hue: 198,
    email: "diane@tandem.so", phone: "+1 617 555 0112", location: "Boston",
    owner: "Ryan Sullivan", tag: "Customer", lastContact: "Oct 26", lastContactAt: day(-17),
    domain: "tandem.so", source: "Referral",
    deals: [{ id: "d-diane-1", name: "Multi year renewal", amount: 96000, stage: 2, closeDate: day(28) }],
    activity: [
      { id: "a1", kind: "email", title: "Renewal terms", body: "Open to three years if we hold this year's price.", at: "Oct 26", author: "Ryan Sullivan", date: "October" },
      { id: "a2", kind: "deal", title: "Multi year renewal moved to Negotiation", at: "Oct 20", date: "October" },
    ],
  },
  {
    id: "daniel-kim", name: "Daniel Kim", role: "CTO", company: "Parcel", hue: 218,
    email: "daniel@parcel.dev", phone: "+1 206 555 0133", location: "Seattle",
    owner: "Tyler Hayes", tag: "At risk", lastContact: "Oct 22", lastContactAt: day(-21),
    domain: "parcel.dev", source: "Website",
    deals: [{ id: "d-daniel-1", name: "Annual renewal", amount: 42000, stage: 1, closeDate: day(19) }],
    activity: [
      { id: "a1", kind: "note", title: "Asked about downgrading", body: "Usage dropped after their reorg. Offer a seat review before the renewal.", at: "Oct 22", author: "Tyler Hayes", date: "October" },
      { id: "a2", kind: "email", title: "Sent the renewal options", at: "Oct 15", author: "Tyler Hayes", date: "October" },
    ],
  },
  {
    id: "jordan-reyes", name: "Jordan Reyes", role: "Support operations", company: "Quarry", hue: 340,
    email: "jordan@quarry.build", phone: "+1 720 555 0193", location: "Boulder",
    owner: "Tyler Hayes", tag: "At risk", lastContact: "Oct 19", lastContactAt: day(-24),
    domain: "quarry.build", source: "Outbound",
    deals: [{ id: "d-jordan-1", name: "Renewal", amount: 14400, stage: 0, closeDate: day(33) }],
    activity: [
      { id: "a1", kind: "email", title: "No reply to the renewal note", at: "Oct 19", author: "Tyler Hayes", date: "October" },
      { id: "a2", kind: "note", title: "Ticket volume up 40% since September", at: "Oct 12", author: "Tyler Hayes", date: "October" },
    ],
  },
];

export const SAMPLE_TASKS: CrmTask[] = [
  { id: "t1", title: "Book a seat review before the renewal", contactId: "daniel-kim", due: day(-2) },
  { id: "t2", title: "Share the Snowflake connector timeline", contactId: "chloe-nguyen", due: day(0) },
  { id: "t3", title: "Draft the three year renewal terms", contactId: "diane-foster", due: day(0) },
  { id: "t4", title: "Send the signed DPA back to legal", contactId: "olivia-bennett", due: day(1) },
  { id: "t5", title: "Follow up on the pilot proposal", contactId: "emma-collins", due: day(4) },
  { id: "t6", title: "Plan the January co-marketing launch", contactId: "sofia-ramirez", due: day(8) },
  { id: "t7", title: "Send the SAML setup guide", contactId: "nathan-cole", due: day(-1), done: true },
];
