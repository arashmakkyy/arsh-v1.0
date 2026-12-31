import type { ReactNode } from "react";
import {
  AirbnbLogo, AsanaLogo, AtlassianLogo, CloudflareLogo, DiscordLogo, DropboxLogo,
  DuolingoLogo, FigmaLogo, FramerLogo, GitHubLogo, GoogleDrive2020Logo, HubSpotLogo,
  LinearLogo, LoomLogo, NotionLogo, PinterestLogo, RaycastLogo, ShopifyLogo,
  SlackLogo, SpotifyLogo, StripeLogo, SupabaseLogo, VercelLogo, WebflowLogo,
} from "./brand-icons";
import type { LogoFieldBrand } from "./types";

const M = "h-[30px] w-[30px] shrink-0";
const mono = `${M} text-foreground`;

/** Glyph crop for wordmark artwork: physical-left anchor, never mirrored. */
function crop(node: ReactNode, width: number) {
  return (
    <span dir="ltr" aria-hidden="true" className="relative block h-[30px] w-[30px] shrink-0 overflow-hidden">
      <span className="absolute start-0 top-1/2 block -translate-y-1/2" style={{ width }}>
        {node}
      </span>
    </span>
  );
}

type Row = [string, string, ReactNode, string, string, string, string, string, number];
const rows: Row[] = [
  ["figma", "Figma", <FigmaLogo size={30} className={M} />, "40%", "faster design reviews", "Reviews used to take a week of back and forth. Now they close the same afternoon.", "Jasmine Brooks", "Design lead, Figma", 285],
  ["linear", "Linear", <LinearLogo size={30} className={M} />, "3x", "more releases a month", "We stopped batching releases. Small changes go out the moment they are ready.", "Marcus Johnson", "Frontend engineer, Linear", 250],
  ["notion", "Notion", <NotionLogo size={30} className={mono} />, "12 hrs", "saved per person each month", "The busywork just went away. Nobody chases status updates anymore.", "Olivia Bennett", "Platform engineer, Notion", 160],
  ["slack", "Slack", <SlackLogo size={30} className={M} />, "68%", "fewer status meetings", "Half our standups turned into a link. The other half got a lot shorter.", "Nathan Cole", "Engineering manager, Slack", 200],
  ["github", "GitHub", <GitHubLogo size={30} className={mono} />, "9 min", "median time to first review", "Pull requests get eyes on them before the author has switched tabs.", "Daniel Kim", "Backend engineer, GitHub", 220],
  ["stripe", "Stripe", <StripeLogo size={30} className={M} />, "$2.1M", "recovered in failed payments", "We found revenue we did not know we were losing, in the first week.", "Andre Williams", "Finance partner, Stripe", 30],
  ["vercel", "Vercel", <VercelLogo size={30} className={mono} />, "0", "missed deploy windows this year", "Every deploy has an owner and a rollback plan before it starts.", "Mateo Alvarez", "Mobile engineer, Vercel", 140],
  ["google-drive", "Google Drive", <GoogleDrive2020Logo size={30} className={M} />, "5x", "faster file handoffs", "Files land where the work is, so nobody asks where the latest version lives.", "Chloe Nguyen", "Data analyst, Google Drive", 330],
  ["airbnb", "Airbnb", crop(<AirbnbLogo size={30} className="h-[30px] w-[95px] max-w-none" />, 95), "31%", "higher host activation", "New hosts get to their first booking with far fewer questions.", "Hannah Walsh", "Customer success, Airbnb", 350],
  ["spotify", "Spotify", <SpotifyLogo size={30} className={M} />, "2 wks", "cut from every launch", "Launch checklists run themselves. We spend the time on the launch instead.", "Ava Mitchell", "Marketing manager, Spotify", 20],
  ["shopify", "Shopify", <ShopifyLogo size={30} className={M} />, "22%", "more repeat orders", "We can finally see which stores come back, and why.", "Tyler Hayes", "Sales lead, Shopify", 90],
  ["dropbox", "Dropbox", <DropboxLogo size={30} className={M} />, "4,000", "seats rolled out in a day", "The rollout was a non event, which is the best thing you can say about one.", "Diane Foster", "Chief operating officer, Dropbox", 265],
  ["discord", "Discord", <DiscordLogo size={30} className={M} />, "54%", "faster support replies", "Community questions get answered while people are still in the channel.", "Jordan Reyes", "Support specialist, Discord", 190],
  ["atlassian", "Atlassian", <AtlassianLogo size={30} className={M} />, "18", "tools replaced", "We consolidated years of scattered tools into one place people actually open.", "Sofia Ramirez", "Operations lead, Atlassian", 310],
  ["asana", "Asana", <AsanaLogo size={30} className={M} />, "92%", "of projects on time", "Deadlines stopped being a surprise. We see slips a week before they happen.", "Emma Collins", "Product designer, Asana", 45],
  ["framer", "Framer", <span style={{ color: "oklch(55% 0.22 262)" }}><FramerLogo size={30} className={`${M} [&_path]:fill-current`} /></span>, "6 days", "from idea to live page", "Marketing ships pages without waiting on an engineering sprint.", "Ryan Sullivan", "Account executive, Framer", 230],
  ["supabase", "Supabase", <SupabaseLogo size={30} className={M} />, "99.99%", "uptime through launch week", "Our biggest launch was also our quietest on call week.", "Olivia Bennett", "Platform engineer, Supabase", 160],
  ["webflow", "Webflow", <WebflowLogo size={30} className={M} />, "47%", "more trial signups", "Every page tells us what it converts, so we stopped guessing.", "Ava Mitchell", "Marketing manager, Webflow", 20],
  ["hubspot", "HubSpot", <HubSpotLogo size={30} className={M} />, "3.2x", "pipeline from the same leads", "Sales follows up on the right accounts first, every morning.", "Tyler Hayes", "Sales lead, HubSpot", 90],
  ["loom", "Loom", <LoomLogo size={30} className={M} />, "1,200", "meetings replaced a quarter", "A two minute video beats a thirty minute call for most updates.", "Nathan Cole", "Engineering manager, Loom", 200],
  ["duolingo", "Duolingo", <DuolingoLogo size={30} className={M} />, "15%", "better week one retention", "We test onboarding changes every week and keep only what works.", "Chloe Nguyen", "Data analyst, Duolingo", 330],
  ["cloudflare", "Cloudflare", crop(<CloudflareLogo size={30} className="h-[30px] w-[93px] max-w-none" />, 93), "80 ms", "faster pages worldwide", "Customers far from our servers stopped noticing the distance.", "Daniel Kim", "Backend engineer, Cloudflare", 220],
  ["raycast", "Raycast", <RaycastLogo size={30} className={M} />, "600", "shortcuts shared across teams", "The fastest way to do anything is now the shared way to do it.", "Mateo Alvarez", "Mobile engineer, Raycast", 140],
  ["pinterest", "Pinterest", <PinterestLogo size={30} className={M} />, "36%", "less time in approvals", "Creative gets approved in the tool where it is made.", "Jasmine Brooks", "Design lead, Pinterest", 285],
];

export const sampleBrands: LogoFieldBrand[] = rows.map(
  ([id, name, logo, stat, statLabel, quote, person, role, hue]) => ({
    id,
    name,
    logo,
    caseStudy: { stat, statLabel, quote, person: { name: person, role, hue } },
  }),
);
