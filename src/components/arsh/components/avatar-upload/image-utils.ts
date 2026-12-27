export const CROP_DIAMETER = 184;
export const MAX_ZOOM = 3;

export interface CropState {
  file: File;
  url: string;
  width: number;
  height: number;
  zoom: number;
  /** Offset of the photo centre from the circle centre, in px at crop size. */
  x: number;
  y: number;
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

export function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    const mb = bytes / (1024 * 1024);
    return `${Number.isInteger(mb) ? mb : mb.toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

const TYPE_NAMES: Record<string, string> = {
  "image/png": "PNG",
  "image/jpeg": "JPG",
  "image/webp": "WebP",
  "image/gif": "GIF",
  "image/avif": "AVIF",
  "image/svg+xml": "SVG",
};

export function typeName(mime: string): string {
  return TYPE_NAMES[mime] ?? mime.split("/")[1]?.toUpperCase() ?? mime;
}

export function hintFor(accept: string[], maxSize: number): string {
  const names = accept.map(typeName);
  const list =
    names.length > 1 ? `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}` : names[0];
  return `${list}, up to ${formatSize(maxSize)}`;
}

/** Displayed photo size (px) inside the 184px crop circle at the given zoom. */
export function displaySize(crop: Pick<CropState, "width" | "height" | "zoom">) {
  const base = CROP_DIAMETER / Math.min(crop.width, crop.height);
  return { w: crop.width * base * crop.zoom, h: crop.height * base * crop.zoom, base };
}

export function clampOffset(crop: CropState, x: number, y: number) {
  const { w, h } = displaySize(crop);
  const maxX = Math.max(0, (w - CROP_DIAMETER) / 2);
  const maxY = Math.max(0, (h - CROP_DIAMETER) / 2);
  return {
    x: Math.min(maxX, Math.max(-maxX, x)),
    y: Math.min(maxY, Math.max(-maxY, y)),
  };
}

/** Rubber-band: past an edge the photo follows at a falling rate, capped at a quarter circle. */
export function rubberBand(crop: CropState, x: number, y: number) {
  const clamped = clampOffset(crop, x, y);
  const cap = CROP_DIAMETER / 4;
  const soften = (value: number, limit: number) => {
    const over = value - limit;
    return limit + Math.sign(over) * cap * (1 - Math.exp(-Math.abs(over) / cap));
  };
  return { x: soften(x, clamped.x), y: soften(y, clamped.y) };
}

export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("decode"));
    img.src = url;
  });
}

/** Draw the cropped square once into a canvas at outputSize. */
export async function cropToBlob(crop: CropState, outputSize: number): Promise<Blob> {
  const img = await loadImage(crop.url);
  const { base } = displaySize(crop);
  const scale = base * crop.zoom; // displayed px per source px
  const side = CROP_DIAMETER / scale; // source px covered by the circle
  const sx = crop.width / 2 - crop.x / scale - side / 2;
  const sy = crop.height / 2 - crop.y / scale - side / 2;
  const canvas = document.createElement("canvas");
  canvas.width = outputSize;
  canvas.height = outputSize;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("decode");
  ctx.drawImage(img, sx, sy, side, side, 0, 0, outputSize, outputSize);
  const isPng = crop.file.type === "image/png";
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("decode"))),
      isPng ? "image/png" : "image/jpeg",
      isPng ? undefined : 0.92,
    );
  });
}
