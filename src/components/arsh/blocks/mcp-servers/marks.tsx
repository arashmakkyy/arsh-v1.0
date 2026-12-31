import type { ComponentType } from "react";
import {
  AirtableLogo, AsanaLogo, AtlassianLogo, CloudflareLogo, DatadogLogo,
  DockerLogo, FigmaLogo, GitHubLogo, GoogleDrive2020Logo, HubSpotLogo,
  LinearLogo, NotionLogo, PostHogLogo, PostgresLogo, SentryLogo, SlackLogo,
  StripeLogo, SupabaseLogo, VercelLogo,
} from "./brand-icons";
import { cn } from "./cn";

type Mark = ComponentType<{ size?: number; className?: string }>;

const MARKS: Record<string, Mark> = {
  github: GitHubLogo, linear: LinearLogo, notion: NotionLogo,
  slack: SlackLogo, sentry: SentryLogo, stripe: StripeLogo,
  postgresql: PostgresLogo, figma: FigmaLogo, vercel: VercelLogo,
  supabase: SupabaseLogo, datadog: DatadogLogo, cloudflare: CloudflareLogo,
  googledrive: GoogleDrive2020Logo, atlassian: AtlassianLogo,
  hubspot: HubSpotLogo, posthog: PostHogLogo, asana: AsanaLogo,
  airtable: AirtableLogo, docker: DockerLogo,
};

/** Brands the reference renders as a monochrome foreground mark. */
const MONO = new Set(["slack", "sentry", "posthog"]);

export function McpMark({ size = 18, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"
      fillRule="evenodd" aria-hidden="true" className={className}>
      <path d="M15.688 2.343a2.588 2.588 0 0 0-3.61 0l-9.626 9.44a.863.863 0 0 1-1.203 0 .823.823 0 0 1 0-1.18l9.626-9.44a4.313 4.313 0 0 1 6.016 0 4.116 4.116 0 0 1 1.204 3.54 4.3 4.3 0 0 1 3.609 1.18l.05.05a4.115 4.115 0 0 1 0 5.9l-8.706 8.537a.274.274 0 0 0 0 .393l1.788 1.754a.823.823 0 0 1 0 1.18.863.863 0 0 1-1.203 0l-1.788-1.753a1.92 1.92 0 0 1 0-2.754l8.706-8.538a2.47 2.47 0 0 0 0-3.54l-.05-.049a2.588 2.588 0 0 0-3.607-.003l-7.172 7.034-.002.002-.098.097a.863.863 0 0 1-1.204 0 .823.823 0 0 1 0-1.18l7.273-7.133a2.47 2.47 0 0 0-.003-3.537z" />
      <path d="M14.485 4.703a.823.823 0 0 0 0-1.18.863.863 0 0 0-1.204 0l-7.119 6.982a4.115 4.115 0 0 0 0 5.9 4.314 4.314 0 0 0 6.016 0l7.12-6.982a.823.823 0 0 0 0-1.18.863.863 0 0 0-1.204 0l-7.119 6.982a2.588 2.588 0 0 1-3.61 0 2.47 2.47 0 0 1 0-3.54l7.12-6.982z" />
    </svg>
  );
}

export function BrandMark({
  brand, name, size = 20, className,
}: { brand?: string; name: string; size?: number; className?: string }) {
  const Logo = brand ? MARKS[brand] : undefined;
  if (!Logo) {
    if (brand) {
      return (
        <span
          aria-hidden="true"
          className={cn(
            "grid shrink-0 place-items-center rounded-full bg-surface-muted font-medium text-secondary",
            className,
          )}
          style={{ width: size, height: size, fontSize: size * 0.55 }}
        >
          {name.charAt(0)}
        </span>
      );
    }
    return <McpMark size={size} className={cn("shrink-0", className)} />;
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center text-foreground",
        brand && MONO.has(brand) && "[&_path]:fill-current",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <Logo size={size} />
    </span>
  );
}

export function AccountOrb({ size = 24 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="relative shrink-0 overflow-hidden rounded-full border"
      style={{
        width: size, height: size,
        borderColor: "oklch(42% 0.07 262 / 0.4)",
        background:
          "radial-gradient(circle at 33% 24%, oklch(98% 0.01 230) 0 10%, transparent 32%)," +
          "radial-gradient(circle at 52% 92%, oklch(80% 0.085 42), transparent 58%)," +
          "radial-gradient(circle at 40% 40%, oklch(74% 0.13 248), oklch(54% 0.17 262) 80%)",
      }}
    />
  );
}
