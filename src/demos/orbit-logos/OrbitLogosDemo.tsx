import { OrbitLogos, type OrbitLogo } from "../../components/arsh/components/orbit-logos";
import {
  CloudflareLogo,
  DiscordLogo,
  DropboxLogo,
  FigmaLogo,
  FramerLogo,
  GitHubLogo,
  GoogleDriveLogo,
  LinearLogo,
  LoomLogo,
  ShopifyLogo,
  SlackLogo,
  StripeLogo,
  SupabaseLogo,
  VercelLogo,
} from "../../components/arsh/lib/brand-icons";

// Cloudflare ships as a wordmark in the shared library (512x76, cloud glyph
// x 0-165); crop to the glyph with a physical-left anchor.
function CloudflareMark() {
  return (
    <span aria-hidden className="relative inline-block h-[11px] w-6 shrink-0 overflow-hidden">
      <span className="absolute top-1/2 -translate-y-1/2" style={{ left: 0 }}>
        <CloudflareLogo size={75} className="[width:75px]! [height:11px]! max-w-none" />
      </span>
    </span>
  );
}

const LOGOS: OrbitLogo[] = [
  { name: "Stripe", icon: <StripeLogo size={24} />, category: "Payments", description: "Starts trials and bills usage from your plans", href: "https://docs.stripe.com" },
  { name: "GitHub", icon: <GitHubLogo size={24} />, category: "Dev", description: "Opens pull requests from approved reviews", connected: true, href: "https://docs.github.com" },
  { name: "Slack", icon: <SlackLogo size={24} />, category: "Comms", description: "Posts deploy alerts to the right channels", connected: true, href: "https://api.slack.com" },
  { name: "Figma", icon: <FigmaLogo size={24} />, category: "Design", description: "Links frames to the tickets they belong to", connected: true, href: "https://www.figma.com/developers" },
  { name: "Google Drive", icon: <GoogleDriveLogo size={24} />, category: "Storage", description: "Attaches shared files to records", href: "https://developers.google.com/drive" },
  { name: "Linear", icon: <LinearLogo size={24} />, category: "Dev", description: "Syncs issues and status both ways", href: "https://developers.linear.app" },
  { name: "Shopify", icon: <ShopifyLogo size={24} />, category: "Payments", description: "Imports orders and refunds as they happen", href: "https://shopify.dev" },
  { name: "Discord", icon: <DiscordLogo size={24} />, category: "Comms", description: "Answers your community from one inbox", href: "https://discord.com/developers" },
  { name: "Vercel", icon: <VercelLogo size={24} />, category: "Dev", description: "Comments preview links on every build", connected: true, href: "https://vercel.com/docs" },
  { name: "Dropbox", icon: <DropboxLogo size={24} />, category: "Storage", description: "Backs up exports to a shared folder", href: "https://www.dropbox.com/developers" },
  { name: "Framer", icon: <FramerLogo size={24} className="[&_path]:fill-[#0055ff]" />, category: "Design", description: "Publishes changelog pages to your site", href: "https://www.framer.com/developers" },
  { name: "Cloudflare", icon: <CloudflareMark />, category: "Dev", description: "Purges the cache when you release", href: "https://developers.cloudflare.com" },
  { name: "Loom", icon: <LoomLogo size={24} />, category: "Comms", description: "Embeds walkthroughs in bug reports", href: "https://dev.loom.com" },
  { name: "Supabase", icon: <SupabaseLogo size={24} />, category: "Storage", description: "Streams new rows as events", href: "https://supabase.com/docs" },
];

export function OrbitLogosDemo() {
  return (
    <div className="grid min-h-full place-items-center px-6 py-5 max-[759px]:content-start max-[759px]:pt-[67px]">
      <figure className="w-full max-w-[880px] [@media(min-width:760px)]:pb-5">
        <OrbitLogos logos={LOGOS} />
      </figure>
    </div>
  );
}
