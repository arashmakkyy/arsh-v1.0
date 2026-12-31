import type { DemoEntry } from "../registry";
import { SearchResultsDemo } from "./SearchResultsDemo";

export const demo: DemoEntry = {
  id: "search-results",
  title: "Search Results",
  kind: "block",
  tier: "pro",
  Component: SearchResultsDemo,
};
