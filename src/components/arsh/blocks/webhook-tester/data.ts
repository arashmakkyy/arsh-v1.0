import type { WebhookDelivery, WebhookEvent } from "./types";

export const SAMPLE_SECRET = "whsec_9vXc2Lq8RkT4mN7bP1sZ";
export const SAMPLE_ENDPOINT = "https://api.northwind.dev/webhooks/stripe";

const evt = (id: string, type: string, object: Record<string, unknown>) => ({
  id,
  type,
  created: 1793111528,
  livemode: false,
  data: { object },
});

export const SAMPLE_EVENTS: WebhookEvent[] = [
  {
    type: "invoice.paid",
    payload: evt("evt_1QhT8sKZ3v2Lw9Xc", "invoice.paid", {
      id: "in_1QhT8rKZ3v2Lw9Xc",
      customer: "cus_RkN4b7TzqP1m",
      amount_paid: 4900,
      currency: "usd",
      status: "paid",
      hosted_invoice_url: null,
    }),
  },
  {
    type: "customer.created",
    payload: evt("evt_1QhT2aKZ3v2Lw4Rn", "customer.created", {
      id: "cus_RkN4b7TzqP1m",
      email: "maya.okafor@lumen.studio",
      name: "Maya Okafor",
      currency: "usd",
      delinquent: false,
    }),
  },
  {
    type: "customer.subscription.updated",
    payload: evt("evt_1QhSz4KZ3v2Lw8Jd", "customer.subscription.updated", {
      id: "sub_1QhSz3KZ3v2Lw8Jd",
      customer: "cus_RkN4b7TzqP1m",
      status: "active",
      plan: "team_annual",
      quantity: 12,
      cancel_at_period_end: false,
    }),
  },
  {
    type: "checkout.session.completed",
    payload: evt("evt_1QhSq9KZ3v2Lw1Te", "checkout.session.completed", {
      id: "cs_test_a1Kq8ZpR2vN7",
      customer: "cus_RkN4b7TzqP1m",
      amount_total: 58800,
      currency: "usd",
      payment_status: "paid",
      mode: "subscription",
    }),
  },
  {
    type: "payment_intent.payment_failed",
    payload: evt("evt_1QhSk2KZ3v2Lw6Wb", "payment_intent.payment_failed", {
      id: "pi_3QhSk1KZ3v2Lw6Wb",
      amount: 4900,
      currency: "usd",
      last_payment_error: { code: "card_declined", decline_code: "insufficient_funds" },
    }),
  },
];

export function payloadText(event: WebhookEvent): string {
  return typeof event.payload === "string"
    ? event.payload
    : JSON.stringify(event.payload, null, 2);
}

const OK_BODY = '{\n  "received": true\n}';
const ERROR_BODY = '{\n  "error": "Cannot read properties of undefined (reading \'plan\')"\n}';

function delivery(
  id: string,
  eventType: string,
  time: string,
  timestamp: number,
  signature: string,
  status: number,
  durationMs: number,
  requestId: string,
  extra: Partial<WebhookDelivery["response"]> = {},
): WebhookDelivery {
  const event = SAMPLE_EVENTS.find((e) => e.type === eventType) ?? SAMPLE_EVENTS[0]!;
  const body = payloadText(event);
  const responseBody = status === 0 ? undefined : status >= 400 ? ERROR_BODY : OK_BODY;
  return {
    id,
    event: eventType,
    time,
    request: {
      url: SAMPLE_ENDPOINT,
      event: eventType,
      body,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "content-length": String(new TextEncoder().encode(body).length),
        "user-agent": "Stripe/1.0 (+https://stripe.com/docs/webhooks)",
        "stripe-signature": `t=${timestamp},v1=${signature}`,
      },
      timestamp,
      signature,
    },
    response: {
      status,
      durationMs,
      body: responseBody,
      headers:
        status === 0
          ? undefined
          : {
              "content-type": "application/json; charset=utf-8",
              "content-length": String(new TextEncoder().encode(responseBody ?? "").length),
              date: `Tue, 27 Oct 2026 ${time} GMT`,
              server: "Vercel",
              "x-request-id": requestId,
              "x-vercel-id": `fra1::iad1::${requestId.slice(4, 8).toLowerCase()}-${timestamp}000`,
              ...(status >= 500 ? { "x-vercel-error": "FUNCTION_INVOCATION_FAILED" } : {}),
            },
      ...extra,
    },
  };
}

export const SAMPLE_DELIVERIES: WebhookDelivery[] = [
  delivery("d1", "invoice.paid", "14:28:06", 1793111286,
    "9c2e4a71b8d305f6a1c94e27b5d6083f2a91c4e6b708d3f5a2c8194e6b0d7f3a5", 200, 184, "req_8Kd2mPq4Xw"),
  delivery("d2", "customer.subscription.updated", "14:11:42", 1793110302,
    "b8f6600e8062981218280c8aa0347c3ae00a84eed0d65ca8088e2c7c307e6006", 500, 1200, "req_3Hd7pLm2Qa"),
  delivery("d3", "customer.created", "13:57:19", 1793109439,
    "41d7b09e3c5a82f61d94e0b738c2a5f690d1e84b3c6a2095f7d8e1b4c6039a2d", 200, 96, "req_5Tn8wQe1Zb"),
  delivery("d4", "payment_intent.payment_failed", "13:40:03", 1793108403,
    "e05a193c7b42d86f0a3c5e91b274d608f3a9c1e5b706d2f48a3c9e0b1d5f6274", 0, 10000, "req_9Qa4xNv7Hs",
    { timedOut: true, error: "Timed out" }),
  delivery("d5", "checkout.session.completed", "13:22:51", 1793107371,
    "7b3f0d92a6c81e45f209b3d7a5c6081e94f2b0d3a7c5e8196f4b2d0a8c3e5f71", 200, 212, "req_2Wm6yRt8Kp"),
];

export async function signPayload(secret: string, timestamp: number, body: string): Promise<string> {
  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const digest = await crypto.subtle.sign(
      "HMAC",
      key,
      new TextEncoder().encode(`${timestamp}.${body}`),
    );
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    return "0".repeat(64);
  }
}

export function validEndpoint(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" ||
      (parsed.protocol === "http:" && ["localhost", "127.0.0.1"].includes(parsed.hostname))
    );
  } catch {
    return false;
  }
}

