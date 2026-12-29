import type { ReactNode } from "react";

export type ConnectorMarkId =
  | "slack"
  | "github"
  | "notion"
  | "google-drive"
  | "linear"
  | "jira"
  | "salesforce"
  | "hubspot";

export interface Connector {
  id: string;
  name: string;
  /** Status line shown while disconnected, e.g. "Search threads". */
  description: string;
  /** Built-in mark id, or your own 20px node. */
  mark: ConnectorMarkId | ReactNode;
  /** Workspace host shown in the authorize dialog, e.g. "northwind.slack.com". */
  host?: string;
  /** Account label shown once connected; defaults to `host`. */
  account?: string;
  /** Plain-language capabilities. `{assistant}` is replaced with `assistantName`. */
  scopes?: string[];
  /** First-sync size used by the simulation and the connected status line. */
  sync?: { count: number; noun: string };
  keywords?: string;
}

export interface ConnectResult {
  account?: string;
  scopes?: string[];
  synced?: number;
}

export interface ConnectReport {
  phase?: "authorizing" | "syncing";
  synced?: number;
}

export interface ConnectorSetupProps {
  connectors?: Connector[];
  connected?: string[];
  defaultConnected?: string[];
  onConnectedChange?: (ids: string[]) => void;
  connect?: (
    connector: Connector,
    ctx: { signal: AbortSignal; report: (update: ConnectReport) => void },
  ) => Promise<ConnectResult | void>;
  disconnect?: (connector: Connector, ctx: { signal: AbortSignal }) => Promise<void>;
  onConnect?: (connector: Connector, result: ConnectResult) => void;
  onDisconnect?: (connector: Connector) => void;
  assistantName?: string;
  title?: ReactNode;
  description?: ReactNode;
  searchable?: boolean;
  searchPlaceholder?: string;
  autoPlay?: boolean;
  footer?: ReactNode;
  className?: string;
}

export type RowPhase = "idle" | "authorizing" | "syncing" | "error" | "connected";

export interface RowState {
  phase: RowPhase;
  synced: number;
  error?: string;
  account?: string;
  scopes?: string[];
  syncedLabel?: string;
}
