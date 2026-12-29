import type { ReasoningThought } from "./types";

export const SAMPLE_QUESTION = "Which release plan ships by Friday?";
export const SAMPLE_QUESTION_DETAIL =
  "Which release plan gets v2.4 out by Friday, October 23, without putting the billing migration at risk?";

export const SAMPLE_THOUGHTS: ReasoningThought[] = [
  {
    label: "Cut scope to core",
    text: "Ship the billing fixes and the new onboarding, and move CSV export to v2.5.",
    score: 0.82,
    children: [
      {
        label: "Freeze Wednesday",
        text: "Freeze the release branch Wednesday at 18:00 and give QA all of Thursday.",
        score: 0.86,
        children: [
          { label: "Ship Thursday", text: "Tag v2.4 Thursday at 14:00 and keep Friday free for hotfixes.", score: 0.9 },
          { label: "Ship Friday 09:00", text: "Tag v2.4 Friday at 09:00 after one more QA pass, with no buffer left.", score: 0.71 },
        ],
      },
      {
        label: "Skip manual QA",
        text: "Skip manual QA and rely on the automated suite, which covers about 70% of billing.",
        score: 0.31,
        children: [
          { label: "Ship Wednesday", text: "Tag v2.4 Wednesday night and watch error rates through Thursday.", score: 0.58 },
          { label: "Patch forward", text: "Ship Thursday and patch anything manual QA would have caught next week.", score: 0.44 },
        ],
      },
    ],
  },
  {
    label: "Add two engineers",
    text: "Borrow two engineers from the mobile team to finish every planned feature on time.",
    score: 0.38,
    children: [
      {
        label: "Onboard on Monday",
        text: "Spend Monday walking the two engineers through the billing code before they pick up tickets.",
        score: 0.34,
        children: [
          { label: "Ship Friday 17:00", text: "Ship Friday at 17:00 once the new engineers have closed their tickets.", score: 0.52 },
          { label: "Slip to Monday", text: "Accept a Monday release so onboarding does not squeeze QA.", score: 0.29 },
        ],
      },
      {
        label: "Pair on CSV export",
        text: "Pair the new engineers on CSV export while the core team finishes the rest.",
        score: 0.49,
        children: [
          { label: "Export by Thursday", text: "Merge CSV export Thursday and ship everything Friday at noon.", score: 0.61 },
          { label: "Drop export if late", text: "Ship Friday and drop CSV export if the pair has not merged it by Thursday.", score: 0.47 },
        ],
      },
    ],
  },
  {
    label: "Flag risky features",
    text: "Ship everything, but keep CSV export and the new editor behind feature flags.",
    score: 0.74,
    children: [
      {
        label: "Flags off in prod",
        text: "Merge both features with their flags off in production and on in staging.",
        score: 0.66,
        children: [
          { label: "Flags on next week", text: "Ship Thursday with both flags off and turn them on next week.", score: 0.76 },
          { label: "Staff only first", text: "Ship Thursday and turn both flags on for internal workspaces only.", score: 0.81 },
        ],
      },
      {
        label: "Stage the rollout",
        text: "Turn the flags on for 10% of workspaces Thursday and for everyone Friday morning.",
        score: 0.79,
        children: [
          {
            label: "10% first, all Friday",
            text: "Ship Thursday with the flags on for 10% of workspaces, then turn them on for everyone Friday at 10:00 if error rates hold.",
            score: 0.94,
          },
          {
            label: "Roll back on errors",
            text: "Ship Thursday at 10% and roll the flags back automatically if checkout errors rise above 0.5%.",
            score: 0.87,
          },
        ],
      },
    ],
  },
];
