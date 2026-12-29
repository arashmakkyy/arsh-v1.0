import type { ReactNode } from "react";

export type SourceMarkKind = "github" | "mdn" | "stripe" | "vercel" | "wikipedia" | "stackoverflow";

export interface SourceCardsSource {
  title: string;
  url: string;
  id?: string;
  site?: string;
  snippet?: string;
  published?: string;
  mark?: SourceMarkKind;
  icon?: ReactNode;
}

export interface SourceCardsLabels {
  searching: string;
  of: string;
  sources: string;
  source: string;
  showAll: string;
  showFewer: string;
  more: string;
  searchFailed: string;
  noSources: string;
  retry: string;
  searchAgain: string;
  searchingFor: string;
  sourcesFound: string;
  simulated: string;
}

export const DEFAULT_LABELS: SourceCardsLabels = {
  searching: "Searching",
  of: "of",
  sources: "sources",
  source: "source",
  showAll: "Show all",
  showFewer: "Show fewer",
  more: "more",
  searchFailed: "Search failed",
  noSources: "No sources found",
  retry: "Retry",
  searchAgain: "Search again",
  searchingFor: "Searching for",
  sourcesFound: "sources found",
  simulated: "Simulated search. Card clicks open nothing.",
};

export function hostOf(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; }
}

/** Display domain: docs.stripe.com -> stripe.com, developer.mozilla.org -> mozilla.org. */
export function domainOf(url: string): string {
  const host = hostOf(url);
  const parts = host.split(".");
  if (parts.length <= 2) return host;
  const tail = parts.slice(-2).join(".");
  return /^(co|com|org|net|ac|gov)\.[a-z]{2}$/.test(tail) ? parts.slice(-3).join(".") : tail;
}

export function markKindOf(source: SourceCardsSource): SourceMarkKind | null {
  if (source.mark) return source.mark;
  const host = hostOf(source.url);
  if (host === "github.com" || host.endsWith(".github.com")) return "github";
  if (host === "developer.mozilla.org" || host.endsWith(".mozilla.org")) return "mdn";
  if (host === "stripe.com" || host.endsWith(".stripe.com")) return "stripe";
  if (host === "vercel.com" || host.endsWith(".vercel.com")) return "vercel";
  if (host === "wikipedia.org" || host.endsWith(".wikipedia.org")) return "wikipedia";
  if (host === "stackoverflow.com" || host.endsWith(".stackoverflow.com")) return "stackoverflow";
  return null;
}

export function siteNameOf(source: SourceCardsSource): string {
  if (source.site) return source.site;
  const kind = markKindOf(source);
  const known: Record<SourceMarkKind, string> = {
    github: "GitHub", mdn: "MDN Web Docs", stripe: "Stripe Docs",
    vercel: "Vercel", wikipedia: "Wikipedia", stackoverflow: "Stack Overflow",
  };
  return kind ? known[kind] : domainOf(source.url);
}

export function prettyUrl(url: string): string {
  try {
    const u = new URL(url);
    return (u.hostname + u.pathname).replace(/\/$/, "");
  } catch { return url; }
}
