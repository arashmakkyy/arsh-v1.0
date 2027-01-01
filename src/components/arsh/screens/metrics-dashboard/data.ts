import type { Dim, DimId, Goal, Row, SiteId } from "./types";

// Sample data for the fictional halden.io, ending 11 Nov 2026 (30-day scale).
type T = [string, number, number, number, number, number, string, (string | undefined)?];
const rows = (list: T[]): Row[] =>
  list.map(([name, visitors, change, bounce, duration, signups, icon, flag]) => ({
    name, visitors, change, bounce, duration, signups, icon, flag,
  }));

export const DIMS: Record<DimId, Dim> = {
  pages: {
    id: "pages", label: "Page", plural: "pages", pvRatio: 1.34,
    rows: rows([
      ["/", 32093, 18.2, 44.5, 167, 1117, "file"],
      ["/pricing", 14940, 17.0, 28.6, 133, 1092, "file"],
      ["/product/invoicing", 8853, 34.6, 43.7, 137, 401, "file"],
      ["/signup", 6640, 27.6, 17.6, 169, 971, "file"],
      ["/blog/net-30-is-dead", 5201, 15.8, 61.2, 258, 72, "file"],
      ["/customers", 4482, 27.4, 42.7, 134, 187, "file"],
      ["/changelog", 3652, 16.9, 45.7, 176, 127, "file"],
      ["/integrations/stripe", 2877, 18.9, 42.3, 127, 140, "file"],
      ["/blog/eu-vat-rules-2027", 2435, 32.5, 57.0, 254, 42, "file"],
      ["/about", 1715, 24.5, 44.7, 160, 60, "file"],
      ["/careers", 1328, 27.7, 43.4, 137, 5, "file"],
      ["/security", 1051, 28.8, 43.9, 145, 59, "file"],
    ]),
  },
  entry: {
    id: "entry", label: "Entry page", plural: "entry pages", pvRatio: 2.9071,
    rows: rows([
      ["/", 24347, 28.9, 41.8, 129, 847, "file"],
      ["/blog/net-30-is-dead", 7193, 30.6, 67.8, 131, 100, "file"],
      ["/pricing", 6087, 29.4, 45.4, 163, 445, "file"],
      ["/product/invoicing", 3873, 18.9, 38.8, 148, 175, "file"],
      ["/blog/eu-vat-rules-2027", 2767, 22.9, 52.1, 167, 48, "file"],
      ["/integrations/stripe", 2213, 18.3, 38.0, 160, 108, "file"],
      ["/customers", 1660, 14.0, 46.9, 158, 58, "file"],
      ["/changelog", 1383, 23.3, 41.3, 164, 48, "file"],
    ]),
  },
  referrers: {
    id: "referrers", label: "Source", plural: "referrers", pvRatio: 2.9071,
    rows: rows([
      ["Direct", 19920, 31.6, 43.6, 156, 693, "link"],
      ["Google", 14940, 21.9, 34.5, 125, 624, "google"],
      ["X", 4703, 16.2, 57.1, 129, 98, "x"],
      ["Hacker News", 3431, 37.9, 57.1, 104, 60, "hn"],
      ["GitHub", 2656, 22.5, 46.9, 167, 129, "github"],
      ["LinkedIn", 2269, 17.5, 40.8, 126, 87, "linkedin"],
      ["Substack", 1826, 14.8, 38.1, 236, 102, "substack"],
      ["YouTube", 1217, 14.1, 40.8, 169, 42, "youtube"],
      ["Bluesky", 996, 19.8, 38.0, 135, 28, "bluesky"],
      ["chatgpt.com", 830, 18.0, 37.1, 132, 55, "globe"],
      ["producthunt.com", 664, 16.3, 54.1, 125, 23, "globe"],
    ]),
  },
  campaigns: {
    id: "campaigns", label: "Campaign", plural: "campaigns", pvRatio: 2.9071,
    rows: rows([
      ["launch-week-26", 2656, 37.3, 45.3, 130, 139, "megaphone"],
      ["bf-early-access", 1162, 14.3, 40.3, 158, 89, "megaphone"],
      ["halden-weekly-nov", 1051, 17.3, 38.1, 144, 59, "megaphone"],
      ["x-ads-q4", 941, 13.4, 55.0, 157, 23, "megaphone"],
      ["linkedin-cfo-series", 609, 24.1, 44.4, 135, 28, "megaphone"],
      ["partner-stripe", 443, 22.2, 42.1, 143, 28, "megaphone"],
    ]),
  },
  countries: {
    id: "countries", label: "Country", plural: "countries", pvRatio: 2.9071,
    rows: rows([
      ["United States", 18813, 23.6, 41.8, 168, 655, "flag", "🇺🇸"],
      ["Germany", 6087, 18.3, 44.0, 147, 233, "flag", "🇩🇪"],
      ["United Kingdom", 4980, 27.4, 37.5, 162, 173, "flag", "🇬🇧"],
      ["Switzerland", 3320, 19.1, 39.4, 150, 150, "flag", "🇨🇭"],
      ["France", 2767, 21.3, 42.1, 140, 96, "flag", "🇫🇷"],
      ["Netherlands", 2213, 32.5, 38.9, 143, 92, "flag", "🇳🇱"],
      ["Canada", 2213, 36.3, 38.4, 141, 77, "flag", "🇨🇦"],
      ["India", 1937, 36.9, 54.6, 137, 40, "flag", "🇮🇳"],
      ["Australia", 1383, 12.6, 44.7, 163, 48, "flag", "🇦🇺"],
      ["Sweden", 1107, 25.4, 37.0, 142, 46, "flag", "🇸🇪"],
      ["Spain", 996, 20.2, 39.1, 131, 35, "flag", "🇪🇸"],
      ["Brazil", 830, 23.9, 45.2, 154, 20, "flag", "🇧🇷"],
    ]),
  },
  cities: {
    id: "cities", label: "City", plural: "cities", pvRatio: 2.9071,
    rows: rows([
      ["San Francisco", 3873, 18.9, 38.5, 167, 162, "flag", "🇺🇸"],
      ["New York", 3597, 30.0, 37.4, 169, 125, "flag", "🇺🇸"],
      ["London", 3043, 25.4, 46.4, 145, 106, "flag", "🇬🇧"],
      ["Berlin", 2213, 32.0, 45.8, 126, 85, "flag", "🇩🇪"],
      ["Zürich", 1771, 20.7, 41.9, 141, 80, "flag", "🇨🇭"],
      ["Austin", 1660, 15.3, 44.6, 146, 58, "flag", "🇺🇸"],
      ["Paris", 1549, 35.1, 43.4, 155, 54, "flag", "🇫🇷"],
      ["Seattle", 1549, 17.5, 39.1, 148, 54, "flag", "🇺🇸"],
      ["Amsterdam", 1383, 20.4, 44.4, 163, 48, "flag", "🇳🇱"],
      ["Munich", 1217, 17.2, 45.3, 137, 42, "flag", "🇩🇪"],
      ["Toronto", 1107, 18.0, 37.1, 152, 39, "flag", "🇨🇦"],
      ["Bengaluru", 996, 30.4, 41.7, 164, 35, "flag", "🇮🇳"],
      ["Hamburg", 885, 22.9, 45.8, 139, 31, "flag", "🇩🇪"],
      ["Sydney", 775, 18.9, 40.2, 130, 27, "flag", "🇦🇺"],
      ["Geneva", 664, 27.3, 40.0, 162, 23, "flag", "🇨🇭"],
      ["Manchester", 664, 23.9, 37.3, 125, 23, "flag", "🇬🇧"],
      ["Stockholm", 609, 14.1, 46.3, 146, 21, "flag", "🇸🇪"],
      ["Madrid", 498, 13.9, 39.1, 131, 17, "flag", "🇪🇸"],
      ["Lyon", 443, 14.4, 45.1, 172, 15, "flag", "🇫🇷"],
      ["São Paulo", 443, 14.0, 45.6, 126, 15, "flag", "🇧🇷"],
    ]),
  },
  devices: {
    id: "devices", label: "Device", plural: "device types", pvRatio: 2.9071,
    rows: rows([
      ["Desktop", 34860, 13.0, 33.4, 201, 1577, "monitor"],
      ["Mobile", 18813, 33.4, 49.6, 114, 360, "smartphone"],
      ["Tablet", 1660, 25.3, 38.7, 162, 46, "tablet"],
    ]),
  },
  browsers: {
    id: "browsers", label: "Browser", plural: "browsers", pvRatio: 2.9071,
    rows: rows([
      ["Chrome", 28773, 32.3, 39.8, 158, 1120, "globe"],
      ["Safari", 14940, 13.2, 44.1, 141, 480, "compass"],
      ["Firefox", 3873, 24.5, 36.2, 172, 160, "globe"],
      ["Edge", 3320, 28.3, 40.5, 149, 118, "globe"],
      ["Arc", 2767, 22.2, 31.4, 188, 96, "globe"],
      ["Brave", 1107, 19.1, 35.6, 166, 44, "globe"],
      ["Opera", 553, 11.8, 47.2, 128, 14, "globe"],
    ]),
  },
  systems: {
    id: "systems", label: "OS", plural: "systems", pvRatio: 2.9071,
    rows: rows([
      ["macOS", 25453, 18.7, 37.6, 169, 1152, "apple"],
      ["Windows", 13280, 30.9, 37.4, 125, 462, "monitor"],
      ["iOS", 10513, 21.8, 49.2, 139, 220, "apple"],
      ["Android", 4427, 15.2, 60.6, 138, 77, "smartphone"],
      ["Linux", 1660, 18.4, 41.6, 127, 69, "monitor"],
    ]),
  },
};

