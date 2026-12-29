import type {
  BranchGraphBranch,
  BranchGraphCommit,
  BranchGraphPullRequest,
} from "./types";

const chloe = { name: "Chloe Nguyen" };
const daniel = { name: "Daniel Kim" };
const sofia = { name: "Sofia Ramirez" };
const marcus = { name: "Marcus Johnson" };

export const DEFAULT_BRANCHES: BranchGraphBranch[] = [
  { name: "main" },
  { name: "feat/checkout" },
  { name: "fix/rounding" },
];

export const DEFAULT_PULL_REQUEST: BranchGraphPullRequest = {
  number: 482,
  title: "Checkout redesign",
  branch: "feat/checkout",
};

/** Newest first. The pull request branch forked from "Add order summary". */
export const DEFAULT_COMMITS: BranchGraphCommit[] = [
  {
    id: "save-cards",
    hash: "9f2c1ab",
    message: "Save cards",
    body: "Stores a customer id on the first purchase and offers saved cards on the next visit.",
    branch: "feat/checkout",
    parents: ["apple-pay"],
    author: chloe,
    date: "2 hours ago",
    additions: 184,
    deletions: 32,
    files: 6,
  },
  {
    id: "update-sdk",
    hash: "4e81d07",
    message: "Update SDK",
    body: "Picks up the new payment element and drops a deprecated option.",
    branch: "main",
    parents: ["merge-rounding"],
    author: daniel,
    date: "5 hours ago",
    additions: 12,
    deletions: 12,
    files: 2,
  },
  {
    id: "apple-pay",
    hash: "c7a3e52",
    message: "Add Apple Pay button",
    body: "Shows the Apple Pay sheet when the browser supports it and falls back to the card form.",
    branch: "feat/checkout",
    parents: ["split-payment"],
    author: chloe,
    date: "Yesterday",
    additions: 96,
    deletions: 8,
    files: 4,
  },
  {
    id: "merge-rounding",
    hash: "2d9b6f4",
    message: "Merge rounding fix",
    branch: "main",
    parents: ["order-summary", "round-tax"],
    author: sofia,
    date: "Yesterday",
    additions: 18,
    deletions: 6,
    files: 3,
  },
  {
    id: "round-tax",
    hash: "a15e3c9",
    message: "Round tax per line item",
    body: "Totals now match the invoice when a cart mixes tax rates.",
    branch: "fix/rounding",
    parents: ["order-summary"],
    author: sofia,
    date: "2 days ago",
    additions: 18,
    deletions: 6,
    files: 3,
  },
  {
    id: "split-payment",
    hash: "6b04d8e",
    message: "Split payment step",
    body: "Splits the single checkout page into address, payment, and review steps.",
    branch: "feat/checkout",
    parents: ["order-summary"],
    author: chloe,
    date: "2 days ago",
    additions: 241,
    deletions: 117,
    files: 9,
  },
  {
    id: "order-summary",
    hash: "e3c72a0",
    message: "Add order summary",
    branch: "main",
    parents: ["ship-v1"],
    author: marcus,
    date: "3 days ago",
    additions: 132,
    deletions: 14,
    files: 5,
  },
  {
    id: "ship-v1",
    hash: "0f5d9b3",
    message: "Ship checkout v1",
    branch: "main",
    parents: [],
    author: marcus,
    date: "4 days ago",
    additions: 410,
    deletions: 0,
    files: 12,
  },
];
