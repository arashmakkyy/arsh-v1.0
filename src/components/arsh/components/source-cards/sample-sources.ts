import type { SourceCardsSource } from "./types";

export const SAMPLE_QUERY = "stripe webhook signature verification next.js route handler";
export const SAMPLE_QUESTION = "Why does my Stripe webhook fail signature verification in a Next.js route handler?";
export const EMPTY_QUESTION = "Where is the changelog for our internal billing-sync service?";
export const EMPTY_QUERY = "billing-sync service changelog";
export const SAMPLE_ERROR = "The search provider timed out after 8s.";

export const SAMPLE_SOURCES: SourceCardsSource[] = [
  {
    title: "Webhook signatures",
    url: "https://docs.stripe.com/webhooks/signature",
    site: "Stripe Docs",
    published: "Oct 9, 2026",
    snippet: "Stripe signs every webhook event it sends by including a signature in the Stripe-Signature header. Verify it with constructEvent, the raw request body and your endpoint's secret before you trust the payload.",
  },
  {
    title: "Request: text() method",
    url: "https://developer.mozilla.org/en-US/docs/Web/API/Request/text",
    site: "MDN Web Docs",
    published: "Sep 18, 2026",
    snippet: "The text() method of the Request interface reads the request body and returns it as a promise that resolves with a string. The body is always decoded using UTF-8.",
  },
  {
    title: "App Router errors",
    url: "https://github.com/stripe/stripe-node/issues/2241",
    site: "GitHub · stripe/stripe-node",
    published: "Oct 21, 2026",
    snippet: "The body had already been parsed with request.json(), so the string passed to constructEvent no longer matched the signed bytes. Switching to await request.text() fixed it on Next.js 16.",
  },
  {
    title: "Signature errors",
    url: "https://stackoverflow.com/questions/79184412/stripe-webhook-signature-verification-failed-nextjs",
    site: "Stack Overflow",
    published: "Oct 3, 2026",
    snippet: "Accepted answer: do not parse the body. Read it as text, pass the string and the stripe-signature header to constructEvent, and use the whsec_ secret for this endpoint, not your API key.",
  },
  {
    title: "Webhook handlers",
    url: "https://vercel.com/guides/stripe-webhooks-vercel-functions",
    site: "Vercel",
    published: "Aug 27, 2026",
    snippet: "Run the route on the Node.js runtime, read the raw body, verify the event and respond with a 2xx before doing slow work. Queue anything longer so the delivery never times out.",
  },
  {
    title: "HMAC",
    url: "https://en.wikipedia.org/wiki/HMAC",
    site: "Wikipedia",
    published: "Oct 12, 2026",
    snippet: "In cryptography, an HMAC is a specific type of message authentication code involving a cryptographic hash function and a secret cryptographic key. It verifies both the data integrity and the authenticity of a message.",
  },
  {
    title: "Receiving events",
    url: "https://docs.stripe.com/webhooks",
    site: "Stripe Docs",
    published: "Oct 9, 2026",
    snippet: "In live mode, Stripe retries undelivered events with exponential backoff for up to three days. Return a successful status code quickly, before any complex logic that could cause a timeout.",
  },
];
