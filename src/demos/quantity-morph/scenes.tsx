import { SALMON_SRC, TASTING_SRC, WINE_SRC } from "./scenes-data";

/** Painterly procedural food thumbnails for the demo menu (generated art). */
function Thumb({ src }: { src: string }) {
  return <img src={src} alt="" aria-hidden="true" className="size-full object-cover" draggable={false} />;
}

export function SalmonThumb() {
  return <Thumb src={SALMON_SRC} />;
}

export function TastingThumb() {
  return <Thumb src={TASTING_SRC} />;
}

export function WineThumb() {
  return <Thumb src={WINE_SRC} />;
}
