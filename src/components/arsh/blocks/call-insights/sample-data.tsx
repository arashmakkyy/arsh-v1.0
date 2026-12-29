import { RampLogo, ZoomCameraLogo } from "./brand-icons";
import { Orb } from "./parts";
import type { CallDetails, CallMoment, CallNextStep, CallSpeaker } from "./types";

export const SAMPLE_CALL: CallDetails = {
  title: "Data platform evaluation",
  company: "Ramp",
  logo: <RampLogo size={20} />,
  platform: "Zoom",
  platformMark: <ZoomCameraLogo size={14} />,
  date: "Oct 22, 2026",
  duration: 2052,
};

export const SAMPLE_SPEAKERS: CallSpeaker[] = [
  { id: "ryan", name: "Ryan Sullivan", title: "Account executive", side: "internal", talk: 38, avatar: <Orb tone="--tone-orchid" /> },
  { id: "hannah", name: "Hannah Walsh", title: "Solutions engineer", side: "internal", talk: 14, avatar: <Orb tone="--tone-teal" /> },
  { id: "diane", name: "Diane Foster", title: "VP Finance, Ramp", side: "external", talk: 31, avatar: <Orb tone="--tone-sky" /> },
  { id: "andre", name: "Andre Williams", title: "Data engineering lead, Ramp", side: "external", talk: 17, avatar: <Orb tone="--tone-violet" /> },
];

export const SAMPLE_MOMENTS: CallMoment[] = [
  {
    id: "pricing-seats",
    type: "pricing",
    at: 401,
    speakerId: "diane",
    quote: "If we roll this out to all 400 seats in Q1, what does the per-seat price look like?",
    clip: 6,
  },
  {
    id: "competitor-fivetran",
    type: "competitor",
    at: 725,
    speakerId: "andre",
    quote: "We already run Fivetran for the warehouse sync, so you have to beat it on cost per connector.",
    clip: 7,
  },
  {
    id: "objection-security",
    type: "objection",
    at: 1050,
    speakerId: "andre",
    quote: "Security won't sign off without a SOC 2 Type II report and SSO through Okta.",
    clip: 5,
  },
  {
    id: "pricing-flat",
    type: "pricing",
    at: 1432,
    speakerId: "diane",
    quote: "If we commit to two years, can you hold the per-seat price flat?",
    clip: 5,
  },
  {
    id: "objection-migration",
    type: "objection",
    at: 1754,
    speakerId: "diane",
    quote: "Migration is the real cost for us. We can't have broken dashboards during the close.",
    clip: 6,
  },
];

export const SAMPLE_SUMMARY =
  "Ramp wants 400 seats at a fixed rate for two years. Procurement needs SOC 2 and Okta SSO.";

export const SAMPLE_STEPS: CallNextStep[] = [
  { id: "soc2", label: "Send SOC 2 Type II report and Okta SSO guide", ownerId: "hannah", due: "Oct 23" },
  { id: "proposal", label: "Draft a two-year, 400-seat proposal", ownerId: "ryan", due: "Oct 26" },
  { id: "migration", label: "Book a migration scoping session", ownerId: "andre", due: "Oct 28" },
];
