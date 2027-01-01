import type { WebhookDelivery, WebhookEndpoint, WebhookEventOption } from "./types";

export const sampleEventOptions: WebhookEventOption[] = [
  { value: "order.paid", description: "An order is paid in full" },
  { value: "order.refunded", description: "An order is refunded, fully or in part" },
  { value: "invoice.paid", description: "A subscription invoice is paid" },
  { value: "invoice.payment_failed", description: "A renewal charge is declined" },
  { value: "payout.paid", description: "A payout reaches your bank" },
  { value: "dispute.created", description: "A customer disputes a charge" },
];

function payload(
  id: string,
  type: string,
  created: number,
  apiVersion: string,
  object: Record<string, unknown>,
): Record<string, unknown> {
  return {
    id,
    type,
    created,
    api_version: apiVersion,
    livemode: true,
    data: { object },
  };
}

export const API_VERSION_CURRENT = ["2026", "08", "01"].join("-");
export const API_VERSION_PREVIOUS = ["2026", "05", "12"].join("-");

const OK_BODY = '{"received":true}';

function delivery(d: Partial<WebhookDelivery> & Pick<WebhookDelivery, "id" | "event" | "status" | "latencyLabel" | "timeLabel" | "payload">): WebhookDelivery {
  return { attempt: 1, responseBody: OK_BODY, ...d };
}

const ledgerDeliveries: WebhookDelivery[] = [
  delivery({
    id: "evt_h1JkxJ1dg1", event: "invoice.paid", status: 200, latencyLabel: "142 ms", timeLabel: "14:31:08",
    payload: payload("evt_h1JkxJ1dg1", "invoice.paid", 1790087468, API_VERSION_CURRENT, {
      id: "in_1Q8vRt2", object: "invoice", number: "FW-2026-1182", customer: "cus_R4bLw9",
      amount_paid: 48000, currency: "usd", status: "paid",
    }),
  }),
  delivery({
    id: "evt_GAYU3UijOD", event: "invoice.payment_failed", status: 500, latencyLabel: "2,318 ms", timeLabel: "14:12:44",
    responseBody: '{"error":"ledger_write_failed","message":"connection pool exhausted"}',
    payload: payload("evt_GAYU3UijOD", "invoice.payment_failed", 1790086364, API_VERSION_CURRENT, {
      id: "in_1Q8uXe7", object: "invoice", number: "FW-2026-1179", customer: "cus_P2mZr6",
      amount_due: 129900, currency: "usd", attempt_count: 2, next_payment_attempt: 1790265600,
    }),
  }),
  delivery({
    id: "evt_0wWBVyMYIJ", event: "payout.paid", status: 200, latencyLabel: "98 ms", timeLabel: "13:47:02",
    payload: payload("evt_0wWBVyMYIJ", "payout.paid", 1790084822, API_VERSION_CURRENT, {
      id: "po_1Q9aZt4", object: "payout", amount: 1845210, currency: "usd",
      arrival_date: 1790035200, destination: "ba_1PzR7c", status: "paid",
    }),
  }),
  delivery({
    id: "evt_uorQbbYsED", event: "invoice.paid", status: 504, latencyLabel: "30.0 s", timeLabel: "11:05:19",
    responseBody: "upstream request timeout",
    payload: payload("evt_uorQbbYsED", "invoice.paid", 1790075119, API_VERSION_CURRENT, {
      id: "in_1Q8pLk3", object: "invoice", number: "FW-2026-1164", customer: "cus_K9dQe2",
      amount_paid: 21900, currency: "usd", status: "paid",
    }),
  }),
  delivery({
    id: "evt_ugowmjPClV", event: "refund.created", status: 200, latencyLabel: "121 ms", timeLabel: "10:22:51",
    payload: payload("evt_ugowmjPClV", "refund.created", 1790072571, API_VERSION_CURRENT, {
      id: "re_1Q8nWb5", object: "refund", charge: "ch_3Q8mTz1", amount: 4800,
      currency: "usd", reason: "requested_by_customer", status: "succeeded",
    }),
  }),
  delivery({
    id: "evt_llGpfhwCPU", event: "invoice.paid", status: 500, latencyLabel: "1,904 ms", timeLabel: "09:14:36",
    responseBody: '{"error":"ledger_write_failed","message":"deadlock detected on ledger_entries"}',
    payload: payload("evt_llGpfhwCPU", "invoice.paid", 1790068476, API_VERSION_CURRENT, {
      id: "in_1Q8kFa9", object: "invoice", number: "FW-2026-1151", customer: "cus_H3vNp8",
      amount_paid: 9900, currency: "usd", status: "paid",
    }),
  }),
  delivery({
    id: "evt_tEV5aHXoUd", event: "invoice.paid", status: 200, latencyLabel: "133 ms", timeLabel: "08:59:10",
    payload: payload("evt_tEV5aHXoUd", "invoice.paid", 1790067550, API_VERSION_CURRENT, {
      id: "in_1Q8jRm0", object: "invoice", number: "FW-2026-1149", customer: "cus_B7xLc4",
      amount_paid: 36000, currency: "usd", status: "paid",
    }),
  }),
];

