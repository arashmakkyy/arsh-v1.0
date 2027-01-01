import { ImagePlus, Trash2, X } from "lucide-react";
import { useRef, useState } from "react";
import { fieldLabel, focusRing, inputClass } from "./classes";
import { fill } from "./labels";
import type { ProductModel } from "./state";
import { Segmented } from "./ui";
import { ChannelsCard, VariantsCard } from "./variants";

function Photos({ model }: { model: ProductModel }) {
  const { labels } = model;
  const all = model.product.finishes.flatMap((f) =>
    f.images.map((img) => ({ ...img, finishId: f.id })),
  );
  const ordered = model.photoOrder
    .map((src) => all.find((p) => p.src === src))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .filter((p) => !model.removedPhotos.has(p.src));
  const photos = ordered.length > 0 ? ordered : all.slice(0, 1);
  const [active, setActive] = useState(0);
  const dragIndex = useRef<number | null>(null);
  const current = photos[Math.min(active, photos.length - 1)]!;

  const move = (from: number, to: number) => {
    if (to < 0 || to >= photos.length || from === to) return;
    const next = [...photos];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item!);
    const rest = model.photoOrder.filter((src) => !next.some((p) => p.src === src));
    model.setPhotoOrder([...next.map((p) => p.src), ...rest]);
    setActive(to);
    model.touch();
  };

  return (
    <div className="w-full shrink-0 min-[1080px]:-mt-px min-[1080px]:w-[280px]">
      <div className="relative aspect-[4/3] w-full overflow-hidden min-[1080px]:aspect-square rounded-2xl border border-border bg-surface-muted">
        <img src={current.src} alt={current.alt} className="size-full object-cover max-[1079px]:scale-[1.25]" />
        {active === 0 ? (
          <span className="absolute bottom-3 start-3 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-foreground shadow-resting">
            {labels.cover}
          </span>
        ) : null}
        <button
          type="button"
          aria-label={labels.removePhoto}
          onClick={() => {
            model.setRemovedPhotos(new Set(model.removedPhotos).add(current.src));
            setActive(0);
            model.touch();
          }}
          className={`absolute bottom-3 end-3 grid size-8 place-items-center rounded-[14px] max-[1079px]:size-11 max-[1079px]:rounded-2xl bg-surface text-secondary shadow-resting transition-colors hover:text-foreground ${focusRing}`}
        >
          <Trash2 className="size-4" strokeWidth={1.6} aria-hidden />
        </button>
      </div>
      <div className="mt-[13px] flex items-center gap-[6px] min-[1080px]:mt-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-[6px] overflow-hidden [mask-image:linear-gradient(to_right,black_calc(100%-24px),transparent)] rtl:[mask-image:linear-gradient(to_left,black_calc(100%-24px),transparent)]">
        {photos.map((photo, index) => (
          <button
            key={`${photo.src}-${index}`}
            type="button"
            draggable
            aria-label={
              index === 0
                ? `${fill(labels.photoOf, { index: index + 1, total: photos.length })}, ${labels.cover.toLowerCase()}`
                : fill(labels.photoOf, { index: index + 1, total: photos.length })
            }
            aria-current={index === active ? "true" : undefined}
            onClick={() => setActive(index)}
            onDragStart={() => {
              dragIndex.current = index;
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragIndex.current !== null) move(dragIndex.current, index);
              dragIndex.current = null;
            }}
            onKeyDown={(e) => {
              if (e.altKey && e.key === "ArrowLeft") move(index, index - 1);
              if (e.altKey && e.key === "ArrowRight") move(index, index + 1);
              if (e.key === "Delete") {
                model.setRemovedPhotos(new Set(model.removedPhotos).add(photo.src));
                model.touch();
              }
            }}
            className={`size-11 shrink-0 overflow-hidden rounded-[8px] border bg-surface-muted ${focusRing} ${
              index === active ? "border-accent ring-1 ring-accent" : "border-border"
            }`}
          >
            <img src={photo.src} alt="" className="size-full object-cover" draggable={false} />
          </button>
        ))}
        </div>
        <button
          type="button"
          aria-label={labels.addPhoto}
          className={`grid h-8 w-[42px] shrink-0 place-items-center rounded-[14px] border border-border bg-surface text-secondary shadow-resting transition-colors hover:text-foreground ${focusRing}`}
        >
          <ImagePlus className="size-4" strokeWidth={1.6} aria-hidden />
        </button>
      </div>
    </div>
  );
}

