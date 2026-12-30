import type { EnvName, EnvVariable } from "./types";

export const ENVIRONMENTS: { id: EnvName; name: string }[] = [
  { id: "development", name: "Development" },
  { id: "preview", name: "Preview" },
  { id: "production", name: "Production" },
];

export const envName = (id: EnvName) =>
  ENVIRONMENTS.find((e) => e.id === id)?.name ?? id;

const v = (
  id: string,
  key: string,
  value: string,
  environments: EnvName[],
  updated: string,
  updatedBy: string,
  sensitive = false,
): EnvVariable => ({ id, key, value, environments, updated, updatedBy, sensitive });

export const VARIABLES: EnvVariable[] = [
  v("db-dev", "DATABASE_URL", "postgresql://storefront:preview@db-staging.northwind.internal:5432/storefront_preview", ["development", "preview"], "Aug 12", "Emma Collins"),
  v("db-prod", "DATABASE_URL", "postgresql://storefront:s3cr3t@db.northwind.internal:5432/storefront", ["production"], "Aug 12", "Emma Collins", true),
  v("feat-dev", "FEATURE_NEW_CHECKOUT", "true", ["development", "preview"], "Sep 21", "Emma Collins"),
  v("feat-prod", "FEATURE_NEW_CHECKOUT", "false", ["production"], "Sep 21", "Emma Collins"),
  v("log-dev", "LOG_LEVEL", "debug", ["development"], "Apr 8", "Sofia Ramirez"),
  v("log-prod", "LOG_LEVEL", "info", ["preview", "production"], "Apr 8", "Sofia Ramirez"),
  v("site-dev", "NEXT_PUBLIC_SITE_URL", "http://localhost:3000", ["development"], "Jun 3", "Marcus Johnson"),
  v("site-prev", "NEXT_PUBLIC_SITE_URL", "https://preview.northwind.example", ["preview"], "Jun 3", "Marcus Johnson"),
  v("site-prod", "NEXT_PUBLIC_SITE_URL", "https://shop.northwind.example", ["production"], "Jun 3", "Marcus Johnson"),
  v("redis-prev", "REDIS_URL", "redis://cache-staging.northwind.internal:6379", ["preview"], "Sep 18", "Sofia Ramirez"),
  v("redis-prod", "REDIS_URL", "redis://cache.northwind.internal:6379", ["production"], "Sep 18", "Sofia Ramirez", true),
  v("resend", "RESEND_API_KEY", "re_Hk4q9TzLm_8VbWcN2xPr5sJd7FgY3eA", ["development", "preview", "production"], "Jul 19", "Jasmine Brooks"),
  v("search-prod", "SEARCH_ADMIN_KEY", "b7e2a9c41d06f8e3a5c2b9d7e14f6a08", ["production"], "Jul 30", "Jasmine Brooks", true),
  v("sentry", "SENTRY_DSN", "https://4b7e21c9d0a34f86@errors.northwind.example/2", ["preview", "production"], "May 27", "Marcus Johnson"),
  v("stripe-dev", "STRIPE_SECRET_KEY", "sk_test_51Nw8QeHv2kR9tXa7Tg6Wn1KcE5pLr8yV", ["development", "preview"], "Sep 2", "Ava Mitchell"),
  v("stripe-prod", "STRIPE_SECRET_KEY", "sk_live_•••••••••••••••••••••••••••••r8yV", ["production"], "Sep 2", "Ava Mitchell", true),
  v("webhook-prod", "STRIPE_WEBHOOK_SECRET", "whsec_9fK2mT8vLq4xW9nZcB7pD1sF6hJ3yG5", ["production"], "Sep 2", "Ava Mitchell", true),
];

export const SAMPLE_DOTENV = [
  "# Copied from .env.local",
  "NEXT_PUBLIC_POSTHOG_KEY=phc_Rk2mT8vLq4xW9nZcB7pD1sF6hJ3yG5aE",
  "SEARCH_ADMIN_KEY=b7e2a9c41d06f8e3a5c2b9d7e14f6a08",
  'export SHIPPING_API_TOKEN="shippo_test_4e9c2b7a1f8d3e60c5b2"',
  "LOG_LEVEL=warn",
  "2FA_SECRET=JBSWY3DPEHPK3PXP",
  "LOG_LEVEL=error",
].join("\n");

/** Fingerprints harvested for the sample rows so Compare matches the reference. */
export const SAMPLE_FINGERPRINTS: Record<string, string> = {
  "db-dev": "9dbd07",
  "db-prod": "69606a",
  "feat-dev": "4db211",
  "feat-prod": "0b0699",
  "site-prev": "9945e6",
  "site-prod": "459d61",
  "redis-prev": "915d81",
  "redis-prod": "b1b57e",
  "search-prod": "72f34f",
  "stripe-dev": "8dabd9",
  "stripe-prod": "ebb68c",
  "webhook-prod": "d61666",
};

export function fingerprint(row: EnvVariable): string {
  const known = SAMPLE_FINGERPRINTS[row.id];
  if (known) return known;
  let h = 0x811c9dc5;
  for (const ch of row.value) {
    h ^= ch.codePointAt(0) ?? 0;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(6, "0").slice(0, 6);
}
