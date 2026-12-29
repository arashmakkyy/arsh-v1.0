import type { ReactNode } from "react";
export type ProviderHealth = "operational" | "degraded" | "outage";
export type IncidentStage = "investigating" | "identified" | "monitoring" | "resolved";
export interface ProviderDay { date: string; uptime: number | null; status?: ProviderHealth | "nodata"; note?: string }
export interface IncidentUpdate { stage: IncidentStage; at: Date | number | string; message: string }
export interface ProviderIncident { id: string; title: string; updates: IncidentUpdate[]; url?: string }
export interface ProviderStatusItem { id: string; name: string; mark?: ReactNode; detail?: string; status: ProviderHealth; latencyMs?: number | null; days?: ProviderDay[]; incident?: ProviderIncident }
export interface ProviderStatusLabels { provider: string; status: string; p50: string; last30: string; refreshIn: string; retryIn: string; checking: string; refreshNow: string; statusPage: string; started: string; updated: string; resolved: string; operational: string; degraded: string; outage: string; allOperational: string; today: string; noData: string; noIncidents: string; showIncident: string; hideIncident: string }
export const DEFAULT_LABELS: ProviderStatusLabels = { provider:"Provider", status:"Status", p50:"p50", last30:"Last 30 days", refreshIn:"Refresh in", retryIn:"Retry in", checking:"Checking", refreshNow:"Refresh now", statusPage:"Status page", started:"Started", updated:"Updated", resolved:"Resolved", operational:"Operational", degraded:"Degraded", outage:"Outage", allOperational:"All systems operational", today:"Today", noData:"No data", noIncidents:"No incidents", showIncident:"Show incident", hideIncident:"Hide incident" };
