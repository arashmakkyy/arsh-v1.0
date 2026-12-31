export type McpTransport = "remote" | "local";
export type McpStatus = "connected" | "needs-auth" | "error" | "connecting";
export type McpPermission = "ask" | "allow-reads";
export type McpAccess = "read" | "write";

export interface McpTool {
  id: string;
  name: string;
  access: McpAccess;
  tokens: number;
  enabled: boolean;
}

export interface McpServer {
  id: string;
  name: string;
  brand?: string;
  transport: McpTransport;
  endpoint?: string;
  status: McpStatus;
  error?: string;
  permission?: McpPermission;
  scopes?: string[];
  tools: McpTool[];
}

export interface McpDirectoryEntry {
  id: string;
  name: string;
  brand?: string;
  description: string;
  transport: McpTransport;
  endpoint?: string;
  auth: "oauth" | "none";
  scopes?: string[];
  tools: McpTool[];
}

export interface McpConnectRequest {
  kind: "directory" | "url" | "reconnect" | "retry";
  serverId: string;
  name: string;
  transport: McpTransport;
  endpoint?: string;
}

export interface McpServersProps {
  servers?: McpServer[];
  directory?: McpDirectoryEntry[];
  budget?: number;
  title?: string;
  clientName?: string;
  account?: { name: string; email: string; avatar?: string };
  onToggleTool?: (serverId: string, toolId: string, enabled: boolean) => void;
  onConnect?: (
    request: McpConnectRequest,
  ) => void | McpTool[] | Promise<void | McpTool[]>;
  onRemove?: (serverId: string) => void;
  onPermissionChange?: (serverId: string, permission: McpPermission) => void;
  className?: string;
}

export const formatTokens = (n: number): string =>
  n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`;

export const serverTokens = (s: McpServer): number =>
  s.status === "connected"
    ? s.tools.filter((t) => t.enabled).reduce((a, t) => a + t.tokens, 0)
    : 0;

export const serverToolsOn = (s: McpServer): number =>
  s.tools.filter((t) => t.enabled).length;
