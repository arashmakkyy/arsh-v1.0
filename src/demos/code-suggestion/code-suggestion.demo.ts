import type { DemoEntry } from "../registry";
import { CodeSuggestionDemo } from "./CodeSuggestionDemo";

export const demo: DemoEntry = {
  id: "code-suggestion",
  title: "Code Suggestion",
  kind: "component",
  tier: "pro",
  Component: CodeSuggestionDemo,
};
