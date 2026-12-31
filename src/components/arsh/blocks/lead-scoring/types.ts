import type { ReactNode } from "react";

export type LeadSort = "score" | "newest";
export type LeadCrmId = "hubspot" | "salesforce";
export type LeadCompanyMarkId = "vercel" | "ramp" | "linear" | "notion" | "retool" | "figma";
export type LeadSignalKind =
  | "pricing" | "team" | "hiring" | "email" | "demo" | "stack" | "docs" | "repo" | "security";

export interface LeadSignal { kind: LeadSignalKind; label: string }
export interface LeadFactor { id: string; label: string; value: number; weight: number }

export interface Lead {
  id: string;
  name: string;
  title: string;
  company: string;
  mark?: LeadCompanyMarkId | ReactNode;
  received: string;
  reason: string;
  signals?: LeadSignal[];
  breakdown?: LeadFactor[];
  score?: number;
  scoring?: boolean;
  pushedTo?: LeadCrmId[];
}

export interface LeadScoringProps {
  leads?: Lead[];
  title?: string;
  description?: ReactNode;
  sort?: LeadSort;
  defaultSort?: LeadSort;
  onSortChange?: (sort: LeadSort) => void;
  crms?: LeadCrmId[];
  onPush?: (lead: Lead, crm: LeadCrmId, signal: AbortSignal) => Promise<void>;
  onRescore?: () => void;
  autoPlay?: boolean;
  defaultExpandedId?: string | null;
  className?: string;
}

export const CRM_LABEL: Record<LeadCrmId, string> = { hubspot: "HubSpot", salesforce: "Salesforce" };

export function leadScore(lead: Lead): number {
  if (lead.score != null) return Math.round(lead.score);
  if (!lead.breakdown?.length) return 0;
  return Math.round(lead.breakdown.reduce((sum, f) => sum + f.value * f.weight, 0));
}

export function fitBand(score: number): string {
  return score >= 80 ? "strong fit" : score >= 60 ? "possible fit" : "weak fit";
}