export function Overview({ model }: { model: ProductModel }) {
  const { labels } = model;
  const [tagDraft, setTagDraft] = useState("");

  return (
    <div className="mx-auto w-full max-w-[920px] px-4 pb-[53px] pt-[37px] max-[699px]:pt-[43px] min-[700px]:px-6 min-[1080px]:px-0 min-[1080px]:pt-[51px]">
      <div className="flex flex-col gap-6 min-[1080px]:flex-row min-[1080px]:gap-6">
        <Photos model={model} />
        <div className="min-w-0 flex-1">
          <label className={`${fieldLabel} block`} htmlFor="pd-title">
            {labels.title}
          </label>
          <input
            id="pd-title"
            value={model.title}
            onChange={(e) => {
              model.setTitle(e.target.value);
              model.touch();
            }}
            className={`${inputClass} mt-[5px] max-[1079px]:h-11 min-[1080px]:mt-[6px]`}
          />

          <p className={`${fieldLabel} mt-[25px] min-[1080px]:mt-5`}>{labels.status}</p>
          <div className="mt-1 flex flex-wrap items-center gap-3 min-[1080px]:mt-2">
            <Segmented
              label={labels.status}
              value={model.status}
              onChange={(id) => {
                model.setStatus(id as typeof model.status);
                model.touch();
              }}
              options={[
                { id: "active", label: labels.active },
                { id: "draft", label: labels.draft },
                { id: "archived", label: labels.archived },
              ]}
            />
          </div>

          <label className={`${fieldLabel} mt-7 block min-[1080px]:mt-5`} htmlFor="pd-description">
            {labels.description}
          </label>
          <textarea
            id="pd-description"
            value={model.description}
            rows={3}
            onChange={(e) => {
              model.setDescription(e.target.value);
              model.touch();
            }}
            className="mt-[3px] h-[84px] min-[1080px]:mt-2 w-full resize-none rounded-[14px] border border-border bg-surface px-3 py-2.5 text-sm leading-[19px] text-foreground shadow-resting outline-none transition-colors placeholder:text-muted focus:border-accent"
          />
          <p className="mt-2.5 text-xs leading-[17px] text-muted min-[1080px]:mt-2">
            <bdi dir="ltr">{fill(labels.charactersAim, { count: model.description.length })}</bdi>
          </p>

          <p className={`${fieldLabel} mt-5 min-[1080px]:mt-[14px]`}>{labels.tags}</p>
          <div className="mt-2 flex min-h-[41px] flex-wrap items-center gap-1.5 rounded-[14px] border border-border bg-surface px-2 py-[5px] shadow-resting focus-within:border-accent">
            {model.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex h-7 items-center gap-1 rounded-full bg-surface-muted ps-2.5 pe-1 text-sm text-foreground"
              >
                <bdi dir="ltr">{tag}</bdi>
                <button
                  type="button"
                  aria-label={`Remove ${tag}`}
                  onClick={() => {
                    model.setTags(model.tags.filter((t) => t !== tag));
                    model.touch();
                  }}
                  className={`grid size-[22px] place-items-center rounded-full text-muted hover:text-foreground ${focusRing}`}
                >
                  <X className="size-3" strokeWidth={1.8} aria-hidden />
                </button>
              </span>
            ))}
            <input
              aria-label={labels.addTag}
              value={tagDraft}
              onChange={(e) => setTagDraft(e.target.value)}
              onKeyDown={(e) => {
                if ((e.key === "Enter" || e.key === ",") && tagDraft.trim()) {
                  e.preventDefault();
                  model.setTags([...model.tags, tagDraft.trim()]);
                  setTagDraft("");
                  model.touch();
                }
              }}
              className="h-7 min-w-[90px] flex-1 bg-transparent px-1 text-sm text-foreground outline-none"
            />
          </div>

        </div>
      </div>

      <VariantsCard model={model} />
      <ChannelsCard model={model} />
    </div>
  );
}
