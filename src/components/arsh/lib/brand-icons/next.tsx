// Brand logo sourced from the Iconify Logos collection;
// see THIRD_PARTY_LICENSES.md. Trademarks belong to their respective owners;
// use for identification only.
import type { BrandIconProps } from "./types";

export function NextLogo({ size = 16, className }: BrandIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 256 256"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs><linearGradient id="next-SVGrDou6dwg" x1="55.633%" x2="83.228%" y1="56.385%" y2="96.08%"><stop offset="0%" stopColor="#fff"/><stop offset="100%" stopColor="#fff" stopOpacity="0"/></linearGradient><linearGradient id="next-SVG9onTObtB" x1="50%" x2="49.953%" y1="0%" y2="73.438%"><stop offset="0%" stopColor="#fff"/><stop offset="100%" stopColor="#fff" stopOpacity="0"/></linearGradient><circle id="next-SVGN5eQqeMK" cx="128" cy="128" r="128"/></defs><mask id="next-SVGMX2wGdvm" fill="#fff"><use href="#next-SVGN5eQqeMK"/></mask><g mask="url(#next-SVGMX2wGdvm)"><circle cx="128" cy="128" r="128"/><path fill="url(#next-SVGrDou6dwg)" d="M212.634 224.028L98.335 76.8H76.8v102.357h17.228V98.68L199.11 234.446a128 128 0 0 0 13.524-10.418"/><path fill="url(#next-SVG9onTObtB)" d="M163.556 76.8h17.067v102.4h-17.067z"/></g>
    </svg>
  );
}
