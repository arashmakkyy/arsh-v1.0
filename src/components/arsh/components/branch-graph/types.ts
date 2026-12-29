import type { CSSProperties } from "react";

export type BranchGraphStrategy = "open" | "merge" | "rebase" | "squash";

export interface BranchGraphAuthor {
  name: string;
  avatar?: string;
}

export interface BranchGraphCommit {
  id: string;
  hash: string;
  message: string;
  body?: string;
  branch: string;
  parents?: string[];
  author: BranchGraphAuthor;
  date: string;
  additions?: number;
  deletions?: number;
  files?: number;
}

export interface BranchGraphBranch {
  name: string;
  color?: string;
}

export interface BranchGraphPullRequest {
  number: number;
  title: string;
  branch: string;
}

export interface BranchGraphLabels {
  before: string;
  merge: string;
  rebase: string;
  squash: string;
  justNow: string;
  files: string;
  file: string;
  additions: string;
  deletions: string;
  pointsHere: string;
  and: string;
  by: string;
}

export const DEFAULT_LABELS: BranchGraphLabels = {
  before: "Before",
  merge: "Merge",
  rebase: "Rebase",
  squash: "Squash",
  justNow: "Just now",
  files: "files",
  file: "file",
  additions: "additions",
  deletions: "deletions",
  pointsHere: "points here",
  and: "and",
  by: "by",
};

export interface BranchGraphProps {
  commits?: BranchGraphCommit[];
  branches?: BranchGraphBranch[];
  pullRequest?: BranchGraphPullRequest;
  strategy?: BranchGraphStrategy;
  defaultStrategy?: BranchGraphStrategy;
  onStrategyChange?: (strategy: BranchGraphStrategy) => void;
  strategies?: BranchGraphStrategy[];
  title?: string;
  autoplay?: boolean;
  speed?: number;
  paused?: boolean;
  accent?: string;
  label?: string;
  labels?: Partial<BranchGraphLabels>;
  className?: string;
  style?: CSSProperties;
}
