import { CircleUserRound, Database, Globe, Mail, Package, ShoppingCart } from "lucide-react";
import { StripeLogo } from "../../lib/brand-icons";
import type { TraceService } from "./types";

const ICON = "size-[14px]";

export const DEFAULT_SERVICES: TraceService[] = [
  { id: "gateway", label: "Gateway", icon: <Globe className={ICON} />, detail: "Edge gateway, receives the request" },
  { id: "auth", label: "Auth", icon: <CircleUserRound className={ICON} /> },
  { id: "checkout", label: "Checkout", icon: <ShoppingCart className={ICON} /> },
  { id: "inventory", label: "Inventory", icon: <Package className={ICON} /> },
  { id: "postgres", label: "Postgres", icon: <Database className={ICON} /> },
  { id: "payments", label: "Payments", icon: <StripeLogo size={14} />, detail: "Charges the card with Stripe" },
  { id: "email", label: "Email", icon: <Mail className={ICON} />, detail: "Receipt email, fails with 503" },
];
