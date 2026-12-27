// Brand logo sourced from Lobe Icons (MIT); see THIRD_PARTY_LICENSES.md.
// Trademarks belong to their respective owners; use for identification only.
import type { BrandIconProps } from "./types";

export function ZapierLogo({ size = 16, className }: BrandIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M18.5 16h-13v3h13v-3z" fill="#FF4F00"></path>
    </svg>
  );
}
