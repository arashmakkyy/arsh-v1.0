import type {
  HandoffAgent,
  HandoffAssistant,
  HandoffMessage,
  HandoffProvider,
  HandoffStage,
  HandoffSummary,
} from "./types";

export const DEFAULT_ASSISTANT: Required<Pick<HandoffAssistant, "name" | "model">> = {
  name: "Assistant",
  model: "Claude Sonnet 5.5",
};

export const FALLBACK_AGENT: HandoffAgent = {
  name: "Support specialist",
  role: "Support team",
};

export const SIM_AGENT: HandoffAgent = {
  name: "Jordan Reyes",
  role: "Support specialist",
  joinedAt: "14:05",
};

export const SIM_SUMMARY: HandoffSummary = {
  issue: "Desk arrived with a cracked leg. Customer wants a full refund.",
  fields: [
    { label: "Order", value: "NW-48213" },
    { label: "Asks for", value: "Full refund" },
  ],
};

export const SIM_GREETING =
  "Hi! I'm the Northwind Home assistant. How can I help you today?";
export const SIM_CUSTOMER_ISSUE = "Hi, my desk arrived with a cracked leg.";
export const SIM_ASSISTANT_REPLY =
  "I'm sorry about that. I can connect you with a support specialist who can arrange a replacement or refund right away.";
export const SIM_REQUEST_HUMAN = "Can I talk to a person, please?";

export const SIM_AGENT_SCRIPT: Array<
  Pick<HandoffMessage, "from" | "text" | "time">
> = [
  {
    from: "agent",
    text: "Hi, I'm Jordan. I've read the summary and I'm sorry your desk arrived damaged. I've issued a full refund — it should appear in 3–5 business days.",
    time: "14:05",
  },
  {
    from: "customer",
    text: "Thank you so much for the quick help!",
    time: "14:06",
  },
  {
    from: "agent",
    text: "You're welcome! I've marked this resolved, but reply here if you need anything else.",
    time: "14:06",
  },
];

export const SIM_CANCEL_REPLY =
  "No problem — I'm still here. Let me know how else I can help.";

export const DEFAULT_LABELS = {
  assistantRole: "AI assistant",
  status: {
    transferring: "Transferring",
    resolved: "Resolved",
    unavailable: "No one available",
  },
  connected: (name: string) => `With ${name}`,
  connectedFallback: "Connected",
  requestHuman: "Talk to a person",
  summaryToggle: "Summary shared with the team",
  transferTitle: "Transferring to a person",
  transferMeta: (provider: string, estimate: string) =>
    `${provider} · Typical wait ${estimate}`,
  unavailableNote: (provider: string) =>
    `No one picked up the transfer on ${provider}. Try again or leave a note below.`,
  agentMeta: (role: string | undefined, provider: string) =>
    [role, `via ${provider}`].filter(Boolean).join(" · "),
  cancel: "Cancel",
  retry: "Try again",
  thinking: "Thinking",
  empty: "No messages yet.",
  joined: (name: string) => `${name} joined`,
  resolvedNote: "Conversation closed.",
  composerLabel: "Message",
  composerHint: "Press Enter to send, Shift+Enter for a new line.",
  send: "Send message",
  typingAgent: (name: string) => `${name} is typing`,
  placeholder: {
    assistant: "Message assistant",
    transferring: "Add a note while you wait",
    unavailable: "Message support",
    connected: (name: string) => `Message ${name}`,
    resolved: (name: string) => `Message ${name}`,
  },
} as const;

export function firstName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return name;
  return trimmed.split(/\s+/)[0] ?? trimmed;
}

export function statusLabel(stage: HandoffStage, agentName?: string): string {
  if (stage === "assistant") return DEFAULT_LABELS.assistantRole;
  if (stage === "connected") {
    return agentName
      ? DEFAULT_LABELS.connected(firstName(agentName))
      : DEFAULT_LABELS.connectedFallback;
  }
  return DEFAULT_LABELS.status[stage];
}

export function defaultPlaceholder(
  stage: HandoffStage,
  agentName?: string,
): string {
  const name = agentName ? firstName(agentName) : "support";
  if (stage === "connected" || stage === "resolved") {
    return DEFAULT_LABELS.placeholder[stage](name);
  }
  return DEFAULT_LABELS.placeholder[stage];
}

export function providerName(provider: HandoffProvider): string {
  if (provider === "intercom") return "Intercom";
  if (provider === "zendesk") return "Zendesk";
  return provider.name;
}

export function stageAnnouncement(
  stage: HandoffStage,
  options: {
    simulated: boolean;
    agentName?: string;
    replyEstimate: string;
  },
): string {
  const prefix = options.simulated ? "Simulated handoff. " : "";
  switch (stage) {
    case "assistant":
      return `${prefix}AI assistant is ready.`;
    case "transferring":
      return `${prefix}Transferring to a person. Typical wait ${options.replyEstimate}.`;
    case "connected":
      return options.agentName
        ? `${prefix}${options.agentName} joined the conversation.`
        : `${prefix}You are connected with a support specialist.`;
    case "resolved":
      return `${prefix}Conversation resolved.`;
    case "unavailable":
      return `${prefix}No one available. You can try again or leave a note.`;
  }
}

export function joinedMeta(agent: HandoffAgent): string {
  const role = agent.role ?? FALLBACK_AGENT.role ?? "";
  const joined = agent.joinedAt ? `Joined ${agent.joinedAt}` : "";
  return [role, joined].filter(Boolean).join(" · ");
}
