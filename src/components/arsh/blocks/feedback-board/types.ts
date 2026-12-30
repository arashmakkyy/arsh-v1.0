export type FeedbackStatus = "review" | "planned" | "progress" | "done";

export interface FeedbackAuthor {
  name: string;
  avatar?: string;
}

export interface FeedbackComment {
  id: string;
  author: FeedbackAuthor;
  text: string;
  at: string;
  team?: boolean;
}

export interface FeedbackRequest {
  id: string;
  title: string;
  details: string;
  category: string;
  status: FeedbackStatus;
  votes: number;
  voted?: boolean;
  author: FeedbackAuthor;
  at: string;
  created: number;
  comments: FeedbackComment[];
}

export interface FeedbackDraft {
  title: string;
  details: string;
  category: string;
}

export interface FeedbackBoardProps {
  requests?: FeedbackRequest[];
  defaultRequests?: FeedbackRequest[];
  onRequestsChange?: (requests: FeedbackRequest[]) => void;
  onVote?: (id: string, voted: boolean) => void;
  onSubmit?: (draft: FeedbackDraft) => void;
  onComment?: (id: string, text: string) => void;
  statuses?: { id: FeedbackStatus; name: string }[];
  categories?: string[];
  currentUser?: FeedbackAuthor;
  defaultSort?: "top" | "new";
  title?: string;
  className?: string;
}
