import type { ComponentType } from "react";
import {
  AirbnbLogo, AtlassianLogo, CloudflareLogo, FigmaLogo, GitHubLogo, NotionLogo,
  ShopifyLogo, SlackLogo, SpotifyLogo, StripeLogo, SupabaseLogo, VercelLogo,
  type BrandIconProps,
} from "./brand-icons";

const MARKS: Record<string, ComponentType<BrandIconProps>> = {
  slack: SlackLogo, github: GitHubLogo, stripe: StripeLogo, cloudflare: CloudflareLogo,
  vercel: VercelLogo, spotify: SpotifyLogo, shopify: ShopifyLogo, airbnb: AirbnbLogo,
  atlassian: AtlassianLogo, figma: FigmaLogo, notion: NotionLogo, supabase: SupabaseLogo,
};
/** Monochrome marks render in the secondary tone, matching the reference. */
const MONO = new Set(["github", "vercel", "notion"]);
export function SourceMark({ id, domain, size = 16 }: { id: string; domain: string; size?: number }) {
  const Mark = MARKS[id];
  if (id === "cloudflare" && Mark)
    // The library mark is the full wordmark (512x76); the cloud glyph spans
    // x 0-164.7, so frame it at slot width and crop the wordmark text away.
    return (
      <span aria-hidden className="inline-flex shrink-0 items-center overflow-hidden" style={{ width: size, height: size }}>
        <span className="block shrink-0 [&_svg]:h-full [&_svg]:w-full" style={{ width: size * 3.11, height: size * 0.462 }}>
          <Mark size={Math.round(size * 3.11)} />
        </span>
      </span>
    );
  if (Mark) return <Mark size={size} className={MONO.has(id) ? "shrink-0 text-secondary" : "shrink-0"} />;
  return (
    <span aria-hidden className="flex shrink-0 items-center justify-center rounded-full bg-surface-muted text-[10px] font-medium text-secondary" style={{ width: size, height: size }}>
      {domain.charAt(0).toUpperCase()}
    </span>
  );
}
