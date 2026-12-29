import {
  ClaudeLogo,
  GeminiLogo,
  GmailLogo,
  GoogleCalendarLogo,
  LinearLogo,
  NotionLogo,
  OpenAILogo,
  SlackLogo,
  StripeLogo,
} from "./brand-icons";
import type { AgentConfig, AgentModel, AgentTool } from "./types";

export const defaultModels: AgentModel[] = [
  { id: "claude-sonnet", name: "Claude Sonnet 5.5", note: "Balanced", mark: <ClaudeLogo size={16} /> },
  { id: "claude-opus", name: "Claude Opus 5.5", note: "Most capable", mark: <ClaudeLogo size={16} /> },
  { id: "claude-haiku", name: "Claude Haiku 5.5", note: "Fastest", mark: <ClaudeLogo size={16} /> },
  { id: "gpt-sol", name: "GPT-6.1 Sol", note: "OpenAI", mark: <OpenAILogo size={16} /> },
  { id: "gemini-argon", name: "Gemini 4 Argon", note: "Google", mark: <GeminiLogo size={16} /> },
];

export const defaultTools: AgentTool[] = [
  {
    id: "gmail",
    name: "Gmail",
    description: "Draft replies",
    mark: (
      <span className="text-[oklch(0.626_0.206_29)] [&_path]:fill-current">
        <GmailLogo size={16} />
      </span>
    ),
  },
  { id: "slack", name: "Slack", description: "Post escalations", mark: <SlackLogo size={16} /> },
  { id: "linear", name: "Linear", description: "Manage issues", mark: <LinearLogo size={16} /> },
  {
    id: "notion",
    name: "Notion",
    description: "Search help docs",
    mark: (
      <span className="text-foreground">
        <NotionLogo size={16} />
      </span>
    ),
  },
  {
    id: "google-calendar",
    name: "Google Calendar",
    description: "Book sales calls",
    mark: (
      <span className="opacity-60 grayscale">
        <GoogleCalendarLogo size={16} />
      </span>
    ),
  },
  { id: "stripe", name: "Stripe", description: "Look up charges", mark: <StripeLogo size={16} /> },
];

export const sampleAgentConfig: AgentConfig = {
  name: "Billing assistant",
  tint: 1,
  modelId: "claude-sonnet",
  instructions:
    "Help Lumen customers with invoices, refunds and plans. Check amounts in Stripe. Escalate refunds over $200 in #support-escalations. File bugs in Linear without promising a fix date.",
  tools: ["gmail", "slack", "linear", "notion", "stripe"],
  files: [
    { id: "refund-policy", name: "Refund policy 2026.pdf", size: 248 * 1024, status: "ready" },
    { id: "pricing", name: "Pricing, Oct 2026.md", size: 36 * 1024, status: "ready" },
    { id: "macros", name: "Support macros.csv", size: Math.round(1.4 * 1024 * 1024), status: "ready" },
  ],
};

/** The sample as published: the macros file has not landed yet. */
export const samplePublishedConfig: AgentConfig = {
  ...sampleAgentConfig,
  files: sampleAgentConfig.files.slice(0, 2),
};