// Exact reference page views for referrers (ratio rounding was off by one).
const REFERRER_PV: Record<string, number> = {
  Direct: 57910, Google: 43432, X: 13673, "Hacker News": 9973, GitHub: 7721,
  LinkedIn: 6595, Substack: 5308, YouTube: 3539, Bluesky: 2895,
  "chatgpt.com": 2413, "producthunt.com": 1930,
};
for (const r of DIMS.referrers.rows) r.pv = REFERRER_PV[r.name];

export const DOCS_PAGES: Row[] = rows([
  ["/", 14011, 22.1, 31.4, 240, 210, "file"],
  ["/quickstart", 9442, 17.3, 26.8, 285, 96, "file"],
  ["/api/invoices", 6701, 31.0, 24.2, 320, 41, "file"],
  ["/api/webhooks", 5178, 20.5, 27.9, 298, 33, "file"],
  ["/guides/recurring-billing", 3655, 32.0, 22.6, 342, 28, "file"],
]);

export const GOALS: Goal[] = [
  { name: "Signed up", sub: "Account created", uniques: 1926, total: 1926, conversion: 3.48, change: 17.5 },
  { name: "Invited a teammate", sub: "From onboarding", uniques: 1175, total: 2114, conversion: 2.12, change: 17.5 },
  { name: "Sent first invoice", sub: "Within 7 days of signup", uniques: 905, total: 905, conversion: 1.64, change: 17.5 },
  { name: "Started checkout", sub: "Plan picker opened", uniques: 809, total: 1051, conversion: 1.46, change: 17.5 },
  { name: "Upgraded to Pro", sub: "Paid plan started", uniques: 347, total: 347, conversion: 0.63, change: 17.5 },
  { name: "Searched docs", sub: "From the site header", uniques: 4980, total: 11952, conversion: 9.0, change: 21.6 },
];

export interface SiteDef {
  id: SiteId; host: string; sub: string; factor: number;
  pvRatio: number; conv: number; bounce: number; duration: number; online: number;
}
export const SITES: SiteDef[] = [
  { id: "web", host: "halden.io", sub: "Marketing site", factor: 1, pvRatio: 2.9071, conv: 0.0348, bounce: 41.9, duration: 149, online: 138 },
  { id: "docs", host: "docs.halden.io", sub: "Developer docs", factor: 0.5504, pvRatio: 4.622, conv: 0.0104, bounce: 29.9, duration: 263, online: 86 },
  { id: "status", host: "status.halden.io", sub: "Status page", factor: 0.164, pvRatio: 2.41, conv: 0.006, bounce: 22.4, duration: 96, online: 41 },
];

/** Realtime bars, last 30 minutes by minute (relative heights). */
export const REALTIME_BARS = [
  0.62, 0.55, 0.7, 0.58, 0.66, 0.74, 0.6, 0.52, 0.68, 0.78, 0.64, 0.57, 0.72, 0.8, 0.66,
  0.59, 0.7, 0.63, 0.76, 0.68, 0.6, 0.74, 0.82, 0.7, 0.64, 0.78, 0.86, 0.72, 0.8, 0.67,
];
