// Brand logo sourced from Iconify Logos; see THIRD_PARTY_LICENSES.md.
// Trademarks belong to their respective owners; use for identification only.
import type { BrandIconProps } from "./types";

export function FramerLogo({ size = 16, className }: BrandIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 256 384"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M0 0h256v128H128zm0 128h128l128 128H128v128L0 256z"/>
    </svg>
  );
}
