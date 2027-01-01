// Instagram outline camera mark, drawn to match the reference glyph anatomy.
// Trademarks belong to their respective owners; use for identification only.
import type { BrandIconProps } from "./types";

export function InstagramOutlineLogo({ size = 16, className }: BrandIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#FF0069"
      strokeWidth="1.8"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="#FF0069" stroke="none" />
    </svg>
  );
}
