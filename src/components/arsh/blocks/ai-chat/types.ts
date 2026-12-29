import type { ComponentType } from "react";

export type ChatMark = ComponentType<{ size?: number; className?: string }>;

export interface ChatModel {
  id: string;
  name: string;
  note?: string;
  mark: ChatMark;
  color?: string;
}

export interface ChatSource {
  id: string;
  title: string;
  domain: string;
  mark?: ChatMark;
  snippet?: string;
}

export interface ChatTool {
  id: string;
  label: string;
  summary?: string;
  status: "running" | "done" | "error";
  icon?: "search" | "database" | "globe" | "file";
  mark?: ChatMark;
  queries?: string[];
  sources?: ChatSource[];
  input?: string;
  output?: string;
}

export interface AiChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  model?: string;
  reasoning?: string;
  thoughtFor?: number;
  tools?: ChatTool[];
  sources?: ChatSource[];
  attachments?: string[];
  status?: "thinking" | "streaming" | "done" | "stopped" | "error";
  error?: string;
  feedback?: "up" | "down" | null;
}

export type ChatStreamEvent =
  | { type: "reasoning"; delta: string }
  | { type: "reasoning-end"; seconds?: number }
  | { type: "tool"; tool: ChatTool }
  | { type: "sources"; sources: ChatSource[] }
  | { type: "text"; delta: string }
  | { type: "error"; message: string };

export type ChatRespond = (
  messages: AiChatMessage[],
  options: { signal: AbortSignal; model: ChatModel },
) => AsyncIterable<ChatStreamEvent>;

export interface AiChatHistoryItem {
  id: string;
  title: string;
  group?: string;
  messages: AiChatMessage[];
}

export interface ChatSuggestion {
  label: string;
  prompt?: string;
  icon?: "database" | "timer" | "activity" | "search";
}

export interface AiChatLabels {
  newChat: string;
  chats: string;
  model: string;
  attach: string;
  send: string;
  stop: string;
  copy: string;
  copied: string;
  retry: string;
  edit: string;
  good: string;
  bad: string;
  thinking: string;
  thoughtFor: (seconds: number) => string;
  stopped: string;
  failed: string;
  jumpLatest: string;
  version: (index: number, total: number) => string;
  previousVersion: string;
  nextVersion: string;
  cancel: string;
  saveSend: string;
  simulated: string;
  replyStarted: string;
  replyFinished: string;
  replyStopped: string;
  replyFailed: string;
  source: (index: number, title: string, domain: string) => string;
}

export const defaultLabels: AiChatLabels = {
  newChat: "New chat",
  chats: "Chats",
  model: "Model",
  attach: "Attach files",
  send: "Send message",
  stop: "Stop reply",
  copy: "Copy",
  copied: "Copied",
  retry: "Retry",
  edit: "Edit",
  good: "Good response",
  bad: "Bad response",
  thinking: "Thinking",
  thoughtFor: (s) => `Thought for ${s}s`,
  stopped: "Stopped",
  failed: "Reply failed",
  jumpLatest: "Jump to latest",
  version: (i, t) => `Version ${i} of ${t}`,
  previousVersion: "Previous version",
  nextVersion: "Next version",
  cancel: "Cancel",
  saveSend: "Send",
  simulated: "simulated",
  replyStarted: "Reply started",
  replyFinished: "Reply finished",
  replyStopped: "Reply stopped",
  replyFailed: "Reply failed",
  source: (i, title, domain) => `Source ${i}: ${title}, ${domain}`,
};
