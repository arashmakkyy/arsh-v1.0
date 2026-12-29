import { ClaudeLogo, DeepSeekLogo, GeminiLogo, OpenAILogo } from "../../lib/brand-icons";
import type { LlmModelPrice } from "./types";

/**
 * Eight current models at sample list prices (US dollars per 1M tokens,
 * October 2026). Samples for illustration, not a quote — pass your own
 * price list via `models` and say where it came from in `description`.
 */
export const llmCostSampleModels: LlmModelPrice[] = [
  {
    id: "gpt-6-1-sol",
    name: "GPT-6.1 Sol",
    provider: "OpenAI",
    mark: <OpenAILogo size={16} />,
    input: 2.5,
    cachedInput: 0.25,
    output: 20,
  },
  {
    id: "claude-sonnet-5-5",
    name: "Claude Sonnet 5.5",
    provider: "Anthropic",
    mark: <ClaudeLogo size={16} />,
    input: 3,
    cachedInput: 0.3,
    output: 15,
  },
  {
    id: "claude-opus-5-5",
    name: "Claude Opus 5.5",
    provider: "Anthropic",
    mark: <ClaudeLogo size={16} />,
    input: 5,
    cachedInput: 0.5,
    output: 25,
  },
  {
    id: "gemini-4-argon",
    name: "Gemini 4 Argon",
    provider: "Google",
    mark: <GeminiLogo size={16} />,
    input: 2,
    cachedInput: 0.5,
    output: 12,
  },
  {
    id: "claude-haiku-5-5",
    name: "Claude Haiku 5.5",
    provider: "Anthropic",
    mark: <ClaudeLogo size={16} />,
    input: 1,
    cachedInput: 0.1,
    output: 5,
  },
  {
    id: "gemini-3-8-flash",
    name: "Gemini 3.8 Flash",
    provider: "Google",
    mark: <GeminiLogo size={16} />,
    input: 0.3,
    cachedInput: 0.075,
    output: 2.5,
  },
  {
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "OpenAI",
    mark: <OpenAILogo size={16} />,
    input: 0.25,
    cachedInput: 0.025,
    output: 3,
  },
  {
    id: "deepseek-v4-1-flash",
    name: "DeepSeek V4.1 Flash",
    provider: "DeepSeek",
    mark: <DeepSeekLogo size={16} />,
    input: 0.2,
    cachedInput: 0.02,
    output: 0.8,
  },
];
