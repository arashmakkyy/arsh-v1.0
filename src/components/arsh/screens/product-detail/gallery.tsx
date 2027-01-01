import { ChevronLeft, ChevronRight } from "lucide-react";
import { focusRing } from "./classes";
import { fill } from "./labels";
import type { ProductModel } from "./state";

export function StorefrontGallery({ model }: { model: ProductModel }) {
  const { labels, finish } = model;
  const photos = finish.images;
  const index = Math.min(model.photoIndex, photos.length - 1);
  return (
<div className="min-w-0 flex-1">
  <div className="relative aspect-square overflow-hidden rounded-[24px] bg-surface-muted max-[899px]:aspect-auto max-[899px]:h-[calc(100vw-52px)] min-[900px]:aspect-[496/488]">
    <img
      src={photos[index]?.src}
      alt={photos[index]?.alt ?? ""}
      className="size-full object-cover"
    />
    <button
      type="button"
      aria-label={labels.previousPhoto}
      onClick={() =>
        model.setPhotoIndex((index - 1 + photos.length) % photos.length)
      }
      className={`absolute start-3.5 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-surface/90 text-foreground shadow-resting transition-opacity hover:opacity-100 opacity-0 focus:opacity-100 ${focusRing}`}
    >
      <ChevronLeft className="size-5 rtl:-scale-x-100" strokeWidth={1.6} aria-hidden />
    </button>
    <button
      type="button"
      aria-label={labels.nextPhoto}
      onClick={() => model.setPhotoIndex((index + 1) % photos.length)}
      className={`absolute end-3.5 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-surface/90 text-foreground shadow-resting transition-opacity hover:opacity-100 opacity-0 focus:opacity-100 ${focusRing}`}
    >
      <ChevronRight className="size-5 rtl:-scale-x-100" strokeWidth={1.6} aria-hidden />
    </button>
  </div>
  <div className="mt-2.5 flex gap-2">
    {photos.map((photo, i) => (
      <button
        key={`${photo.src}-${i}`}
        type="button"
        aria-label={fill(labels.showPhoto, { index: i + 1, total: photos.length })}
        aria-current={i === index ? "true" : undefined}
        onClick={() => model.setPhotoIndex(i)}
        className={`size-[72px] shrink-0 overflow-hidden rounded-2xl bg-surface-muted ${focusRing} ${
          i === index ? "ring-2 ring-accent ring-offset-2 ring-offset-surface" : ""
        }`}
      >
        <img src={photo.src} alt="" className="size-full object-cover" />
      </button>
    ))}
  </div>
</div>

  );
}
