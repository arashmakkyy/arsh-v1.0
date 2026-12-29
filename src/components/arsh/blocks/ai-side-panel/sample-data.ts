import type { PanelPage, PanelReply, PanelRequest } from "./types";

export const SAMPLE_PAGE: PanelPage = {
  title: "Team workspaces",
  meta: "Product spec · Maya Chen · Edited Oct 18",
  blocks: [
    {
      id: "intro",
      kind: "paragraph",
      label: "Intro",
      text: "With team workspaces, people can share files, manage projects and handle billing together without sending separate invites for every project.",
    },
    { id: "goals-heading", kind: "heading", label: "Goals", text: "Goals" },
    {
      id: "goals",
      kind: "paragraph",
      label: "Goals",
      text: "Cut invite time from six minutes to one. Move 30% of paid solo accounts to team plans by March 2027.",
    },
    {
      id: "pricing-heading",
      kind: "heading",
      label: "Pricing",
      text: "Pricing",
    },
    {
      id: "pricing-note",
      kind: "paragraph",
      label: "Pricing",
      text: "Monthly, per seat. We prorate changes on the next invoice.",
    },
    {
      id: "pricing-table",
      kind: "table",
      label: "Pricing table",
      columns: ["Plan", "Seats", "Monthly"],
      rows: [
        ["Starter", "Up to 5", "$12"],
        ["Team", "Up to 50", "$24"],
        ["Business", "Unlimited", "$36"],
      ],
    },
  ],
};

export const DEFAULT_SUGGESTIONS = [
  "Summarize this page",
  "Tighten the intro",
  "Add an annual price column",
];

/**
 * Scripted demo responder. The first free-form question it cannot answer
 * fails once, to show the error state; real responders throw instead.
 */
export function createScriptedResponder(): (
  request: PanelRequest,
) => PanelReply {
  let failedOnce = false;
  return ({ prompt, page, selection }) => {
    const q = prompt.toLowerCase();
    const intro = page.blocks.find((b) => b.id === "intro");
    const table = page.blocks.find((b) => b.id === "pricing-table");
    if (q.includes("summar")) {
      return {
        text: "Team workspaces let people share projects, files and billing in one place.\n\nThe spec sets two goals: invite a team in under a minute, and move 30% of paid solo accounts to a team plan by March 2027. Pricing is per seat, from $12 on Starter to $36 on Business, billed monthly.",
      };
    }
    if (q.includes("tighten") && intro?.kind === "paragraph") {
      return {
        text: "Here is a tighter intro. It keeps what teams share and the two chores it removes, and goes from 20 words to 9.",
        change: {
          blockId: "intro",
          after: {
            ...intro,
            text: "Teams share projects, files and billing with one invite.",
          },
        },
      };
    }
    if (q.includes("annual") && table?.kind === "table") {
      if (!table.columns.includes("Annual")) {
        return {
          text: "I added an annual column at two months free, shown per seat per month. Business comes to $30, or $360 a seat each year.",
          change: {
            blockId: "pricing-table",
            after: {
              ...table,
              columns: [...table.columns, "Annual"],
              rows: table.rows.map((row, i) => [
                ...row,
                ["$10", "$20", "$30"][i] ?? "",
              ]),
            },
          },
        };
      }
      return {
        text: "The pricing table already has an annual column: $10, $20 and $30 per seat per month on annual billing.",
      };
    }
    if (selection) {
      return {
        text: "Both goals are measurable: invite time drops from six minutes to under one, and 30% of paid solo accounts move to a team plan by March 2027. Neither names an owner yet, which is worth adding before review.",
      };
    }
    if (!failedOnce) {
      failedOnce = true;
      throw new Error("Simulated network error");
    }
    return {
      text: "I can summarize this page, tighten the intro, or add an annual price column. Pick a suggestion below, or select a passage and ask about it.",
    };
  };
}
