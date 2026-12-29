import type { DemoEntry } from "../registry";
import { CodeMagicMoveDemo } from "./CodeMagicMoveDemo";

export const demo: DemoEntry = {
  id: "code-magic-move",
  title: "Code Magic Move",
  kind: "component",
  tier: "pro",
  Component: CodeMagicMoveDemo,
};
