// Real brand marks from the shared brand-icons library. Fictional companies
// keep seeded geometric marks.
import {
  CoinbaseLogo, GitHubLogo, GoogleLogo, LinkedinLogo, NetflixLogo, NVIDIALogo,
  SpotifyLogo, StripeLogo, SubstackLogo,
} from "./brand-icons";
import type { CrmBrand } from "./types";

export function BrandMark({ brand, size = 14 }: { brand: CrmBrand; size?: number }) {
  switch (brand) {
    case "Stripe": return <StripeLogo size={size} />;
    case "GitHub": return <GitHubLogo size={size} />;
    case "Spotify": return <SpotifyLogo size={size} />;
    case "Netflix": return <NetflixLogo size={size} />;
    case "NVIDIA": return <NVIDIALogo size={size} />;
    case "Substack": return <SubstackLogo size={size} />;
    case "Coinbase": return <CoinbaseLogo size={size} />;
  }
}

const SEEDED = [
  "M11.3 12.7H18.8A7.5 7.5 0 1 1 11.3 5.2ZM12.7 11.3V3.8A7.5 7.5 0 0 1 20.2 11.3Z",
  "M4 4H11V11H4ZM13 4H20V11H13ZM4 13H11V20H4ZM12.9 16.5A3.6 3.6 0 1 0 20.1 16.5A3.6 3.6 0 1 0 12.9 16.5Z",
  "M11 3.6A7.4 7.4 0 0 0 11 18.4ZM13 5.6A7.4 7.4 0 0 1 13 20.4Z",
  "M4 5H20V19H16V15A4 4 0 0 0 8 15V19H4Z",
  "M11.5 4H20.5L18.5 8H9.5ZM8.5 10H17.5L15.5 14H6.5ZM5.5 16H14.5L12.5 20H3.5Z",
];

const KNOWN: Record<string, number> = {
  "Lumen Health": 2, "Harbor & Co": 1, Fieldwork: 2, Tandem: 3, Parcel: 1, Quarry: 4,
};

export function CompanyMark({ company, brand, size = 14 }: { company: string; brand?: CrmBrand; size?: number }) {
  if (brand) return <BrandMark brand={brand} size={size} />;
  let seed = KNOWN[company] ?? 0;
  if (KNOWN[company] === undefined) for (const ch of company) seed = (seed * 31 + ch.charCodeAt(0)) % 997;
  return (
    <svg width={size + 2} height={size + 2} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" className="shrink-0">
      <path d={SEEDED[seed % SEEDED.length]} />
    </svg>
  );
}

export function ViaMark({ via }: { via: "Google Calendar" | "Stripe" | "LinkedIn" }) {
  if (via === "Stripe") return <StripeLogo size={14} />;
  if (via === "LinkedIn") return <LinkedinLogo size={14} />;
  return <GoogleLogo size={14} />;
}
