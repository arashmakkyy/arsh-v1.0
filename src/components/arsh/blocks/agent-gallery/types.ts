import type { ReactNode } from "react";

export interface AgentApp {
  name: string;
  mark?: ReactNode;
  scope: string;
}

export interface AgentPreviewStep {
  mark?: ReactNode;
  label: string;
  text: string;
}

export interface AgentTemplate {
  id: string;
  name: string;
  job: string;
  category: string;
  apps: AgentApp[];
  model: { name: string; mark?: ReactNode };
  rating: number;
  installs: number;
  preview?: AgentPreviewStep[];
}

export interface AgentWorkspace {
  id: string;
  name: string;
  detail?: string;
}

export interface AgentGalleryLabels {
  searchPlaceholder: string;
  searchLabel: string;
  clearSearch: string;
  preview: string;
  install: string;
  open: string;
  openAgent: string;
  installed: string;
  sampleRun: string;
  back: string;
  installTo: string;
  stepOf: (step: number, total: number) => string;
  cancel: string;
  continue: string;
  allowAccessIn: (workspace: string) => string;
  allow: string;
  connecting: string;
  connectedOf: (done: number, total: number) => string;
  couldNotConnect: string;
  tryAgain: string;
  done: string;
  runsOn: string;
  connectsTo: (apps: string) => string;
  rated: (rating: number, installs: number) => string;
  noMatch: (category: string, query: string) => string;
  noMatchHint: string;
  showIn: (category: string) => string;
  agentsCount: (count: number, category: string) => string;
  noMatchCount: (category: string, query: string) => string;
  connectingApps: (apps: string) => string;
  installedIn: (agent: string, workspace: string, simulated: boolean) => string;
  installFailed: (agent: string, message: string) => string;
  liveConnected: (agent: string, apps: string) => string;
}

export const defaultLabels: AgentGalleryLabels = {
  searchPlaceholder: "Search agents or apps",
  searchLabel: "Search agents",
  clearSearch: "Clear search",
  preview: "Preview",
  install: "Install",
  open: "Open",
  openAgent: "Open agent",
  installed: "Installed",
  sampleRun: "Sample run",
  back: "Back",
  installTo: "Install to",
  stepOf: (s, t) => `Step ${s} of ${t}`,
  cancel: "Cancel",
  continue: "Continue",
  allowAccessIn: (w) => `Allow access in ${w}`,
  allow: "Allow",
  connecting: "Connecting",
  connectedOf: (d, t) => `${d} of ${t} connected`,
  couldNotConnect: "Could not connect",
  tryAgain: "Try again",
  done: "Done",
  runsOn: "Runs on",
  connectsTo: (a) => `Connects to ${a}.`,
  rated: (r, i) => `Rated ${r} out of 5, ${i.toLocaleString("en-US")} installs.`,
  noMatch: (c, q) => `No ${c} agents match \u201C${q}\u201D`,
  noMatchHint: "Try an app name, like Slack or GitHub.",
  showIn: (c) => `Show in ${c}`,
  agentsCount: (n, c) => `${n} ${c} agents`,
  noMatchCount: (c, q) => `0 ${c} agents match ${q}`,
  connectingApps: (a) => `Connecting ${a}`,
  installedIn: (a, w, sim) =>
    `${a} installed in ${w}.${sim ? " Simulated, nothing was connected." : ""}`,
  installFailed: (a, m) => `${a} could not be installed. ${m}`,
  liveConnected: (a, apps) =>
    `${a} is live and connected to ${apps}. Turn it off any time from its settings.`,
};

export function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export function formatInstalls(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : `${n}`;
}
