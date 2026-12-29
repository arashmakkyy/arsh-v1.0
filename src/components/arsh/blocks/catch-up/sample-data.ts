import type { CatchUpItem, CatchUpRange, CatchUpSource } from "./types";

export const SAMPLE_RANGES: CatchUpRange[] = [
  { value: "1d", label: "1 day", since: "yesterday" },
  { value: "3d", label: "3 days", since: "Friday" },
  { value: "1w", label: "1 week", since: "last Monday" },
];

export const SAMPLE_COUNTS: Record<
  string,
  Partial<Record<CatchUpSource, number>>
> = {
  "1d": { slack: 31, linear: 9, github: 7, gmail: 3 },
  "3d": { slack: 86, linear: 31, github: 18, gmail: 7 },
  "1w": { slack: 214, linear: 77, github: 44, gmail: 21 },
};

const nathan: CatchUpItem = {
  id: "checkout-fix",
  section: "needs-you",
  source: "linear",
  text: "Send Nathan a checkout fix before Tuesday.",
  context: "ENG-2814",
  when: "07:48",
  people: [{ name: "Nathan Cole" }],
};
const diane: CatchUpItem = {
  id: "pricing-copy",
  section: "needs-you",
  source: "slack",
  text: "Approve Diane’s pricing copy by noon.",
  context: "#launch-q4",
  when: "Sun 13:10",
  people: [{ name: "Diane Foster" }, { name: "Priya Nair" }],
};
const taxId: CatchUpItem = {
  id: "stripe-tax-id",
  section: "needs-you",
  source: "gmail",
  text: "Stripe needs an updated tax ID by 31 Oct to keep payouts running.",
  context: "Stripe billing",
  when: "Thu 11:05",
  people: [{ name: "Andre Williams" }],
};
const darkMode: CatchUpItem = {
  id: "dark-mode-flag",
  section: "decisions",
  source: "slack",
  text: "Dark mode will launch behind a flag.",
  context: "#design-system",
  when: "Sat 16:40",
  people: [
    { name: "Jasmine Brooks" },
    { name: "Tom Alvarez" },
    { name: "Mei Chen" },
  ],
};
const postgres: CatchUpItem = {
  id: "postgres-17",
  section: "decisions",
  source: "linear",
  text: "The Postgres 17 upgrade moves to November so the release keeps its date.",
  context: "INFRA-412",
  when: "Fri 21:05",
  people: [{ name: "Olivia Bennett" }, { name: "Sam Ortiz" }],
};
const onboarding: CatchUpItem = {
  id: "onboarding-merged",
  section: "shipped",
  source: "github",
  text: "Onboarding merged. Previews passed.",
  context: "web #1482",
  when: "06:02",
  people: [{ name: "Marcus Johnson" }],
};
const acme: CatchUpItem = {
  id: "acme-renewal",
  section: "fyi",
  source: "gmail",
  text: "Acme renewed for two years at $84k ARR.",
  context: "Acme renewal",
  when: "Sun 11:10",
  people: [{ name: "Ryan Sullivan" }, { name: "Kate Lindqvist" }],
};

export const SAMPLE_ITEMS: Record<string, CatchUpItem[]> = {
  "1d": [nathan, diane, onboarding, acme],
  "3d": [nathan, diane, darkMode, postgres, onboarding],
  "1w": [nathan, diane, taxId, darkMode, postgres],
};

/** Glossy portrait-orb tones per person, matching the reference palette. */
export const PERSON_TONES: Record<string, string> = {
  "Nathan Cole": "var(--tone-orchid)",
  "Diane Foster": "var(--tone-sky)",
  "Priya Nair": "var(--tone-teal)",
  "Andre Williams": "var(--tone-amber)",
  "Jasmine Brooks": "var(--tone-violet)",
  "Tom Alvarez": "var(--tone-sky)",
  "Mei Chen": "var(--tone-green)",
  "Olivia Bennett": "var(--tone-violet)",
  "Sam Ortiz": "var(--tone-sky)",
  "Marcus Johnson": "var(--tone-green)",
  "Ryan Sullivan": "var(--tone-teal)",
  "Kate Lindqvist": "var(--tone-rose)",
};
