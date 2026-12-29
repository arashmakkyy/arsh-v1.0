import type { DemoEntry } from "../registry";
import { AiSearchBarDemo } from "./AiSearchBarDemo";

export const demo: DemoEntry = {
  id: "ai-search-bar",
  title: "AI Search Bar",
  kind: "block",
  tier: "pro",
  Component: AiSearchBarDemo,
};
