import type { Routine, RoutineRun, RoutineRunStatus } from "./types";

function run(
  id: string,
  status: RoutineRunStatus,
  at: string,
  seconds: number,
  summary: string,
): RoutineRun {
  return { id, status, at, durationMs: seconds * 1000, summary };
}

const triageHistory: RoutineRun[] = [
  run("t-1", "success", "2026-09-30T09:00:00", 38, "Triaged 7 issues, 1 urgent"),
  run("t-2", "success", "2026-10-01T09:00:00", 44, "Triaged 11 issues, 2 urgent"),
  run("t-3", "success", "2026-10-02T09:00:00", 31, "Triaged 5 issues, none urgent"),
  run("t-4", "success", "2026-10-05T09:00:00", 40, "Triaged 8 issues, 1 urgent"),
  run("t-5", "skipped", "2026-10-06T09:00:00", 4, "No new issues since the last run"),
  run("t-6", "success", "2026-10-07T09:00:00", 52, "Triaged 14 issues, 3 urgent"),
  run("t-7", "success", "2026-10-08T09:00:00", 35, "Triaged 6 issues, none urgent"),
  run("t-8", "success", "2026-10-09T09:00:00", 41, "Triaged 9 issues, 1 urgent"),
  run("t-9", "failed", "2026-10-12T09:00:00", 12, "Linear API returned 429, nothing posted"),
  run("t-10", "success", "2026-10-13T09:00:00", 47, "Triaged 12 issues, 2 urgent"),
  run("t-11", "success", "2026-10-14T09:00:00", 29, "Triaged 4 issues, none urgent"),
  run("t-12", "success", "2026-10-15T09:00:00", 43, "Triaged 10 issues, 1 urgent"),
  run("t-13", "success", "2026-10-16T09:00:00", 36, "Triaged 7 issues, none urgent"),
  run("t-14", "success", "2026-10-19T09:00:00", 41, "Triaged 9 issues, 2 urgent"),
];

const digestHistory: RoutineRun[] = [
  run("d-1", "success", "2026-07-17T16:00:00", 22, "19 pull requests from 8 people"),
  run("d-2", "success", "2026-07-24T16:00:00", 27, "26 pull requests from 10 people"),
  run("d-3", "success", "2026-07-31T16:00:00", 19, "14 pull requests from 6 people"),
  run("d-4", "success", "2026-08-07T16:00:00", 24, "21 pull requests from 9 people"),
  run("d-5", "skipped", "2026-08-14T16:00:00", 4, "No pull requests merged, company offsite"),
  run("d-6", "success", "2026-08-21T16:00:00", 21, "17 pull requests from 7 people"),
  run("d-7", "success", "2026-08-28T16:00:00", 25, "24 pull requests from 9 people"),
  run("d-8", "success", "2026-09-04T16:00:00", 31, "30 pull requests from 11 people"),
  run("d-9", "success", "2026-09-11T16:00:00", 22, "18 pull requests from 8 people"),
  run("d-10", "success", "2026-09-18T16:00:00", 24, "22 pull requests from 9 people"),
  run("d-11", "success", "2026-09-25T16:00:00", 20, "15 pull requests from 7 people"),
  run("d-12", "success", "2026-10-02T16:00:00", 28, "27 pull requests from 10 people"),
  run("d-13", "success", "2026-10-09T16:00:00", 23, "20 pull requests from 8 people"),
  run("d-14", "success", "2026-10-16T16:00:00", 26, "23 pull requests from 9 people"),
];

