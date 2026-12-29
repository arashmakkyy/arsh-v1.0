import type { ReactNode } from "react";

export type ComposerEffort = "low" | "medium" | "high" | "xhigh" | "max";
export type ComposerMark = "claude" | "openai" | "gemini";

export interface ComposerModel {
  id: string;
  name: string;
  short: string;
  note: string;
  mark: ComposerMark;
  defaultEffort: ComposerEffort;
}

export interface Suggestion {
  id: string;
  label: string;
  prompt: string;
  icon?: "summary" | "draft" | "bug";
}

export interface ComposerToken {
  kind: "command" | "mention";
  id: string;
  /** Exact text as it appears in the message, e.g. "/summarize" or "@Q4 launch plan". */
  text: string;
  start: number;
  end: number;
}

export type AttachmentStatus = "uploading" | "done" | "ready" | "error";

export interface ComposerAttachment {
  id: string;
  name: string;
  detail: string;
  status: AttachmentStatus;
  /** 0..1 while uploading. */
  progress: number;
  source: "file" | "drive" | "github" | "screenshot" | "paste";
  file?: File;
  text?: string;
  thumbUrl?: string;
  error?: string;
}

export interface ComposerMessage {
  text: string;
  tokens: ComposerToken[];
  attachments: ComposerAttachment[];
  files: File[];
  model: string;
  effort: ComposerEffort;
  webSearch: boolean;
  thinking: boolean;
}

export interface AiComposerLabels {
  message: string;
  hint: string;
  addFiles: string;
  uploadFile: string;
  addFromDrive: string;
  addFromGithub: string;
  takeScreenshot: string;
  mentionFileOrDoc: string;
  webSearch: string;
  extendedThinking: string;
  model: (name: string, effort: string) => string;
  effort: string;
  efforts: Record<ComposerEffort, string>;
  effortNotes: Record<ComposerEffort, string>;
  dictate: string;
  stopDictation: string;
  cancelDictation: string;
  send: string;
  sendAfterUploads: string;
  sendOverLimit: string;
  stopGenerating: string;
  newChat: string;
  copy: string;
  copied: string;
  retry: string;
  thinking: string;
  thoughtFor: (seconds: number) => string;
  searching: string;
  searchedSites: (count: number) => string;
  commands: string;
  files: string;
  docs: string;
  removeAttachment: (name: string) => string;
  cancelUpload: (name: string) => string;
  charactersLeft: (count: number) => string;
  pastedText: (lines: number) => string;
  replyError: string;
  tooLarge: string;
  status: {
    simulatedReply: string;
    replyFinished: string;
    replyStopped: string;
    uploaded: (name: string) => string;
    uploadFailed: (name: string) => string;
    pasted: string;
    modelChosen: (name: string, effort: string) => string;
    toggleOn: (name: string) => string;
    toggleOff: (name: string) => string;
    dictationSimulated: string;
    inserted: (text: string) => string;
    actionSimulated: (name: string) => string;
  };
}

export interface AiComposerProps {
  onSend?: (
    message: ComposerMessage,
    options: { signal: AbortSignal },
  ) => void | Promise<void> | AsyncIterable<string>;
  greeting?: string;
  suggestions?: Suggestion[];
  models?: ComposerModel[];
  defaultModel?: string;
  placeholder?: string;
  maxLength?: number;
  labels?: Partial<AiComposerLabels>;
  className?: string;
}

export interface ThreadTurn {
  id: number;
  userText: string;
  tokens: ComposerToken[];
  attachments: ComposerAttachment[];
  modelName: string;
  mark: ComposerMark;
  phase: "thinking" | "searching" | "streaming" | "done" | "stopped" | "error";
  phaseNote?: string;
  reply: string;
  error?: string;
  message: ComposerMessage;
}

export type { ReactNode };
