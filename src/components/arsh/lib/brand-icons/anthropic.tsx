// Brand logo sourced from Lobe Icons (MIT); see THIRD_PARTY_LICENSES.md.
// Trademarks belong to their respective owners; use for identification only.
import type { BrandIconProps } from "./types";

export function AnthropicLogo({ size = 16, className }: BrandIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24" fill="currentColor"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M13.827 3.52h3.603L24 20h-3.603l-6.57-16.48zm-7.258 0h3.767L16.906 20h-3.674l-1.343-3.461H5.017l-1.344 3.46H0L6.57 3.522zm4.132 9.959L8.453 7.687 6.205 13.48H10.7z"></path>
    </svg>
  );
}
