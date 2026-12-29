import type { ReactNode } from "react";

export type StarterPromptApp = "gmail" | "github" | "notion" | "linear" | "calendar";

export interface StarterPrompt {
  id: string;
  category: string;
  title: string;
  description?: string;
  prompt: string;
  app?: StarterPromptApp;
}

export interface StarterPromptCategory {
  id: string;
  label: string;
  icon?: ReactNode;
}

export interface StarterPromptsLabels {
  all: string;
  shuffle: string;
  emptyTitle: string;
  emptyDescription: string;
  send: string;
  stop: string;
  retry: string;
  messageLabel: string;
  usesApp: string;
  showingNew: string;
  added: string;
  sending: string;
  sentSimulated: string;
  sent: string;
  stopped: string;
  sendFailed: string;
}

export const DEFAULT_LABELS: StarterPromptsLabels = {
  all: "All",
  shuffle: "Shuffle",
  emptyTitle: "No starters yet",
  emptyDescription: "Write your own below.",
  send: "Send message",
  stop: "Stop sending",
  retry: "Retry",
  messageLabel: "Message {model}",
  usesApp: "Uses {app}",
  showingNew: "Showing {count} new starters.",
  added: 'Added "{title}" to the message. Edit it or press Enter to send.',
  sending: "Sending to {model}",
  sentSimulated: "Sent. Simulated, nothing was sent.",
  sent: "Sent.",
  stopped: "Stopped. Your message is still here.",
  sendFailed: "Couldn't send. Try again.",
};

export const APP_NAMES: Record<StarterPromptApp, string> = {
  gmail: "Gmail",
  github: "GitHub",
  notion: "Notion",
  linear: "Linear",
  calendar: "Google Calendar",
};

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}
