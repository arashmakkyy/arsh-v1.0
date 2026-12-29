import type { BrandIconProps } from "./types";

// Ramp glyph — official mark from ramp.com (currentColor; black on light,
// white on dark). Trademark belongs to Ramp; identification only.
export function RampLogo({ size = 24, className }: BrandIconProps) {
  return (
    <svg width={size} height={size} viewBox="50.5 0 20.5 16" fill="currentColor" className={className} aria-hidden="true">
      <path d="M70.028 15.612v.07h-9.983v-.07c1.439-.82 2.432-1.654 3.327-2.526h4.1zm-2.473-13.11L65.027 0h-.074s.042 4.664-4.205 8.906c-4.156 4.15-9.046 4.16-9.046 4.16v.074l2.578 2.546s4.819.05 9.074-4.16c4.24-4.195 4.205-9.022 4.205-9.022z" />
    </svg>
  );
}
