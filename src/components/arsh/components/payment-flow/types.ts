import type { CSSProperties, ReactNode } from "react";

export type PaymentFlowNodeId = "terminal" | "processor" | "network" | "issuer" | "merchant";

export interface PaymentFlowNode {
  label: string;
  /** Resting second line. The merchant always shows the balance instead. */
  meta?: string;
  /** Hover tag text. */
  detail?: string;
  /** SVG path data on a 24x24 viewBox, an image URL, or any ReactNode. */
  icon?: string | ReactNode;
  /** Paint color for path-data icons. */
  color?: string;
}

export interface PaymentFlowProps {
  nodes?: Partial<Record<PaymentFlowNodeId, PaymentFlowNode>>;
  amount?: number;
  fee?: number;
  balance?: number;
  currency?: string;
  locale?: string;
  authorizationMs?: number;
  labels?: {
    authorization?: string;
    settlement?: string;
    settlementTime?: string;
    approved?: string;
  };
  hideSteps?: boolean;
  speed?: number;
  paused?: boolean;
  accent?: string;
  label?: string;
  caption?: ReactNode;
  className?: string;
  style?: CSSProperties;
}
