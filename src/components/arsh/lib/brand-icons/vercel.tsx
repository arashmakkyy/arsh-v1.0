// Brand logo sourced from Simple Icons (CC0); see THIRD_PARTY_LICENSES.md.
// Trademarks belong to their respective owners; use for identification only.
import type { BrandIconProps } from "./types";

export function VercelLogo({ size = 16, className }: BrandIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24" fill="currentColor"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d="m12 1.608 12 20.784H0Z"/>
    </svg>
  );
}
