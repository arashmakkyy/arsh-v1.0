// Brand logo sourced from Simple Icons (CC0); see THIRD_PARTY_LICENSES.md.
// Trademarks belong to their respective owners; use for identification only.
import type { BrandIconProps } from "./types";

export function WebflowLogo({ size = 16, className }: BrandIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path fill="#146EF5" d="m24 4.515-7.658 14.97H9.149l3.205-6.204h-.144C9.566 16.713 5.621 18.973 0 19.485v-6.118s3.596-.213 5.71-2.435H0V4.515h6.417v5.278l.144-.001 2.622-5.277h4.854v5.244h.144l2.72-5.244H24Z" />
    </svg>
  );
}
