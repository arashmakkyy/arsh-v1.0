import type { DemoEntry } from "../registry";
import { KnowledgeBaseDemo } from "./KnowledgeBaseDemo";

export const demo: DemoEntry = {
  id: "knowledge-base",
  title: "Knowledge Base",
  kind: "block",
  tier: "pro",
  Component: KnowledgeBaseDemo,
};
