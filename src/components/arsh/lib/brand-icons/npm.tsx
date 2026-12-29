// Brand logo sourced from the Iconify Logos collection;
// see THIRD_PARTY_LICENSES.md. Trademarks belong to their respective owners;
// use for identification only.
import type { BrandIconProps } from "./types";

export function NpmLogo({ size = 16, className }: BrandIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 256 256"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path fill="#c12127" d="M0 256V0h256v256z"/><path fill="#fff" d="M48 48h160v160h-32V80h-48v128H48z"/>
    </svg>
  );
}
