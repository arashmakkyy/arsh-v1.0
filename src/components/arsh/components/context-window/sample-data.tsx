import { ClaudeLogo, KimiLogo, OpenAILogo } from "../../lib/brand-icons";
import type { ContextItem, ContextModel, ContextTurn } from "./types";

export const sampleModels: ContextModel[] = [
  { id: "claude-opus-5-5", name: "Claude Opus 5.5", window: 1_000_000, reserve: 64_000, mark: <ClaudeLogo size={16} /> },
  { id: "kimi-k3", name: "Kimi K3", window: 512_000, reserve: 32_000, mark: <KimiLogo size={16} /> },
  { id: "gpt-6-luna", name: "GPT-6 Luna", window: 400_000, reserve: 32_000, mark: <OpenAILogo size={16} /> },
];

export const sampleItems: ContextItem[] = [
  { id: "system", category: "system", label: "System prompt", tokens: 4_100 },
  { id: "tools", category: "tools", label: "Tools", tokens: 32_000 },
  { id: "files", category: "files", label: "Files and memory", tokens: 100_000 },
  { id: "msg-1", category: "messages", label: "Earlier turns", tokens: 64_000 },
  { id: "msg-2", category: "messages", label: "Earlier turns", tokens: 58_000 },
  { id: "msg-3", category: "messages", label: "Earlier turns", tokens: 52_000 },
  { id: "msg-4", category: "messages", label: "Earlier turns", tokens: 47_000 },
  { id: "msg-5", category: "messages", label: "Earlier turns", tokens: 45_000 },
  { id: "msg-6", category: "messages", label: "Recent turn", tokens: 12_000 },
  { id: "msg-7", category: "messages", label: "Recent turn", tokens: 13_000 },
];

export const sampleTurns: ContextTurn[] = [
  { label: "Retry failed invoices with backoff", tokens: 31_000 },
  { label: "Add tests for the retry schedule", tokens: 28_000 },
  { label: "Explain the failing Sentry event", tokens: 36_000 },
  { label: "Update the migration for retry_count", tokens: 25_000 },
];

export const sampleFiles: ContextTurn[] = [
  { label: "api/openapi.yaml", tokens: 64_000 },
  { label: "docs/billing-runbook.md", tokens: 22_000 },
  { label: "src/billing/retry.ts", tokens: 19_000 },
];
