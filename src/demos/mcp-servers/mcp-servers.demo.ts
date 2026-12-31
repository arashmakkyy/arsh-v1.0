import type { DemoEntry } from "../registry";
import { McpServersDemo } from "./McpServersDemo";

export const demo: DemoEntry = {
  id: "mcp-servers",
  title: "MCP Servers",
  kind: "block",
  tier: "pro",
  Component: McpServersDemo,
};
