export type FeatureStatus = "review" | "planned" | "progress" | "shipped";
export type FeatureSort = "top" | "new" | "trending";
export type FeatureMark = "linear" | "okta" | "slack" | "notion" | "github" | "figma";

export interface FeatureVoter {
  name: string;
  src?: string;
}

export interface FeatureRequest {
  id: string;
  title: string;
  status?: FeatureStatus;
  votes: number;
  comments: number;
  /** ISO date, used by the New sort. */
  createdAt: string;
  /** Votes in the last 7 days, used by the Trending sort. */
  trend?: number;
  tag?: { label: string; mark?: FeatureMark };
  /** Latest voters first, shown in the hover card. */
  voters?: FeatureVoter[];
  voted?: boolean;
}

export interface FeatureDraft {
  title: string;
  details: string;
}

export interface FeatureVotingProps {
  requests?: FeatureRequest[];
  title?: string;
  description?: string;
  defaultSort?: FeatureSort;
  onSortChange?: (sort: FeatureSort) => void;
  onVote?: (id: string, voted: boolean, signal: AbortSignal) => void | Promise<void>;
  onSubmit?: (draft: FeatureDraft, signal: AbortSignal) => Promise<FeatureRequest | void>;
  findSimilar?: (query: string, requests: FeatureRequest[]) => FeatureRequest[];
  onOpenRequest?: (id: string) => void;
  currentUser?: { name: string; src?: string };
  live?: boolean;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}
