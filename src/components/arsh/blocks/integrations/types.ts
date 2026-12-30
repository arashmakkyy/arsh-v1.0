import type { ReactNode } from "react";

export type IntegrationCategory = "Communication" | "Storage" | "Analytics";
export type SyncFrequency = "real-time" | "15-minutes" | "hourly" | "daily";
export type IntegrationFilter = "all" | "connected" | IntegrationCategory;

export interface IntegrationScope {
  icon: "read" | "write" | "sync";
  text: string;
}

export interface Integration {
  id: string;
  name: string;
  category: IntegrationCategory;
  description: string;
  logo: ReactNode;
  scopes: IntegrationScope[];
  connected?: boolean;
  connectedBy?: string;
  connectedOn?: string;
  /** Avatar orb hues (OKLCH) for the person who connected it. */
  orb?: { base: string; pool: string; rim: string; anatomy?: "deep-pool" };
  sync?: SyncFrequency;
}

export interface IntegrationsLabels {
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  searchLabel: string;
  clearSearch: string;
  all: string;
  connected: string;
  connect: string;
  configure: string;
  notConnectedYet: string;
  access: string;
  canAccess: (name: string) => string;
  willAccess: (name: string) => string;
  connectedBy: (person: string, date: string) => string;
  syncFrequency: string;
  holdToDisconnect: string;
  holdHint: string;
  disconnectNote: (name: string) => string;
  close: string;
  noMatch: (query: string) => string;
  noMatchHint: string;
  statusIdle: string;
  statusResults: (count: number, query: string) => string;
  statusFilter: (count: number, filter: string) => string;
  statusConnected: (name: string) => string;
  statusDisconnected: (name: string) => string;
}

export const DEFAULT_LABELS: IntegrationsLabels = {
  title: "Integrations",
  subtitle: "Manage workspace connections",
  searchPlaceholder: "Search integrations",
  searchLabel: "Search integrations",
  clearSearch: "Clear search",
  all: "All",
  connected: "Connected",
  connect: "Connect",
  configure: "Configure",
  notConnectedYet: "Not connected yet",
  access: "Access",
  canAccess: (name) => `${name} can`,
  willAccess: (name) => `${name} will be able to`,
  connectedBy: (person, date) => `Connected by ${person} on ${date}`,
  syncFrequency: "Sync frequency",
  holdToDisconnect: "Hold to disconnect",
  holdHint: "Press and hold for 1.2 seconds to confirm. With a keyboard, hold Space or Enter.",
  disconnectNote: (name) => `Stops syncing and revokes ${name}’s access.`,
  close: "Close",
  noMatch: (query) => `No integrations match “${query}”`,
  noMatchHint: "Try a product name or a category such as storage.",
  statusIdle: "Choose a tool to see what it can access",
  statusResults: (count, query) => `${count} results for “${query}”`,
  statusFilter: (count, filter) =>
    filter === "connected"
      ? `Showing ${count} connected integrations`
      : `Showing ${count} ${filter.toLowerCase()} integrations`,
  statusConnected: (name) => `${name} connected`,
  statusDisconnected: (name) => `${name} disconnected`,
};

export interface IntegrationsProps {
  integrations?: Integration[];
  labels?: Partial<IntegrationsLabels>;
  /** Simulated connect latency in ms. */
  connectDelay?: number;
  onConnect?: (integration: Integration) => void;
  onDisconnect?: (integration: Integration) => void;
  onSyncChange?: (integration: Integration, sync: SyncFrequency) => void;
  className?: string;
}
