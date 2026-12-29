import type { ComponentType, ReactNode } from "react";
import {
  GitHubLogo,
  GoogleDriveLogo,
  HubSpotLogo,
  JiraLogo,
  LinearLogo,
  NotionLogo,
  SalesforceLogo,
  SlackLogo,
  type BrandIconProps,
} from "../../lib/brand-icons";
import type { ConnectorMarkId } from "./types";

const LOGOS: Record<ConnectorMarkId, ComponentType<BrandIconProps>> = {
  slack: SlackLogo,
  github: GitHubLogo,
  notion: NotionLogo,
  "google-drive": GoogleDriveLogo,
  linear: LinearLogo,
  jira: JiraLogo,
  salesforce: SalesforceLogo,
  hubspot: HubSpotLogo,
};

/**
 * Built-in app marks — real logos from the shared brand-icons library.
 * Linear renders in currentColor (near-black on light, white on dark, as in
 * the reference) instead of the library's indigo brand fill.
 */
export function ConnectorMark({
  mark,
  size = 20,
}: {
  mark: ConnectorMarkId | ReactNode;
  size?: number;
}) {
  if (typeof mark !== "string") {
    return (
      <span
        className="inline-flex flex-none items-center justify-center"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        {mark}
      </span>
    );
  }
  const Logo = LOGOS[mark as ConnectorMarkId];
  return (
    <span
      className="inline-flex flex-none items-center justify-center text-foreground"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <Logo
        size={size}
        className={mark === "linear" ? "[&_path]:fill-current" : undefined}
      />
    </span>
  );
}
