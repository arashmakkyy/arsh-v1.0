import type { AgentEdit, AgentIdentity, CollaboratorIdentity, DocBlock } from "./types";

export const DEFAULT_AGENT: Required<Pick<AgentIdentity, "name" | "color">> = {
  name: "Claude",
  color: "#D97757",
};

export const DEFAULT_COLLABORATOR: Required<Pick<CollaboratorIdentity, "name" | "color">> = {
  name: "Emma Collins",
  color: "var(--accent)",
};

export const FALLBACK_COLLABORATOR_COLOR = "var(--accent)";

export const DEFAULT_BLOCKS: DocBlock[] = [
  { id: "title", type: "title", text: "Usage-based billing launch" },
  {
    id: "intro",
    type: "paragraph",
    text: "Team plans move to metered billing on November 18.",
  },
  { id: "goals-heading", type: "heading", text: "Goals" },
  {
    id: "goals",
    type: "paragraph",
    text: "We want to make it easier for customers to see what they owe before the invoice arrives.",
  },
  {
    id: "rollout",
    type: "paragraph",
    text: "Start with 5% of workpsaces. Expand to all teams on December 2.",
  },
];

export const DEFAULT_EDITS: AgentEdit[] = [
  {
    type: "rewrite",
    blockId: "goals",
    text: "Show live usage and send alerts before teams hit their budget.",
  },
  {
    type: "insert",
    afterId: "goals",
    block: { id: "rollout-heading", type: "heading", text: "Rollout" },
  },
  {
    type: "fix",
    blockId: "rollout",
    find: "workpsaces",
    replace: "workspaces",
  },
];
