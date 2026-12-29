import type { CSSProperties, ReactNode } from "react";

export interface VectorDocument {
  title: string;
  topic: number;
  source?: { name: string; icon?: string | ReactNode; color?: string };
  x?: number;
  y?: number;
}
export interface VectorTopic { name: string; color?: string }
export interface VectorSearchLabels {
  embed?: string; index?: string; query?: string; rank?: string;
  embedded?: string; links?: string; hops?: string; embedding?: string;
  queryHeading?: string; results?: string; queryChip?: string;
}
export interface VectorSearchProps {
  documents?: VectorDocument[];
  topics?: VectorTopic[];
  query?: string;
  queryAt?: { x: number; y: number };
  k?: number;
  dimensions?: number;
  labels?: VectorSearchLabels;
  speed?: number;
  paused?: boolean;
  controls?: boolean;
  accent?: string;
  label?: string;
  caption?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export const sampleTopics: VectorTopic[] = [
  { name: "Billing" }, { name: "Access" }, { name: "Deploys" },
];
const gh = { name: "GitHub" };
export const sampleDocuments: VectorDocument[] = [
  { title: "How proration works", topic: 0, source: { name: "Stripe" } },
  { title: "Update a card on file", topic: 0, source: { name: "Stripe" } },
  { title: "Download invoices", topic: 0, source: { name: "Stripe" } },
  { title: "Refund a charge", topic: 0, source: { name: "Stripe" } },
  { title: "Change your plan", topic: 0, source: { name: "Stripe" } },
  { title: "Retry a failed payment", topic: 0, source: { name: "Stripe" } },
  { title: "Rotate an API key", topic: 1, source: gh, x: 0.36, y: -0.30 },
  { title: "Scope API tokens", topic: 1, source: gh, x: 0.57, y: -0.41 },
  { title: "Revoke a session", topic: 1, source: { name: "Slack" }, x: 0.22, y: -0.08 },
  { title: "Require two-factor", topic: 1, source: { name: "Okta" }, x: 0.78, y: -0.10 },
  { title: "Set up SSO with Okta", topic: 1, source: { name: "Okta" }, x: 0.36, y: 0.08 },
  { title: "Export audit logs", topic: 1, source: gh, x: 0.82, y: -0.52 },
  { title: "Add a custom domain", topic: 2, source: { name: "Vercel" } },
  { title: "Roll back a deploy", topic: 2, source: { name: "Vercel" } },
  { title: "Deploy hooks", topic: 2, source: gh },
  { title: "Preview environments", topic: 2, source: { name: "Vercel" } },
  { title: "Environment variables", topic: 2, source: { name: "Vercel" } },
  { title: "Clear the build cache", topic: 2, source: { name: "Vercel" } },
];
export const STATUS = [
  "Each document becomes a vector, a point placed by meaning",
  "Close points share a topic, and the index links them",
  "The query is embedded into the same space",
  "The 3 closest points are the best matches",
];