const watchHistory: RoutineRun[] = [
  run("w-1", "skipped", "2026-10-19T17:00:00", 4, "Nothing above the threshold"),
  run("w-2", "skipped", "2026-10-19T18:00:00", 4, "Nothing above the threshold"),
  run("w-3", "success", "2026-10-19T19:00:00", 18, "Posted 1 spike in billing-worker"),
  run("w-4", "skipped", "2026-10-19T20:00:00", 4, "Nothing above the threshold"),
  run("w-5", "skipped", "2026-10-19T21:00:00", 4, "Nothing above the threshold"),
  run("w-6", "skipped", "2026-10-19T22:00:00", 4, "Nothing above the threshold"),
  run("w-7", "failed", "2026-10-19T23:00:00", 31, "Sentry API timed out after 30 s"),
  run("w-8", "skipped", "2026-10-20T00:00:00", 4, "Nothing above the threshold"),
  run("w-9", "skipped", "2026-10-20T01:00:00", 4, "Nothing above the threshold"),
  run("w-10", "skipped", "2026-10-20T02:00:00", 4, "Nothing above the threshold"),
  run("w-11", "skipped", "2026-10-20T03:00:00", 4, "Nothing above the threshold"),
  run("w-12", "skipped", "2026-10-20T04:00:00", 4, "Nothing above the threshold"),
  run("w-13", "skipped", "2026-10-20T05:00:00", 4, "Nothing above the threshold"),
  run("w-14", "success", "2026-10-20T06:00:00", 21, "Posted 1 spike in api-gateway"),
];

const prepHistory: RoutineRun[] = [
  run("p-1", "success", "2026-09-28T08:30:00", 26, "Briefed 4 meetings"),
  run("p-2", "success", "2026-09-29T08:30:00", 22, "Briefed 3 meetings"),
  run("p-3", "success", "2026-09-30T08:30:00", 29, "Briefed 5 meetings"),
  run("p-4", "success", "2026-10-01T08:30:00", 17, "Briefed 2 meetings"),
  run("p-5", "skipped", "2026-10-02T08:30:00", 4, "No meetings on the calendar"),
  run("p-6", "success", "2026-10-05T08:30:00", 25, "Briefed 4 meetings"),
  run("p-7", "success", "2026-10-06T08:30:00", 33, "Briefed 6 meetings"),
  run("p-8", "success", "2026-10-07T08:30:00", 21, "Briefed 3 meetings"),
  run("p-9", "success", "2026-10-08T08:30:00", 24, "Briefed 4 meetings"),
  run("p-10", "success", "2026-10-09T08:30:00", 28, "Briefed 5 meetings"),
  run("p-11", "success", "2026-10-12T08:30:00", 20, "Briefed 3 meetings"),
  run("p-12", "success", "2026-10-13T08:30:00", 26, "Briefed 4 meetings"),
  run("p-13", "success", "2026-10-14T08:30:00", 16, "Briefed 2 meetings"),
  run("p-14", "success", "2026-10-15T08:30:00", 25, "Briefed 4 meetings"),
];

