import type { DemoEntry } from "../registry";
import { InstallSnippetDemo } from "./InstallSnippetDemo";

export const demo: DemoEntry = {
  id: "install-snippet",
  title: "Install Snippet",
  kind: "component",
  tier: "pro",
  Component: InstallSnippetDemo,
};
