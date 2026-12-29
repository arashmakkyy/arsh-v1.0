import type { CancelReasonId } from "./types";

export interface Reason {
  id: CancelReasonId;
  title: string;
  detail: string;
  prompt: string;
  placeholder: string;
}

export const REASONS: Reason[] = [
  {
    id: "expensive",
    title: "Too expensive",
    detail: "The cost is hard to justify right now",
    prompt: "What would feel like a fair price for your team?",
    placeholder: "For example, $60 a month would work for us",
  },
  {
    id: "unused",
    title: "Not using it enough",
    detail: "Our work is seasonal or has slowed down",
    prompt: "When do you expect to need it again?",
    placeholder: "For example, after our January launch",
  },
  {
    id: "feature",
    title: "Missing a feature",
    detail: "Something we need isn't there yet",
    prompt: "Which feature would keep you here? Emma from product reads these.",
    placeholder: "For example, client approvals on shared boards",
  },
  {
    id: "moving",
    title: "Moving to another tool",
    detail: "We're consolidating on one product",
    prompt: "Which tool are you moving to?",
    placeholder: "For example, the suite our agency partner uses",
  },
];

export interface Offer {
  title: string;
  body: string;
  price: string;
  suffix: string;
  checks: string[];
  cta: string;
  badge: string;
  badgeTone: "success" | "accent" | "neutral";
  outcomeTitle: string;
  outcomeBody: string;
  rows: Array<[string, string]>;
  announcement: string;
}

export const RESUME = ["Nov 14, 2026", "Dec 14, 2026", "Jan 14, 2027"];
export const RESUME_SHORT = ["Nov 14", "Dec 14", "Jan 14"];

export function offerFor(id: CancelReasonId, months: number): Offer {
  switch (id) {
    case "expensive":
      return {
        title: "Stay for 30% less",
        body: "Keep every project, seat and integration for $67.20 a month through the end of the year.",
        price: "$67.20",
        suffix: "a month",
        checks: [
          "Applies to your Oct, Nov and Dec invoices",
          "Saves $86.40 across the three months",
          "Returns to $96 a month on Jan 14, 2027",
        ],
        cta: "Apply 30% off",
        badge: "30% off until Jan 14",
        badgeTone: "success",
        outcomeTitle: "30% off is applied",
        outcomeBody: "Your next three invoices drop to $67.20. Nothing else about your workspace changes.",
        rows: [
          ["Next invoice, Oct 14", "$67.20"],
          ["Discount ends", "Jan 13, 2027"],
          ["Saved in total", "$86.40"],
        ],
        announcement: "30% off applied to the next three invoices.",
      };
    case "unused":
      return {
        title: "Pause instead of cancelling",
        body: "Stop billing while things are quiet. Projects, members and integrations stay exactly where they are.",
        price: String(months),
        suffix: months === 1 ? "month" : "months",
        checks: [
          months === 1
            ? "Skips the Oct 14 invoice, saving $96"
            : `Skips ${months} invoices, saving $${months * 96}`,
          `Billing resumes on ${RESUME[months - 1]}`,
          "Resume early any time from Billing",
        ],
        cta: `Pause for ${months} ${months === 1 ? "month" : "months"}`,
        badge: `Paused until ${RESUME_SHORT[months - 1]}`,
        badgeTone: "accent",
        outcomeTitle: `Paused until ${RESUME_SHORT[months - 1]}`,
        outcomeBody: `No charges until ${RESUME[months - 1]}. We'll remind sofia@halcyon.studio a week before billing resumes.`,
        rows: [
          ["Paused from", "Oct 14, 2026"],
          ["Billing resumes", RESUME[months - 1] ?? ""],
          ["Saved while paused", `$${months * 96}`],
        ],
        announcement: `Plan paused for ${months} ${months === 1 ? "month" : "months"}. Billing resumes on ${RESUME[months - 1]}.`,
      };
    case "feature":
      return {
        title: "Tell our product lead what's missing",
        body: "Emma reads every note and replies within one business day. October is on us while you wait.",
        price: "$0",
        suffix: "for October",
        checks: [
          "Your Oct 14 invoice is waived",
          "Emma replies by Wednesday, Sep 23",
          "Early access if it's already on the roadmap",
        ],
        cta: "Claim free month",
        badge: "October waived",
        badgeTone: "success",
        outcomeTitle: "October is on us",
        outcomeBody: "Emma has your note and will reply by Wednesday. Your Oct 14 invoice is waived.",
        rows: [
          ["Oct 14 invoice", "$0.00"],
          ["Note sent to", "Emma Collins"],
          ["Reply by", "Sep 23"],
        ],
        announcement: "October invoice waived and your note sent to Emma Collins.",
      };
    case "moving":
      return {
        title: "Keep your history on Starter",
        body: "Moving tools takes a while. Starter keeps every project searchable for less than a third of the price.",
        price: "$29",
        suffix: "a month",
        checks: [
          "All 42 projects and their history stay",
          "3 editor seats, everyone else becomes a viewer",
          "Saves $67 a month from Oct 14",
        ],
        cta: "Switch to Starter",
        badge: "Starter from Oct 14",
        badgeTone: "accent",
        outcomeTitle: "Starter starts on Oct 14",
        outcomeBody: "Your team keeps working on Team until then. From Oct 14 the invoice is $29.",
        rows: [
          ["Plan from Oct 14", "Starter"],
          ["New price", "$29 a month"],
          ["Projects kept", "42"],
        ],
        announcement: "Moving to Starter on Oct 14 at $29 a month.",
      };
  }
}

export const IMPACTS = [
  {
    title: "Full access until Oct 14, 2026",
    body: "The $96 renewal won't be charged.",
    tone: "neutral" as const,
  },
  {
    title: "Read-only from Oct 14",
    body: "All 8 members can still open and export the 42 projects.",
    tone: "neutral" as const,
  },
  {
    title: "Deleted on Nov 13, 2026",
    body: "Projects, files and history are removed 30 days after the plan ends.",
    tone: "danger" as const,
  },
];

export const TIMELINE = [
  { date: "Today", title: "Cancellation confirmed", body: "No more charges. Your team keeps full access for now.", done: true },
  { date: "Oct 14", title: "Workspace turns read-only", body: "Everyone can still open and export projects.", done: false },
  { date: "Nov 13", title: "Data is deleted", body: "Reactivate before then to keep all 42 projects.", done: false },
];
