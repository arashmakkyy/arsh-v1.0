export interface WebhookDelivery {
  id: string;
  event: string;
  status: number;
  latencyLabel: string;
  timeLabel: string;
  attempt: number;
  test?: boolean;
  resolved?: boolean;
  responseBody: string;
  payload: Record<string, unknown>;
}

export interface WebhookEndpoint {
  id: string;
  name: string;
  host: string;
  path: string;
  events: string[];
  addedBy: string;
  addedOn: string;
  secretMasked: string;
  apiVersion: string;
  /** Events per half hour over the last 24 hours (48 buckets). */
  volume: number[];
  /** Failed events per half hour, aligned with `volume`. */
  volumeFailed: number[];
  deliveries: WebhookDelivery[];
}

export interface WebhookEventOption {
  value: string;
  description: string;
}

export interface WebhooksLabels {
  title: string;
  subtitle: string;
  endpoints: string;
  addEndpoint: string;
  newEndpoint: string;
  endpointAdded: string;
  failing: string;
  healthy: string;
  noEvents: string;
  delivered: string;
  noEventsYet: string;
  addedBy: string;
  events: string;
  allDelivered: string;
  recentDeliveries: string;
  retry: string;
  sending: string;
  resolved: string;
  attempt: string;
  test: string;
  response: string;
  payload: string;
  headers: string;
  copy: string;
  copied: string;
  copyFailed: string;
  endpointUrl: string;
  description: string;
  optional: string;
  eventsToSend: string;
  cancel: string;
  done: string;
  signingSecret: string;
  secretNote: string;
  noDeliveriesYet: string;
  sendTestEvent: string;
  inspectorHint: string;
}

export const defaultLabels: WebhooksLabels = {
  title: "Webhooks",
  subtitle: "Failed deliveries retry automatically for three days.",
  endpoints: "endpoints",
  addEndpoint: "Add endpoint",
  newEndpoint: "New endpoint",
  endpointAdded: "Endpoint added",
  failing: "failing",
  healthy: "Healthy",
  noEvents: "No events",
  delivered: "delivered",
  noEventsYet: "No events yet",
  addedBy: "Added by",
  events: "events",
  allDelivered: "all delivered",
  recentDeliveries: "Recent deliveries",
  retry: "Retry",
  sending: "Sending",
  resolved: "Resolved",
  attempt: "Attempt",
  test: "Test",
  response: "Response",
  payload: "Payload",
  headers: "Headers",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Failed",
  endpointUrl: "Endpoint URL",
  description: "Description",
  optional: "Optional",
  eventsToSend: "Events to send",
  cancel: "Cancel",
  done: "Done",
  signingSecret: "Signing secret",
  secretNote:
    "Shown once. Use it to check the signature header on every request. You can roll it later, but you cannot view it again.",
  noDeliveriesYet: "No deliveries yet",
  sendTestEvent: "Send test event",
  inspectorHint: "The request body and headers of each delivery show up here.",
};

export interface WebhooksProps {
  initialEndpoints?: WebhookEndpoint[];
  eventOptions?: WebhookEventOption[];
  labels?: Partial<WebhooksLabels>;
  currentUser?: string;
  todayLabel?: string;
  /** Return the one-time signing secret for a newly added endpoint. */
  generateSecret?: () => string;
  onAddEndpoint?: (endpoint: WebhookEndpoint) => void;
  onRetryDelivery?: (endpoint: WebhookEndpoint, delivery: WebhookDelivery) => void;
  onSendTestEvent?: (endpoint: WebhookEndpoint) => void;
  className?: string;
}
