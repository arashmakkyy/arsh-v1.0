import { CircleAlert, Download, Shuffle, Square, WandSparkles } from "lucide-react";
import { DotField } from "./dot-field";
import { ActionButton } from "./parts";
import type { Variation } from "./use-studio";
import type { ImageGenerationLabels } from "./types";
import type { MotionValue } from "motion/react";

interface FilmstripProps {
  batch: Variation[];
  selected: number;
  progress: MotionValue<number>[];
  prompt: string;
  labels: ImageGenerationLabels;
  reduced: boolean;
  canAct: boolean;
  upscaling: boolean;
  generating: boolean;
  saved: boolean;
  onPick: (index: number) => void;
  onUpscale: () => void;
  onVary: () => void;
  onDownload: () => void;
}

export function Filmstrip(props: FilmstripProps) {
  const { batch, selected, labels, reduced } = props;
  const current = batch[selected]!;
  return (
<div className="flex h-[54px] items-center justify-between gap-2">
  <div
    role="radiogroup"
    aria-label={`${labels.variations}: ${prompt}`}
    className="flex gap-1.5 p-[3px]"
    onKeyDown={(e) => {
      const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
      const dir =
        e.key === "ArrowRight" ? (rtl ? -1 : 1) : e.key === "ArrowLeft" ? (rtl ? 1 : -1) : 0;
      if (!dir) return;
      e.preventDefault();
      const next = (selected + dir + 4) % 4;
      props.onPick(next);
      e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]")[next]?.focus();
    }}
  >
    {batch.map((v, i) => (
      <button
        key={i}
        type="button"
        role="radio"
        aria-checked={i === selected}
        tabIndex={i === selected ? 0 : -1}
        aria-label={
          v.status === "done" && v.image
            ? `Image ${i + 1}, ${v.image.alt}`
            : `Image ${i + 1}, ${v.status === "empty" ? "not generated" : v.status}`
        }
        onClick={() => {
          props.onPick(i);
        }}
        className={`relative size-12 shrink-0 overflow-hidden rounded-xl bg-[color-mix(in_oklab,var(--foreground)_3.5%,var(--surface))] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
          i === selected
            ? "ring-2 ring-[var(--accent)] dark:ring-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)]"
            : "ring-1 ring-[var(--border-subtle)]"
        }`}
      >
        {(v.image?.src ?? v.preview) && v.status !== "empty" ? (
          <img
            src={v.image?.src ?? v.preview}
            alt=""
            draggable={false}
            className={`absolute inset-0 h-full w-full object-cover ${v.status === "failed" ? "opacity-25" : ""}`}
          />
        ) : null}
        <DotField
          progress={props.progress[i]!}
          preview={v.image?.src ?? v.preview}
          reduced={reduced}
          mode={v.status === "generating" ? "generating" : v.status === "done" ? "hidden" : "still"}
          className="absolute inset-0"
        />
        {v.status === "failed" ? (
          <CircleAlert size={17} className="absolute inset-0 m-auto text-[var(--danger)]" />
        ) : null}
        {v.status === "stopped" ? (
          <Square size={12} fill="currentColor" className="absolute inset-0 m-auto text-[var(--text-secondary)]" />
        ) : null}
      </button>
    ))}
  </div>
  <div className="flex h-9 shrink-0 items-center rounded-full bg-[color-mix(in_oklab,var(--foreground)_3.5%,var(--surface))] p-0.5">
    <ActionButton
      icon={<WandSparkles />}
      label={
        props.upscaling
          ? labels.upscaling
          : current.image?.upscaled
            ? labels.upscaled
            : labels.upscale
      }
      options={[labels.upscale, labels.upscaling, labels.upscaled]}
      disabled={!props.canAct || !!current.image?.upscaled}
      reduced={reduced}
      onClick={props.onUpscale}
    />
    <ActionButton
      icon={<Shuffle />}
      label={labels.vary}
      disabled={!props.canAct || props.generating}
      reduced={reduced}
      onClick={props.onVary}
    />
    <ActionButton
      icon={<Download />}
      label={props.saved ? labels.saved : labels.download}
      options={[labels.download, labels.saved]}
      disabled={!props.canAct}
      reduced={reduced}
      onClick={props.onDownload}
    />
  </div>
</div>

);
}