const fulfilmentDeliveries: WebhookDelivery[] = [
  delivery({
    id: "evt_GnKVCUeRi6", event: "order.paid", status: 200, latencyLabel: "87 ms", timeLabel: "14:30:52",
    payload: payload("evt_GnKVCUeRi6", "order.paid", 1790087452, API_VERSION_CURRENT, {
      id: "ord_7Qm2Ks", object: "order", customer: "cus_T7wQx1", amount_total: 21400,
      currency: "usd", items: 3, shipping: "standard",
    }),
  }),
  delivery({
    id: "evt_1vqueHwQy5", event: "customer.created", status: 200, latencyLabel: "64 ms", timeLabel: "14:30:49",
    payload: payload("evt_1vqueHwQy5", "customer.created", 1790087449, API_VERSION_CURRENT, {
      id: "cus_T7wQx1", object: "customer", name: "Priya Raman", email: "priya@lumenhaus.co", country: "US",
    }),
  }),
  delivery({
    id: "evt_BWN3fal1Ni", event: "order.paid", status: 200, latencyLabel: "112 ms", timeLabel: "14:26:13",
    payload: payload("evt_BWN3fal1Ni", "order.paid", 1790087173, API_VERSION_CURRENT, {
      id: "ord_7Qk8Hd", object: "order", customer: "cus_M2pRz5", amount_total: 5800,
      currency: "usd", items: 1, shipping: "express",
    }),
  }),
  delivery({
    id: "evt_KzVfYJ6LjD", event: "order.refunded", status: 200, latencyLabel: "95 ms", timeLabel: "14:02:37",
    payload: payload("evt_KzVfYJ6LjD", "order.refunded", 1790085757, API_VERSION_CURRENT, {
      id: "ord_7Qh4Wn", object: "order", customer: "cus_D8nVt3", amount_refunded: 5800,
      currency: "usd", reason: "damaged_in_transit",
    }),
  }),
  delivery({
    id: "evt_fZRTv5Oykp", event: "order.paid", status: 200, latencyLabel: "238 ms", timeLabel: "13:58:04",
    payload: payload("evt_fZRTv5Oykp", "order.paid", 1790085484, API_VERSION_CURRENT, {
      id: "ord_7Qg1Bc", object: "order", customer: "cus_F4kYs9", amount_total: 13250,
      currency: "usd", items: 2, shipping: "standard",
    }),
  }),
];