export const SAMPLE_ROUTINES: Routine[] = [
  {
    id: "morning-triage",
    name: "Morning triage",
    instruction:
      "Read every Linear issue opened since the last run and match it to new Sentry errors. Rank them by customer impact, mark anything that blocks checkout as urgent, and post a short list with owners to #triage.",
    schedule: { frequency: "weekdays", time: "09:00" },
    sources: ["linear", "sentry"],
    destination: "#triage",
    model: "claude-sonnet-5-5",
    enabled: true,
    steps: ["Reading new Linear issues", "Matching Sentry errors", "Ranking by customer impact", "Posting to #triage"],
    history: triageHistory,
    report: [
      "Triage for Monday 19 October",
      "- ENG-2141 Checkout button stays disabled after a coupon is removed. Urgent, 38 users hit it in Sentry, assigned to Priya Nair.",
      "- ENG-2138 Invoice PDF renders blank for EU locales. 12 users, assigned to Tomás Ortega.",
      "- ENG-2135 Search is slow on workspaces with more than 5,000 docs. No errors, moved to the backlog.",
      "9 issues reviewed, 2 urgent, 4 routed to owners, 3 left for Thursday's review.",
    ].join("\n"),
    accent: 1,
  },
  {
    id: "merged-pr-digest",
    name: "Merged PR digest",
    instruction:
      "Every Friday, list the pull requests merged into arsh-web and arsh-api this week. Group them by area, call out anything that touched billing, and note reviews that waited more than two days. Post the digest to #eng.",
    schedule: { frequency: "weekly", time: "16:00", day: 5 },
    sources: ["github"],
    destination: "#eng",
    model: "claude-haiku-5-5",
    enabled: true,
    steps: ["Reading merged pull requests", "Grouping by area", "Checking review times", "Posting to #eng"],
    history: digestHistory,
    report: [
      "Merged this week in arsh-web and arsh-api",
      "23 pull requests from 9 people, median time to first review 3 h 40 min.",
      "Billing: #1842 prorated seat changes and #1851 invoice retries with backoff. Both touch the billing service.",
      "Editor: #1838 paste tables from spreadsheets and #1845 a faster undo history.",
      "Infra: #1849 preview deploys moved to the new region.",
      "Two pull requests waited more than two days for review: #1833 and #1836.",
    ].join("\n"),
    accent: 2,
  },
  {
    id: "incident-watch",
    name: "Incident watch",
    instruction:
      "Check Sentry for error spikes above 50 events in 15 minutes. If you find one, link the most recent production deploy from GitHub, suggest a next step, and post it to #incidents. Stay quiet when nothing crosses the threshold.",
    schedule: { frequency: "hourly", time: "00:00" },
    sources: ["sentry", "github"],
    destination: "#incidents",
    model: "gpt-6-luna",
    enabled: true,
    steps: ["Checking Sentry for spikes", "Linking the latest deploy", "Writing a next step", "Posting to #incidents"],
    history: watchHistory,
    report: [
      "Error spike in api-gateway at 6:00",
      "TypeError in billing/usage.ts: cannot read plan of undefined. 214 events in 15 minutes, 61 users.",
      "Started 4 minutes after #1849 reached production.",
      "Suggested next step: roll back #1849 or check the new region's config. Posted to #incidents, nobody paged.",
    ].join("\n"),
    accent: 3,
  },
  {
    id: "meeting-prep",
    name: "Meeting prep",
    instruction:
      "Before my first meeting, read today's Google Calendar. For each meeting, pull the related Linear issues and Notion docs and write a two line brief. Send it to me as a direct message.",
    schedule: { frequency: "weekdays", time: "08:30" },
    sources: ["google-calendar", "linear", "notion"],
    destination: "Direct message",
    model: "gemini-3-8-flash",
    enabled: false,
    steps: ["Reading today's calendar", "Pulling related issues", "Pulling Notion docs", "Sending the brief"],
    history: prepHistory,
    report: [
      "Your Thursday, 15 October",
      "10:00 Pricing review with Ana and Jonas. Open question in ENG-2102 on seat limits for trials. Notion: Pricing v4 draft.",
      "13:30 Design critique for editor tables. Three comments are still unresolved.",
      "16:00 One to one with Priya. She closed 7 issues this week; ask how the on-call rotation is going.",
    ].join("\n"),
    accent: 4,
  },
];

/** Simulated fresh output when a sample routine runs again. */
export const SIMULATED_REPORTS: Record<string, { summary: string; report: string }> = {
  "morning-triage": {
    summary: "Triaged 6 issues, 1 urgent",
    report: [
      "Triage for Tuesday 20 October",
      "- ENG-2149 Team invites expire after 1 hour instead of 7 days. Urgent, 21 users in Sentry, assigned to Priya Nair.",
      "- ENG-2147 Dark mode chart labels are hard to read in exports. 3 users, assigned to Lena Fischer.",
      "- ENG-2144 Duplicate webhook deliveries for invoice.paid. No new errors since Friday, moved to the backlog.",
      "6 issues reviewed, 1 urgent, 3 routed to owners, 2 left for Thursday's review.",
    ].join("\n"),
  },
};
