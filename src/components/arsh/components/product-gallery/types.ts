import type { ReactNode, Ref } from "react";

export interface ProductGalleryImage {
  src: string;
  alt: string;
  srcSet?: string;
}
export interface ProductGalleryColor {
  value: string;
  label: string;
  swatch: string;
  images: ProductGalleryImage[];
  soldOut?: boolean;
}
export interface ProductGallerySize {
  value: string;
  label: string;
  soldOut?: boolean | string[];
}
export interface ProductGalleryLabels {
  color: string;
  size: string;
  selectSize: string;
  soldOut: string;
  photo: string;
  of: string;
  openFullscreen: string;
  close: string;
  previous: string;
  next: string;
  zoomHint: string;
  panHint: string;
  viewer: string;
}
export interface ProductGalleryProps {
  colors: ProductGalleryColor[];
  sizes?: ProductGallerySize[];
  color?: string;
  defaultColor?: string;
  onColorChange?: (color: string) => void;
  size?: string | null;
  defaultSize?: string | null;
  onSizeChange?: (size: string | null) => void;
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  zoom?: number;
  magnifier?: boolean;
  aspectRatio?: number;
  label?: string;
  header?: ReactNode;
  footer?: ReactNode;
  labels?: Partial<ProductGalleryLabels>;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}
export const defaultLabels: ProductGalleryLabels = {
  color: "Color", size: "Size", selectSize: "Select a size", soldOut: "sold out",
  photo: "Photo", of: "of", openFullscreen: "Open fullscreen", close: "Close",
  previous: "Previous photo", next: "Next photo",
  zoomHint: "Click the photo to zoom", panHint: "Move to pan, click to zoom out",
  viewer: "fullscreen viewer",
};
/** Accent that lightens in dark mode so white labels keep contrast. */
export const ACCENT_BG =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(l + 0.08, 0.63)) c h))";
export function isSoldOut(size: ProductGallerySize, color: string): boolean {
  return size.soldOut === true || (Array.isArray(size.soldOut) && size.soldOut.includes(color));
}
