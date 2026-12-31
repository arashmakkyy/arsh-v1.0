import type { Effort, PickerModel, PickerProvider } from "./types";

export const EFFORT_ORDER: Effort[] = ["low", "medium", "high", "xhigh", "max"];

export const EFFORT_META: Record<Effort, { label: string; note: string }> = {
  low: { label: "Low", note: "Quickest answers" },
  medium: { label: "Medium", note: "Balanced speed and depth" },
  high: { label: "High", note: "Thinks longer" },
  xhigh: { label: "Extra high", note: "Thinks much longer" },
  max: { label: "Max", note: "Deepest thinking, slowest" },
};

const ALL: Effort[] = [...EFFORT_ORDER];
const reasoning = { levels: ALL, default: "medium" as Effort };

export const sampleProviders: PickerProvider[] = [
  { id: "anthropic", name: "Anthropic" },
  { id: "openai", name: "OpenAI" },
  { id: "google", name: "Google" },
  { id: "xai", name: "xAI" },
  { id: "mistral", name: "Mistral" },
  { id: "deepseek", name: "DeepSeek" },
  { id: "meta", name: "Meta" },
  { id: "qwen", name: "Qwen" },
];

export const sampleModels: PickerModel[] = [
  { id: "claude-opus-5-5", name: "Claude Opus 5.5", provider: "anthropic", blurb: "Coding, agents and analysis", description: "Coding, agents and analysis.", context: "1M tokens", price: { input: 4, output: 20 }, effort: reasoning },
  { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5", provider: "anthropic", blurb: "Fast everyday work", description: "Fast everyday work.", context: "1M tokens", price: { input: 2, output: 10 }, effort: reasoning },
  { id: "gpt-6-1-sol", name: "GPT-6.1 Sol", provider: "openai", blurb: "Text and image reasoning", description: "Text and image reasoning.", context: "1M tokens", price: { input: 5, output: 30 }, effort: reasoning },
  { id: "gemini-4-argon", name: "Gemini 4 Argon", provider: "google", blurb: "Read entire repositories", description: "Read entire repositories.", context: "2M tokens", price: { input: 3.5, output: 21 }, effort: reasoning },
  { id: "claude-fable-5-1", name: "Claude Fable 5.1", provider: "anthropic", blurb: "Most capable, for the hardest work", description: "Most capable, for the hardest work.", context: "1M tokens", price: { input: 10, output: 50 }, tag: "Most capable", effort: reasoning },
  { id: "claude-haiku-5-5", name: "Claude Haiku 5.5", provider: "anthropic", blurb: "Fastest, for quick answers", description: "Fastest, for quick answers.", context: "1M tokens", price: { input: 0.1, output: 0.5 }, tag: "Fast", effort: reasoning },
  { id: "gpt-6-luna", name: "GPT-6 Luna", provider: "openai", blurb: "Small and quick for simple tasks", description: "Small and quick for simple tasks.", context: "400K tokens", price: { input: 0.4, output: 2 }, tag: "Fast" },
  { id: "gemini-3-8-flash", name: "Gemini 3.8 Flash", provider: "google", blurb: "Fast multimodal for high volume", description: "Fast multimodal for high volume.", context: "1M tokens", price: { input: 0.3, output: 2.5 }, tag: "Fast", effort: reasoning },
  { id: "grok-4-7", name: "Grok 4.7", provider: "xai", blurb: "Reasoning with live search", description: "Reasoning with live search.", context: "512K tokens", price: { input: 3, output: 15 }, effort: reasoning },
  { id: "mistral-large-4", name: "Mistral Large 4", provider: "mistral", blurb: "Multilingual generalist", description: "Multilingual generalist.", context: "256K tokens", price: { input: 1.5, output: 6 } },
  { id: "deepseek-v4-1-flash", name: "DeepSeek V4.1 Flash", provider: "deepseek", blurb: "Low cost, with open weights", description: "Low cost, with open weights.", context: "256K tokens", price: { input: 0.14, output: 0.56 }, tag: "Open weights", effort: reasoning },
  { id: "muse-spark-1-3", name: "Muse Spark 1.3", provider: "meta", blurb: "Everyday chat and images", description: "Everyday chat and images.", context: "1M tokens", price: { input: 0.6, output: 2.4 } },
  { id: "qwen3-8-max", name: "Qwen3.8 Max", provider: "qwen", blurb: "Strong at code and math", description: "Strong at code and math.", context: "1M tokens", price: { input: 1.2, output: 6 }, effort: reasoning },
];

export const DEFAULT_FEATURED = ["claude-opus-5-5", "claude-sonnet-5-5", "gpt-6-1-sol", "gemini-4-argon"];

export function snapEffort(model: PickerModel, effort: Effort): Effort {
  if (!model.effort) return effort;
  if (model.effort.levels.includes(effort)) return effort;
  const idx = EFFORT_ORDER.indexOf(effort);
  let best = model.effort.default;
  let bestDist = Infinity;
  for (const level of model.effort.levels) {
    const dist = Math.abs(EFFORT_ORDER.indexOf(level) - idx);
    if (dist < bestDist) { bestDist = dist; best = level; }
  }
  return best;
}
