import type { ReactNode } from "react";

export type AgentBuilderMode = "configure" | "test";

export type AgentFileStatus = "ready" | "uploading" | "failed";

export interface AgentFile {
  id: string;
  name: string;
  /** Size in bytes. */
  size: number;
  status?: AgentFileStatus;
  /** Upload progress, 0 to 1, while status is "uploading". */
  progress?: number;
  /** Failure message shown when status is "failed". */
  error?: string;
}

export interface AgentConfig {
  name: string;
  /** 1 to 4; colors the agent's mark beside its replies in Test. */
  tint: number;
  modelId: string;
  instructions: string;
  /** Enabled tool ids. */
  tools: string[];
  files: AgentFile[];
}

export interface AgentModel {
  id: string;
  name: string;
  note?: string;
  /** 16px SVG mark. */
  mark?: ReactNode;
}

export interface AgentTool {
  id: string;
  name: string;
  description: string;
  /** 16px SVG mark. */
  mark?: ReactNode;
}

export interface TestToolCall {
  /** AgentTool id, or "knowledge" for a file lookup. */
  tool: string;
  label: string;
  result?: string;
}

export interface TestReply {
  text: string;
  calls?: TestToolCall[];
}

export interface AgentBuilderLabels {
  configure: string;
  test: string;
  agentName: string;
  model: string;
  instructions: string;
  tools: string;
  toolsOn: (on: number, total: number) => string;
  knowledge: string;
  addFile: string;
  removeFile: (name: string) => string;
  retryUpload: (name: string) => string;
  publish: string;
  publishing: string;
  publishFailed: string;
  unsaved: string;
  published: string;
  reset: string;
  clearConversation: string;
  tryAgent: (name: string) => string;
  testNote: string;
  messagePlaceholder: (name: string) => string;
  testMessage: string;
  sendMessage: string;
  stopReply: string;
  thinking: string;
  usingTools: string;
  toolsCount: (count: number) => string;
  filesCount: (count: number) => string;
  suggestions: string[];
}

export const DEFAULT_LABELS: AgentBuilderLabels = {
  configure: "Configure",
  test: "Test",
  agentName: "Agent name",
  model: "Model",
  instructions: "Instructions",
  tools: "Tools",
  toolsOn: (on, total) => `${on} of ${total} on`,
  knowledge: "Knowledge",
  addFile: "Add file",
  removeFile: name => `Remove ${name}`,
  retryUpload: name => `Retry uploading ${name}`,
  publish: "Publish",
  publishing: "Publishing…",
  publishFailed: "Couldn't publish",
  unsaved: "Unsaved changes",
  published: "All changes published",
  reset: "Reset",
  clearConversation: "Clear conversation",
  tryAgent: name => `Try ${name}`,
  testNote: "Replies use the model and tools you configured. Nothing is sent.",
  messagePlaceholder: name => `Message ${name}`,
  testMessage: "Test message",
  sendMessage: "Send message",
  stopReply: "Stop reply",
  thinking: "Thinking",
  usingTools: "Using tools",
  toolsCount: count => `${count} tools`,
  filesCount: count => `${count} files`,
  suggestions: [
    "A customer says they were charged twice in October",
    "CSV export is broken for team workspaces",
    "Can we book a call about the Enterprise plan?",
  ],
};

export interface AgentBuilderProps {
  config?: AgentConfig;
  defaultConfig?: AgentConfig;
  onConfigChange?: (config: AgentConfig) => void;
  publishedConfig?: AgentConfig;
  models?: AgentModel[];
  tools?: AgentTool[];
  onPublish?: (config: AgentConfig, signal: AbortSignal) => Promise<void>;
  onUpload?: (
    file: File,
    report: (progress: number) => void,
    signal: AbortSignal,
  ) => Promise<void>;
  onSend?: (
    message: string,
    config: AgentConfig,
    signal: AbortSignal,
  ) => Promise<TestReply>;
  version?: number;
  workspace?: string;
  maxInstructions?: number;
  accept?: string;
  mode?: AgentBuilderMode;
  defaultMode?: AgentBuilderMode;
  onModeChange?: (mode: AgentBuilderMode) => void;
  labels?: Partial<AgentBuilderLabels>;
  className?: string;
}
