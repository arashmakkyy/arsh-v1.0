// Brand logo sourced from Simple Icons (CC0); see THIRD_PARTY_LICENSES.md.
// Trademarks belong to their respective owners; use for identification only.
import type { BrandIconProps } from "./types";

export function SubstackLogo({ size = 16, className }: BrandIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24" fill="#FF6719"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24L12 18.11 22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z"/>
    </svg>
  );
}
