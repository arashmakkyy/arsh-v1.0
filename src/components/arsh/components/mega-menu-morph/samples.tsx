import {
  BookOpen, Box, Briefcase, Building2, FileText, Heart, Layers, Newspaper,
  Rocket, Send, Shield, ShoppingBag, SquareTerminal, Users, Webhook, Zap,
} from "lucide-react";
import type { MegaMenuAction, MegaMenuItem } from "./types";

const icon = (Icon: typeof Zap) => <Icon size={17} strokeWidth={1.5} aria-hidden="true" />;

/** Sample link glyphs drawn to the reference anatomy at lucide stroke 1.5. */
const glyph = (paths: string[]) => (
  <svg
    width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true" focusable="false"
  >
    {paths.map((d) => <path key={d} d={d} />)}
  </svg>
);

/** Rounded wallet/card: arched top stripe and a short dash low at the end. */
const checkoutIcon = glyph([
  "M3 9.2V8a2.6 2.6 0 0 1 2.6-2.6h12.8A2.6 2.6 0 0 1 21 8v8.4a2.6 2.6 0 0 1-2.6 2.6H5.6A2.6 2.6 0 0 1 3 16.4Z",
  "M3.2 9.9c5.9-1.1 11.7-1.1 17.6 0",
  "M14.4 14.9h3.3",
]);

/** Circular repeat: two opposing arcs with arrowheads, not a horizontal swap. */
const billingIcon = glyph([
  "M4.2 10.6A8.2 6.9 0 0 1 18.7 7.1",
  "M15.7 6.3h3.2v3.2",
  "M19.8 13.4A8.2 6.9 0 0 1 5.3 16.9",
  "M8.3 17.7H5.1v-3.2",
]);

/** Storefront: scalloped awning over a rounded body with a small centre dash. */
const terminalIcon = glyph([
  "M3.5 10.3 5 5.9A2 2 0 0 1 6.9 4.5h10.2A2 2 0 0 1 19 5.9l1.5 4.4",
  "M3.5 10.3a2.85 2.4 0 0 0 5.7 0 2.85 2.4 0 0 0 5.6 0 2.85 2.4 0 0 0 5.7 0",
  "M5.2 11.6v5.9A2.5 2.5 0 0 0 7.7 20h8.6a2.5 2.5 0 0 0 2.5-2.5v-5.9",
  "M9.8 15.7c1.4.7 3 .7 4.4 0",
]);

/** Fictional sample brand mark: three slanted tally bars. */
export function TallyMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" focusable="false">
      <path d="M1.5 4h17l-2.4 3.2H4.2z" fill="currentColor" />
      <path d="M4.4 9.6h11.4l-2.2 3.1H6.9z" fill="currentColor" />
      <path d="M7 15.1h5.9l-2.1 3H9.3z" fill="currentColor" />
    </svg>
  );
}

function FeatureArt() {
  return (
    <span aria-hidden="true" className="block rounded-xl border border-border-subtle bg-surface p-2.5">
      {[54, 42, 34].map((w) => (
        <span key={w} className="mb-[5px] flex h-[18px] items-center justify-between rounded-md bg-surface-muted px-2 last:mb-0">
          <span className="h-[5px] rounded-full bg-[color-mix(in_oklab,var(--foreground)_16%,var(--surface))]" style={{ width: w }} />
          <span className="h-[5px] w-[26px] rounded-full bg-accent opacity-80" />
        </span>
      ))}
    </span>
  );
}

function StatusFooter() {
  return (
    <span className="flex items-center gap-2">
      <span
        className="inline-flex h-[22px] items-center rounded-full border px-2 text-xs leading-none font-medium text-[var(--tone-green)]"
        style={{
          backgroundColor: "color-mix(in oklab, var(--tone-green) 8%, var(--surface))",
          borderColor: "color-mix(in oklab, var(--tone-green) 22%, var(--surface))",
        }}
      >
        Operational
      </span>
      <span aria-hidden="true" className="size-[3px] rounded-full bg-[var(--text-muted)]" />
      <bdi className="text-[var(--text-muted)]">API uptime 99.998% over 90 days</bdi>
    </span>
  );
}

export const megaMenuSampleBrand = { name: "Tally", mark: <TallyMark />, href: "/" };

export const megaMenuSampleActions: MegaMenuAction[] = [
  { label: "Sign in", href: "/login" },
  { label: "Start now", href: "/signup", variant: "primary" },
];

export const megaMenuSampleItems: MegaMenuItem[] = [
  {
    value: "products",
    label: "Products",
    groups: [
      {
        title: "Payments",
        links: [
          { label: "Checkout", description: "Hosted pages in 46 currencies", icon: checkoutIcon, href: "/checkout" },
          { label: "Billing", description: "Subscriptions, usage and invoices", icon: billingIcon, href: "/billing" },
          { label: "Terminal", description: "In person payments on any reader", icon: terminalIcon, href: "/terminal" },
        ],
      },
      {
        title: "Operations",
        links: [
          { label: "Payouts", description: "Pay sellers and contractors daily", icon: icon(Send), href: "/payouts", badge: "New" },
          { label: "Risk", description: "Fraud scoring trained on your traffic", icon: icon(Shield), href: "/risk" },
          { label: "Reports", description: "Reconcile every payout to the cent", icon: icon(FileText), href: "/reports" },
        ],
      },
    ],
    feature: {
      title: "Instant payouts in the EU",
      description: "Sellers in 27 countries now get paid in seconds, weekends included.",
      cta: "Read the announcement",
      href: "/blog/instant-payouts",
      media: <FeatureArt />,
    },
  },
  {
    value: "solutions",
    label: "Solutions",
    groups: [
      {
        title: "By stage",
        links: [
          { label: "Startups", icon: icon(Rocket), href: "/solutions/startups" },
          { label: "Enterprises", icon: icon(Building2), href: "/solutions/enterprises" },
          { label: "Platforms", icon: icon(Layers), href: "/solutions/platforms" },
        ],
      },
      {
        title: "By industry",
        links: [
          { label: "Software", icon: icon(Box), href: "/solutions/software" },
          { label: "Marketplaces", icon: icon(Users), href: "/solutions/marketplaces" },
          { label: "Retail", icon: icon(ShoppingBag), href: "/solutions/retail" },
        ],
      },
    ],
  },
  {
    value: "developers",
    label: "Developers",
    groups: [
      {
        title: "Documentation",
        links: [
          { label: "Quickstart", description: "Take a first payment in 10 minutes", icon: icon(Zap), href: "/docs/quickstart" },
          { label: "API reference", description: "Every endpoint, with live examples", icon: icon(BookOpen), href: "/docs/api" },
        ],
      },
      {
        title: "Tools",
        links: [
          { label: "CLI", description: "Replay webhooks from your terminal", icon: icon(SquareTerminal), href: "/docs/cli" },
          { label: "Webhooks", description: "Signed events with automatic retries", icon: icon(Webhook), href: "/docs/webhooks" },
        ],
      },
    ],
    footer: <StatusFooter />,
  },
  {
    value: "company",
    label: "Company",
    groups: [
      {
        links: [
          { label: "About", icon: icon(Heart), href: "/about" },
          { label: "Customers", icon: icon(Users), href: "/customers" },
          { label: "Careers", icon: icon(Briefcase), href: "/careers", badge: "12 open roles" },
          { label: "Press", icon: icon(Newspaper), href: "/press" },
        ],
      },
    ],
    footer: <bdi className="text-[var(--text-muted)]">Offices in Zurich, Lisbon and New York</bdi>,
  },
  { value: "pricing", label: "Pricing", href: "/pricing" },
];
