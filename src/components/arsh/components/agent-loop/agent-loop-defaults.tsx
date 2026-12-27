import type { AgentLoopIteration, AgentLoopModel } from "./agent-loop-types";
import {
  ClaudeMark,
  GithubMark,
  SlackColorMark,
  StripeMark,
} from "./agent-loop-marks";

export const DEFAULT_TASK =
  "Find out why EU cards are declined at checkout, then update the team.";

export const SAMPLE_SUMMARY =
  "EU cards were routed to the wrong acquirer. Patched, deployed, and #payments knows.";

export const DEFAULT_MODEL: AgentLoopModel = {
  name: "Claude Opus 5.5",
  mark: <ClaudeMark className="size-3.5 text-tone-amber" />,
};

export const SAMPLE_ITERATIONS: AgentLoopIteration[] = [
  {
    gather: { label: "Checkout logs", detail: "Declines by region", tokens: 3200 },
    calls: [
      {
        tool: "Stripe",
        mark: <StripeMark className="text-tone-violet" />,
        action: "List recent declines",
        result: "EU cards, since Oct 18",
      },
    ],
    verify: { passed: false, note: "Spike found, cause unknown" },
  },
  {
    gather: {
      label: "Issuer rules",
      detail: "3DS rules changed",
      tokens: 1900,
      mark: <StripeMark className="text-tone-violet" />,
    },
    calls: [
      {
        tool: "Stripe",
        mark: <StripeMark className="text-tone-violet" />,
        action: "Read 3DS rules",
        result: "Rule changed Oct 18",
      },
      {
        tool: "GitHub",
        mark: <GithubMark />,
        action: "Check billing deploys",
        result: "Routing deploy at 09:40",
      },
    ],
    verify: { passed: false, note: "3DS rule is not the cause" },
  },
  {
    gather: {
      label: "Routing config",
      detail: "EU acquirer mapping",
      tokens: 1400,
      mark: <GithubMark />,
    },
    calls: [
      {
        tool: "GitHub",
        mark: <GithubMark />,
        action: "Patch EU routing",
        result: "Fix merged and deployed",
      },
      {
        tool: "Slack",
        mark: <SlackColorMark />,
        action: "Post update",
        result: "Posted in #payments",
      },
    ],
    verify: { passed: true, note: "EU cards approved again" },
  },
];
