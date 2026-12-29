import type { ReactNode } from "react";

export type ReplyDraftTone = "friendly" | "concise" | "formal";
export type ReplyDraftLength = "short" | "medium" | "long";

export interface ReplyDraftMessage {
  from: { name: string; email: string; avatar?: string };
  to?: string;
  subject: string;
  body: string;
  receivedAt?: string;
}

export interface ReplyDraftSuggestion {
  id: string;
  label: string;
}

export interface ReplyDraftModel {
  name: string;
  mark?: ReactNode;
}

export interface ReplyDraftRequest {
  message: ReplyDraftMessage;
  tone: ReplyDraftTone;
  length: ReplyDraftLength;
  suggestion?: ReplyDraftSuggestion;
  mode: "draft" | "rewrite";
  previous: string;
  signal: AbortSignal;
}

export interface ReplyDraftMeta {
  tone: ReplyDraftTone;
  length: ReplyDraftLength;
  suggestion?: ReplyDraftSuggestion;
}

export interface ReplyDraftLabels {
  to: string;
  quickReplies: string;
  replyRegion: string;
  replyTo: string;
  draftEditable: string;
  tone: string;
  length: string;
  friendly: string;
  concise: string;
  formal: string;
  short: string;
  medium: string;
  long: string;
  regenerate: string;
  tryAgain: string;
  insert: string;
  inserted: string;
  draftReply: string;
  reading: string;
  writing: string;
  drafting: string;
  rewriting: string;
  ready: string;
  failed: string;
  announceDrafting: string;
  announceReady: string;
  announceInserted: string;
  announceInsertedSimulated: string;
  announceFailed: string;
}

export const DEFAULT_LABELS: ReplyDraftLabels = {
  to: "to me",
  quickReplies: "Quick replies",
  replyRegion: "AI reply",
  replyTo: "Reply to {name}",
  draftEditable: "Reply draft, editable",
  tone: "Tone",
  length: "Length",
  friendly: "Friendly",
  concise: "Concise",
  formal: "Formal",
  short: "Short",
  medium: "Medium",
  long: "Long",
  regenerate: "Regenerate",
  tryAgain: "Try again",
  insert: "Insert",
  inserted: "Inserted",
  draftReply: "Draft reply",
  reading: "Reading email",
  writing: "Writing",
  drafting: "Drafting",
  rewriting: "Rewriting",
  ready: "Ready",
  failed: "Failed",
  announceDrafting: "Drafting a reply with {model}.",
  announceReady: "Draft ready: {tone}, {length}.",
  announceInserted: "Draft inserted into your reply.",
  announceInsertedSimulated: "Draft inserted into your reply. Simulated, nothing was sent.",
  announceFailed: "Couldn't draft a reply. {error} Nothing was sent.",
};

export interface ReplyDraftProps {
  message?: ReplyDraftMessage;
  suggestions?: ReplyDraftSuggestion[];
  defaultSuggestion?: string;
  onSuggestionSelect?: (suggestion: ReplyDraftSuggestion) => void;
  model?: ReplyDraftModel;
  tone?: ReplyDraftTone;
  defaultTone?: ReplyDraftTone;
  onToneChange?: (tone: ReplyDraftTone) => void;
  length?: ReplyDraftLength;
  defaultLength?: ReplyDraftLength;
  onLengthChange?: (length: ReplyDraftLength) => void;
  generate?: (request: ReplyDraftRequest) => Promise<string> | AsyncIterable<string>;
  onInsert?: (draft: string, meta: ReplyDraftMeta) => void | Promise<void>;
  onDraft?: (draft: string, meta: ReplyDraftMeta) => void;
  autoStart?: boolean;
  autoPlay?: boolean;
  labels?: Partial<ReplyDraftLabels>;
  className?: string;
}
