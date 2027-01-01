import type { ReactNode } from "react";

export interface WebhookEvent {
  type: string;
  payload: unknown;
}

export interface WebhookTestRequest {
  url: string;
  event: string;
  body: string;
  headers: Record<string, string>;
  timestamp: number;
  signature: string;
}

export interface WebhookTestResponse {
  status: number;
  durationMs: number;
  headers?: Record<string, string>;
  body?: string;
  error?: string;
  timedOut?: boolean;
}

export interface WebhookDelivery {
  id: string;
  event: string;
  time: string;
  request: WebhookTestRequest;
  response: WebhookTestResponse;
}

export interface WebhookTesterLabels {
  title: string;
  subtitle: string;
  testMode: string;
  endpoint: string;
  event: string;
  secret: string;
  revealSecret: string;
  hideSecret: string;
  copySecret: string;
  hidden: string;
  payloadFor: string;
  validJson: string;
  invalidJson: string;
  bytes: string;
  format: string;
  toSend: string;
  fixPayload: string;
  fixEndpoint: string;
  send: string;
  sending: string;
  signed: string;
  sent: string;
  waiting: string;
  body: string;
  headers: string;
  request: string;
  copyBody: string;
  copyHeaders: string;
  copyRequest: string;
  recentDeliveries: string;
  failed: string;
  retry: string;
  retryDelivery: string;
  timeout: string;
  timedOut: string;
  serverError: string;
  ok: string;
  noResponseBody: string;
  noResponseHeaders: string;
  simulated: string;
}

export const DEFAULT_LABELS: WebhookTesterLabels = {
  title: "Webhook tester",
  subtitle: "{source} events",
  testMode: "Test mode",
  endpoint: "Endpoint",
  event: "Event",
  secret: "Secret",
  revealSecret: "Reveal signing secret",
  hideSecret: "Hide signing secret",
  copySecret: "Copy signing secret",
  hidden: "Hidden",
  payloadFor: "Payload for {event}",
  validJson: "Valid JSON",
  invalidJson: "Invalid JSON",
  bytes: "{count} bytes",
  format: "Format",
  toSend: "to send",
  fixPayload: "Fix the payload to send",
  fixEndpoint: "Enter an https endpoint to send",
  send: "Send test event",
  sending: "Sending…",
  signed: "Signed",
  sent: "Sent",
  waiting: "Waiting",
  body: "Body",
  headers: "Headers",
  request: "Request",
  copyBody: "Copy body",
  copyHeaders: "Copy headers",
  copyRequest: "Copy request",
  recentDeliveries: "Recent deliveries",
  failed: "{count} failed",
  retry: "Retry",
  retryDelivery: "Retry {event} delivery",
  timeout: "Timeout",
  timedOut: "Timed out",
  serverError: "Server error",
  ok: "OK",
  noResponseBody: "No response after 10 s. Return a 2xx before doing slow work.",
  noResponseHeaders: "No response, so no headers.",
  simulated: "Simulated, nothing was sent.",
};

export interface WebhookTesterProps {
  defaultEndpoint?: string;
  onEndpointChange?: (url: string) => void;
  events?: WebhookEvent[];
  defaultEvent?: string;
  secret?: string;
  defaultDeliveries?: WebhookDelivery[];
  onSend?: (request: WebhookTestRequest, signal: AbortSignal) => Promise<WebhookTestResponse>;
  onRetry?: (delivery: WebhookDelivery, signal: AbortSignal) => Promise<WebhookTestResponse>;
  source?: { name: string; mark: ReactNode };
  signatureHeader?: string;
  autoPlay?: boolean;
  labels?: Partial<WebhookTesterLabels>;
  className?: string;
}
