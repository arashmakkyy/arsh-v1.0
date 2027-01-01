export interface LightboxImage {
  src: string;
  /** Intrinsic width; sets the aspect ratio in grid, zoom, and flight. */
  width: number;
  /** Intrinsic height; sets the aspect ratio in grid, zoom, and flight. */
  height: number;
  alt: string;
  /** First caption line in the viewer. */
  title?: string;
  /** Second caption line in the viewer. */
  caption?: string;
}

export interface LightboxLabels {
  openPhoto: string;
  closeViewer: string;
  previousPhoto: string;
  nextPhoto: string;
  zoomIn: string;
  zoomOut: string;
  allPhotos: string;
  showPhoto: string;
  of: string;
}

export const DEFAULT_LABELS: LightboxLabels = {
  openPhoto: "Open {name}, photo {index} of {total}",
  closeViewer: "Close viewer",
  previousPhoto: "Previous photo",
  nextPhoto: "Next photo",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  allPhotos: "All photos",
  showPhoto: "Show {name}",
  of: "of",
};

export interface LightboxGalleryProps {
  images: LightboxImage[];
  /** Columns are added while each stays at least this wide, in px. Minimum two. */
  minColumnWidth?: number;
  /** Gap between photos in px. */
  gap?: number;
  /** Accessible name of the gallery and its viewer. */
  label?: string;
  labels?: Partial<LightboxLabels>;
  className?: string;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}

/** Fit an image of the given aspect into the viewer stage, matching the reference frame. */
export function frameRect(aspect: number, vw: number, vh: number): Rect {
  const mobile = vw < 640;
  const top = mobile ? 56 : 64;
  const bottom = mobile ? 128 : 140;
  const stageH = vh - top - bottom;
  const maxH = Math.min(680, stageH - 16);
  const maxW = vw - (mobile ? 24 : 32);
  let h = maxH;
  let w = h * aspect;
  if (w > maxW) {
    w = maxW;
    h = w / aspect;
  }
  return { x: (vw - w) / 2, y: top + (stageH - h) / 2, w, h };
}
