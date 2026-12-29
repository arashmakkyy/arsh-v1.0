import type { CSSProperties, ReactNode } from "react";

export interface TraceSpan {
  id: string;
  name: string;
  service: string;
  parent?: string;
  /** Start offset within the trace, in milliseconds. */
  start: number;
  /** Span length, in milliseconds. */
  duration: number;
  /** True for a generic error badge, or short badge text such as "503". */
  error?: boolean | string;
  /** Marks the span to highlight once the trace settles. */
  slow?: boolean;
}

export interface TraceService {
  id: string;
  label: string;
  /**
   * SVG path data on a 24 by 24 viewBox painted in `color`, an image URL
   * for a full-color logo, or any ReactNode.
   */
  icon?: string | ReactNode;
  color?: string;
  /** Replaces the hover tag text for this service. */
  detail?: string;
}

export interface ObservabilityTraceLabels {
  slow?: string;
  error?: string;
  spans?: string;
  services?: string;
}

export interface ObservabilityTraceProps {
  spans?: TraceSpan[];
  services?: TraceService[];
  /** Name of the traced request in the header. Defaults to the root span. */
  title?: string;
  labels?: ObservabilityTraceLabels;
  /** Multiplies the pace. At 1 the trace builds in about 4.6 seconds. */
  speed?: number;
  paused?: boolean;
  /** Playhead, running span, packet and slow-span color. */
  accent?: string;
  hideMap?: boolean;
  /** Accessible description of the diagram. */
  label?: string;
  caption?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export interface ResolvedLabels {
  slow: string;
  error: string;
  spans: string;
  services: string;
}

export const DEFAULT_LABELS: ResolvedLabels = {
  slow: "Slow",
  error: "Error",
  spans: "spans",
  services: "services",
};

export const DEFAULT_SPANS: TraceSpan[] = [
  { id: "root", name: "GET /checkout", service: "gateway", start: 0, duration: 842 },
  { id: "auth", name: "auth.verify", service: "auth", parent: "root", start: 14, duration: 46 },
  { id: "order", name: "checkout.create", service: "checkout", parent: "root", start: 68, duration: 762 },
  { id: "reserve", name: "inventory.reserve", service: "inventory", parent: "order", start: 82, duration: 108 },
  { id: "stock", name: "SELECT stock", service: "postgres", parent: "reserve", start: 96, duration: 64 },
  { id: "charge", name: "payments.charge", service: "payments", parent: "order", start: 202, duration: 520, slow: true },
  { id: "email", name: "email.send", service: "email", parent: "order", start: 736, duration: 78, error: "503" },
];
