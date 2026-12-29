import type { DemoEntry } from "../registry";
import { LlmCostCalculatorDemo } from "./LlmCostCalculatorDemo";

export const demo: DemoEntry = {
  id: "llm-cost-calculator",
  title: "LLM Cost Calculator",
  kind: "component",
  tier: "pro",
  Component: LlmCostCalculatorDemo,
};
