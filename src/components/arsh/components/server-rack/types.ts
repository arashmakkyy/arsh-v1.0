import type { CSSProperties } from "react";

export type ServerRackUnitKind = "server" | "switch" | "storage";
export type ServerRackUnitStatus = "healthy" | "error";
export type ServerRackLiveStatus = ServerRackUnitStatus | "restarting";

export interface ServerRackUnit {
  id: string;
  name: string;
  role?: string;
  kind?: ServerRackUnitKind;
  size?: 1 | 2;
  /** Typical CPU load, 0 to 1. */
  load?: number;
  /** Typical memory use, 0 to 1. */
  memory?: number;
  /** Typical network throughput in Gb/s. */
  network?: number;
  status?: ServerRackUnitStatus;
  issue?: string;
  uptimeDays?: number;
}

export interface ServerRackLabels {
  healthy?: (healthy: number, total: number) => string;
  allHealthy?: (total: number) => string;
  powerDraw?: string;
  hint?: string;
  fault?: string;
  boot?: string;
  booting?: string;
  restarting?: string;
  backOnline?: string;
  powerCycle?: string;
  cpu?: string;
  memory?: string;
  network?: string;
  uptime?: (days: number) => string;
  upSeconds?: (seconds: number) => string;
  unitsIn?: (title: string) => string;
  liveMetrics?: (name: string) => string;
  powerCycleUnit?: (name: string) => string;
  statusWord?: (status: ServerRackLiveStatus) => string;
}

export interface RackGeom {
  /** Rack well width in px. */
  w: number;
  /** Height of 1U in px. */
  u: number;
  /** u / 42 scale factor for faceplate details. */
  k: number;
  compact: boolean;
  /** Drawer travel in px when open. */
  travel: number;
}

export type RequiredLabels = Required<ServerRackLabels>;

export interface ServerRackProps {
  units?: ServerRackUnit[];
  title?: string;
  location?: string;
  openId?: string | null;
  defaultOpenId?: string | null;
  onOpenChange?: (id: string | null) => void;
  onPowerCycle?: (unit: ServerRackUnit) => void;
  onStatusChange?: (id: string, status: ServerRackLiveStatus) => void;
  restartDuration?: number;
  speed?: number;
  paused?: boolean;
  accent?: string;
  label?: string;
  labels?: ServerRackLabels;
  className?: string;
  style?: CSSProperties;
}

export const SERVER_RACK_UNITS: ServerRackUnit[] = [
  { id: "tor-01", name: "tor-01", role: "Top of rack switch", kind: "switch", load: 0.38, memory: 0.31, network: 18, uptimeDays: 214 },
  { id: "web-01", name: "web-01", role: "Web frontend", load: 0.42, memory: 0.54, network: 2.2, uptimeDays: 46 },
  { id: "web-02", name: "web-02", role: "Web frontend", load: 0.46, memory: 0.56, network: 2.4, uptimeDays: 46 },
  {
    id: "api-03",
    name: "api-03",
    role: "API server",
    load: 0.58,
    memory: 0.62,
    network: 1.9,
    status: "error",
    issue: "Health check failing, 5xx rate at 38%",
    uptimeDays: 12,
  },
  { id: "db-01", name: "db-01", role: "Postgres primary", size: 2, load: 0.66, memory: 0.78, network: 3.9, uptimeDays: 118 },
  { id: "db-02", name: "db-02", role: "Postgres replica", size: 2, load: 0.3, memory: 0.74, network: 2.2, uptimeDays: 118 },
  { id: "cache-01", name: "cache-01", role: "Redis cache", load: 0.23, memory: 0.83, network: 4.6, uptimeDays: 63 },
  { id: "nas-01", name: "nas-01", role: "Backup storage", kind: "storage", size: 2, load: 0.14, memory: 0.41, network: 1.1, uptimeDays: 301 },
];

export const defaultLabels: Required<ServerRackLabels> = {
  healthy: (healthy, total) => `${healthy} of ${total} healthy`,
  allHealthy: (total) => `All ${total} healthy`,
  powerDraw: "Power draw",
  hint: "Select or drag a server to inspect it.",
  fault: "Fault",
  boot: "Boot",
  booting: "Booting",
  restarting: "Restarting",
  backOnline: "Back online",
  powerCycle: "Power cycle",
  cpu: "CPU",
  memory: "Memory",
  network: "Network",
  uptime: (days) => `Up ${days} days`,
  upSeconds: (seconds) => `Up ${seconds} s`,
  unitsIn: (title) => `Units in ${title}`,
  liveMetrics: (name) => `${name} live metrics`,
  powerCycleUnit: (name) => `Power cycle ${name}`,
  statusWord: (status) => (status === "error" ? "fault" : status),
};
