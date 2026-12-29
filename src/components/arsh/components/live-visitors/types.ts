export interface LivePage {
  path: string;
  visitors: number;
}

export interface LiveVisitorPing {
  id: string;
  lat: number;
  lon: number;
  kind?: "visit" | "event";
}

export interface LiveVisitorEvent {
  id: string;
  label: string;
  city: string;
  /** ISO 3166-1 alpha-2 country code, e.g. "DE". */
  country: string;
  /** Epoch milliseconds when the event happened. */
  at: number;
  lat?: number;
  lon?: number;
  /** Custom flag node for countries without a built-in flag. */
  flag?: React.ReactNode;
}

export type LiveConnection = "live" | "connecting" | "reconnecting";

export interface LiveVisitorsProps {
  /** People on the site right now. Omit to play the simulated stream. */
  count?: number;
  pages?: LivePage[];
  visitors?: LiveVisitorPing[];
  events?: LiveVisitorEvent[];
  connection?: LiveConnection;
  paused?: boolean;
  defaultPaused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  hidePause?: boolean;
  /** Words after the number, pluralized from the count. */
  label?: (count: number) => string;
  maxPages?: number;
  maxEvents?: number;
  /** Accessible name of the card. */
  title?: string;
  className?: string;
}

export interface LiveVisitorsStream {
  count: number;
  pages: LivePage[];
  visitors: LiveVisitorPing[];
  events: LiveVisitorEvent[];
}

export const COUNTRY_NAMES: Record<string, string> = {
  US: "United States",
  GB: "United Kingdom",
  DE: "Germany",
  FR: "France",
  NL: "Netherlands",
  SE: "Sweden",
  CH: "Switzerland",
  JP: "Japan",
  IN: "India",
  BR: "Brazil",
};

export function relativeTime(at: number, now: number): { short: string; long: string } {
  const seconds = Math.max(0, Math.floor((now - at) / 1000));
  if (seconds < 3) return { short: "now", long: "just now" };
  if (seconds < 60)
    return { short: `${seconds}s`, long: `${seconds} seconds ago` };
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60)
    return {
      short: `${minutes}m`,
      long: `${minutes} minute${minutes === 1 ? "" : "s"} ago`,
    };
  const hours = Math.floor(minutes / 60);
  return { short: `${hours}h`, long: `${hours} hour${hours === 1 ? "" : "s"} ago` };
}