const opsDeliveries: WebhookDelivery[] = [
  delivery({
    id: "evt_mkNG5NHdfK", event: "dispute.created", status: 200, latencyLabel: "311 ms", timeLabel: "12:40:18",
    payload: payload("evt_mkNG5NHdfK", "dispute.created", 1790080818, API_VERSION_PREVIOUS, {
      id: "dp_1Q8tYh6", object: "dispute", charge: "ch_3Q7wPx2", amount: 8900,
      currency: "usd", reason: "product_not_received", status: "needs_response",
    }),
  }),
  delivery({
    id: "evt_dNf5shCvrS", event: "payout.failed", status: 200, latencyLabel: "276 ms", timeLabel: "07:12:55",
    payload: payload("evt_dNf5shCvrS", "payout.failed", 1790061175, API_VERSION_PREVIOUS, {
      id: "po_1Q8hVc2", object: "payout", amount: 212000, currency: "usd",
      failure_code: "account_closed", destination: "ba_1NcT3q",
    }),
  }),
];

const zeros = () => Array.from({ length: 48 }, () => 0);

export const sampleEndpoints: WebhookEndpoint[] = [
  {
    id: "ledger-sync",
    name: "Ledger sync",
    host: "ledger.fernway.example",
    path: "/v1/halden/events",
    events: ["invoice.paid", "invoice.payment_failed", "payout.paid", "refund.created"],
    addedBy: "Emma Collins",
    addedOn: "Mar 4, 2026",
    secretMasked: "whsec_••••7f3a",
    apiVersion: API_VERSION_CURRENT,
    volume: [16, 12, 12, 11, 9, 12, 10, 12, 8, 7, 6, 4, 4, 3, 1, 1, 1, 1, 2, 1, 2, 2, 1, 1, 1, 1, 2, 2, 1, 1, 1, 3, 3, 4, 5, 6, 7, 9, 8, 11, 13, 16, 14, 11, 12, 14, 11, 2],
    volumeFailed: zeros().map((_, i) => (i === 36 || i === 40 || i === 46 ? 1 : 0)),
    deliveries: ledgerDeliveries,
  },
  {
    id: "order-fulfilment",
    name: "Order fulfilment",
    host: "api.fernway.example",
    path: "/webhooks/halden",
    events: ["order.paid", "order.refunded", "customer.created"],
    addedBy: "Marcus Johnson",
    addedOn: "Jan 18, 2026",
    secretMasked: "whsec_••••c21e",
    apiVersion: API_VERSION_CURRENT,
    volume: [42, 39, 38, 36, 37, 28, 31, 26, 18, 15, 15, 15, 11, 7, 4, 3, 4, 4, 4, 4, 4, 3, 3, 4, 4, 3, 4, 4, 3, 3, 4, 5, 11, 11, 18, 20, 18, 20, 31, 27, 34, 25, 37, 26, 26, 32, 29, 4],
    volumeFailed: zeros(),
    deliveries: fulfilmentDeliveries,
  },
  {
    id: "ops-alerts",
    name: "Ops alerts",
    host: "hooks.fernway.example",
    path: "/ops/halden",
    events: ["dispute.created", "payout.failed"],
    addedBy: "Ava Mitchell",
    addedOn: "Jun 9, 2026",
    secretMasked: "whsec_••••90bd",
    apiVersion: API_VERSION_PREVIOUS,
    volume: zeros().map((_, i) => (i === 4 || i === 17 || i === 32 ? 1 : i === 43 ? 2 : 0)),
    volumeFailed: zeros(),
    deliveries: opsDeliveries,
  },
];

export function endpointStats(endpoint: WebhookEndpoint) {
  const total = endpoint.volume.reduce((a, b) => a + b, 0);
  const failed = endpoint.volumeFailed.reduce((a, b) => a + b, 0);
  const rate = total === 0 ? null : Math.floor(((total - failed) / total) * 1000) / 10;
  return { total, failed, rate };
}

export const STATUS_TEXT: Record<number, string> = {
  200: "OK",
  500: "Internal Server Error",
  504: "Gateway Timeout",
};
