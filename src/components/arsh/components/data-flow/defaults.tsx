import { AppWindow, LayoutDashboard, Warehouse } from "lucide-react";
import { SlackLogo, StripeLogo, SupabaseLogo } from "../../lib/brand-icons";
import type { DataFlowCore, DataFlowDestination, DataFlowNode } from "./types";

export const DEFAULT_SOURCES: DataFlowNode[] = [
  {
    id: "app",
    label: "App",
    meta: "Web and iOS",
    detail: "Clicks and sessions as they happen",
    icon: <AppWindow size={16} strokeWidth={1.5} aria-hidden="true" />,
  },
  {
    id: "database",
    label: "Database",
    meta: "Supabase",
    detail: "Row changes through change data capture",
    icon: <SupabaseLogo size={16} />,
  },
  {
    id: "events",
    label: "Events",
    meta: "Stripe webhooks",
    detail: "Payments, refunds and disputes",
    icon: <StripeLogo size={16} />,
  },
];

export const DEFAULT_DESTINATIONS: DataFlowDestination[] = [
  {
    id: "warehouse",
    label: "Warehouse",
    meta: "Every record",
    detail: "Stored in full for analysis",
    icon: <Warehouse size={16} strokeWidth={1.5} aria-hidden="true" />,
  },
  {
    id: "dashboard",
    label: "Dashboard",
    meta: "Live metrics",
    detail: "Rolled up into metrics each minute",
    icon: <LayoutDashboard size={16} strokeWidth={1.5} aria-hidden="true" />,
  },
  {
    id: "alerts",
    label: "Alerts",
    meta: "Slack",
    detail: "Only unusual records reach #data-alerts",
    icon: <SlackLogo size={16} />,
    share: 0.34,
  },
];

export const DEFAULT_CORE: Required<DataFlowCore> = {
  label: "Transform",
  detail: "Validates, dedupes and enriches each record",
  countLabel: "processed",
  countStart: 12480,
};
