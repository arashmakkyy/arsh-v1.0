import { ClaudeLogo, GeminiLogo, GrokLogo, OpenAILogo } from "../../lib/brand-icons";
import type { ModelCardBenchmark, ModelCardModel } from "./types";

/** Sample October 2026 figures — plausible placeholders, not official pricing or results. */
export const sampleModels: ModelCardModel[] = [
  {
    id: "claude-opus-5-5", name: "Opus 5.5", provider: "Anthropic",
    mark: <ClaudeLogo size={112} />,
    summary: "Long-running agents and research.",
    modalities: ["text", "image", "pdf", "tools", "reasoning"],
    contextWindow: 1_000_000, maxOutput: 128_000, knowledgeCutoff: "2026-03",
    pricing: { input: 5, output: 25, cachedInput: 0.5 },
    scores: { "swe-bench": 86.4, gpqa: 89.2, "terminal-bench": 68.3 },
  },
  {
    id: "gpt-6.1-sol", name: "GPT-6.1", provider: "OpenAI",
    mark: <OpenAILogo size={112} />,
    summary: "Reasoning across text and images.",
    modalities: ["text", "image", "audio", "tools", "reasoning"],
    contextWindow: 1_000_000, maxOutput: 128_000, knowledgeCutoff: "2026-01",
    pricing: { input: 4, output: 24, cachedInput: 0.4 },
    scores: { "swe-bench": 84.1, gpqa: 90.1, "terminal-bench": 63.9 },
  },
  {
    id: "gemini-4-argon", name: "Gemini 4", provider: "Google",
    mark: <GeminiLogo size={112} />,
    summary: "Video and audio analysis.",
    modalities: ["text", "image", "pdf", "audio", "video", "tools", "reasoning"],
    contextWindow: 2_000_000, maxOutput: 64_000, knowledgeCutoff: "2026-02",
    pricing: { input: 2.5, output: 15, cachedInput: 0.25 },
    scores: { "swe-bench": 82.7, gpqa: 88.5, "terminal-bench": 61.2 },
  },
  {
    id: "claude-sonnet-5-5", name: "Sonnet 5.5", provider: "Anthropic",
    mark: <ClaudeLogo size={112} />,
    summary: "Everyday coding and analysis.",
    modalities: ["text", "image", "pdf", "tools", "reasoning"],
    contextWindow: 1_000_000, maxOutput: 64_000, knowledgeCutoff: "2026-03",
    pricing: { input: 3, output: 15, cachedInput: 0.3 },
    scores: { "swe-bench": 82.1, gpqa: 85.4, "terminal-bench": 61.7 },
  },
  {
    id: "grok-4.7", name: "Grok 4.7", provider: "xAI",
    mark: <GrokLogo size={112} />,
    summary: "Fast answers with live context.",
    modalities: ["text", "image", "tools", "reasoning"],
    contextWindow: 512_000, maxOutput: 64_000, knowledgeCutoff: "2026-04",
    pricing: { input: 3, output: 15, cachedInput: 0.3 },
    scores: { "swe-bench": 80.9, gpqa: 87.3, "terminal-bench": 57.6 },
  },
];

export const sampleBenchmarks: ModelCardBenchmark[] = [
  { id: "swe-bench", name: "SWE-bench Verified", shortName: "SWE-bench", description: "real GitHub issues resolved" },
  { id: "gpqa", name: "GPQA Diamond", shortName: "GPQA", description: "graduate level science questions" },
  { id: "terminal-bench", name: "Terminal-Bench 2.0", shortName: "Terminal-Bench", description: "terminal tasks completed" },
];
