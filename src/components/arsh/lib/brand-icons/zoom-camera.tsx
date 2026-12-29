import type { BrandIconProps } from "./types";

// Zoom app-icon variant (blue rounded square, white video camera) —
// camera glyph from selfh.st icons; trademark belongs to Zoom.
export function ZoomCameraLogo({ size = 24, className }: BrandIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" className={className} aria-hidden="true">
      <rect width="512" height="512" rx="115" fill="#0b5cff" />
      <path fill="#fff" fillRule="evenodd" d="M150.2 329.2h169.3V205c0-18.7-15.2-33.9-33.9-33.9H116.4v124.2c0 18.7 15.1 33.9 33.8 33.9M342.1 284l67.7 45.1v-158l-67.7 45.2z" />
    </svg>
  );
}
