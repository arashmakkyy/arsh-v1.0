import { Globe } from "lucide-react";
import type { ReactNode } from "react";
import {
  GitHubLogo,
  GmailLogo,
  LinearLogo,
  PostgresLogo,
  SlackLogo,
} from "../../lib/brand-icons";
import type { ToolCallTool } from "./types";

const NAMES: Record<string, string> = {
  github: "GitHub",
  linear: "Linear",
  postgres: "PostgreSQL",
  slack: "Slack",
  gmail: "Gmail",
  web: "Web",
};

export function toolName(tool: ToolCallTool): string {
  return typeof tool === "string" ? (NAMES[tool] ?? tool) : tool.name;
}

export function ToolMark({ tool, size = 16 }: { tool: ToolCallTool; size?: number }) {
  let mark: ReactNode;
  if (typeof tool !== "string") {
    mark = tool.mark;
  } else if (tool === "github") {
    mark = <GitHubLogo size={size} className="text-foreground" />;
  } else if (tool === "linear") {
    mark = <LinearLogo size={size} />;
  } else if (tool === "postgres") {
    mark = <PostgresLogo size={size} />;
  } else if (tool === "slack") {
    mark = <SlackLogo size={size} />;
  } else if (tool === "gmail") {
    mark = (
      <span className="inline-flex text-[oklch(from_var(--tone-rose)_l_c_29)] [&_path]:fill-current">
        <GmailLogo size={size} />
      </span>
    );
  } else {
    mark = <Globe size={size} strokeWidth={1.5} className="text-secondary" aria-hidden />;
  }
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      {mark}
    </span>
  );
}

/** Overlapping stack of distinct tool marks for the group header. */
export function MarkStack({ tools }: { tools: ToolCallTool[] }) {
  const seen = new Set<string>();
  const distinct = tools.filter((tool) => {
    const key = toolName(tool);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return (
    <span aria-hidden className="flex shrink-0 items-center">
      {distinct.map((tool, i) => (
        <span
          key={toolName(tool)}
          className={
            "flex size-5 items-center justify-center rounded-full bg-surface ring-1 ring-border " +
            (i > 0 ? "-ms-[5px]" : "")
          }
          style={{ zIndex: distinct.length - i }}
        >
          <ToolMark tool={tool} size={12} />
        </span>
      ))}
    </span>
  );
}
