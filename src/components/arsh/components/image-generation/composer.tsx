import { motion } from "motion/react";
import { Sparkles, Square } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { ACCENT_BG, AspectGlyph, Chip, ChipGroup, StableLabel } from "./parts";
import type {
  ImageGenerationAspect,
  ImageGenerationLabels,
  ImageGenerationModel,
} from "./types";

interface ComposerProps {
  prompt: string;
  placeholder: string;
  labels: ImageGenerationLabels;
  models: ImageGenerationModel[];
  model: ImageGenerationModel;
  aspects: ImageGenerationAspect[];
  aspect: ImageGenerationAspect;
  generating: boolean;
  doneCount: number;
  reduced: boolean;
  onPrompt: (prompt: string) => void;
  onModel: (id: string) => void;
  onAspect: (id: string) => void;
  onSubmit: () => void;
}

export function Composer(props: ComposerProps) {
  const { labels, models, model, aspects, aspect, reduced } = props;
  const studio = { generating: props.generating, doneCount: props.doneCount };
  return (
<form
  className="rounded-xl bg-[color-mix(in_oklab,var(--foreground)_3.5%,var(--surface))] ring-1 ring-[var(--border-subtle)]"
  onSubmit={(e) => {
    e.preventDefault();
    props.onSubmit();
  }}
>
  <textarea
    aria-label={labels.prompt}
    value={props.prompt}
    rows={2}
    placeholder={props.placeholder}
    onChange={(e) => props.onPrompt(e.target.value)}
    onKeyDown={(e) => {
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (!props.generating) props.onSubmit();
      }
    }}
    className="h-[52px] w-full resize-none rounded-t-xl bg-transparent px-3.5 pt-3 pb-0.5 text-[13px] leading-5 text-[var(--foreground)] outline-none placeholder:text-[var(--text-muted)] @max-[500px]:text-[15px]"
  />
  <div className="flex flex-wrap items-center gap-y-1 px-2 pt-1 pb-1.5 ps-2">
    <ChipGroup
      label={labels.model}
      value={model.id}
      ids={models.map((m) => m.id)}
      onChange={props.onModel}
    >
      {({ register, tabIndex, onKeyDown }) =>
        models.map((m) => (
          <Chip
            key={m.id}
            ref={register(m.id)}
            selected={m.id === model.id}
            tooltip={m.name}
            reduced={reduced}
            tabIndex={tabIndex(m.id)}
            aria-label={m.name}
            onKeyDown={onKeyDown(m.id)}
            onClick={() => props.onModel(m.id)}
            className="px-[7px]"
          >
            <span className="flex size-4 shrink-0 items-center justify-center [&_svg]:size-4">
              {m.mark}
            </span>
            <motion.span
              initial={false}
              animate={{
                width: m.id === model.id ? "auto" : 0,
                opacity: m.id === model.id ? 1 : 0,
              }}
              transition={pickTransition(reduced, motionTokens.spring.responsive)}
              className="overflow-hidden whitespace-nowrap"
            >
              <bdi className="ps-[3px] pe-1.5">{m.name}</bdi>
            </motion.span>
          </Chip>
        ))
      }
    </ChipGroup>
    <span aria-hidden="true" className="mx-1 h-4 w-px bg-[var(--border)] @max-[440px]:hidden" />
    <div className="@max-[440px]:order-3 @max-[440px]:w-full">
      <ChipGroup
        label={labels.aspectRatio}
        value={aspect.id}
        ids={aspects.map((a) => a.id)}
        onChange={props.onAspect}
      >
        {({ register, tabIndex, onKeyDown }) =>
          aspects.map((a) => (
            <Chip
              key={a.id}
              ref={register(a.id)}
              selected={a.id === aspect.id}
              reduced={reduced}
              tabIndex={tabIndex(a.id)}
              aria-label={`${a.label}, ${a.width} by ${a.height}`}
              onKeyDown={onKeyDown(a.id)}
              onClick={() => props.onAspect(a.id)}
              className="gap-1.5 ps-2 pe-[9px]"
            >
              <AspectGlyph width={a.width} height={a.height} />
              <bdi>{a.label}</bdi>
            </Chip>
          ))
        }
      </ChipGroup>
    </div>
    <button
      type="submit"
      aria-label={studio.generating ? labels.stop : labels.generate}
      className={`ms-auto flex h-[34px] items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] @max-[440px]:flex-1 ${
        studio.generating
          ? "bg-[var(--surface)] text-[var(--foreground)] ring-1 ring-[var(--border)]"
          : `${ACCENT_BG} text-white`
      }`}
    >
      {studio.generating ? (
        <Square size={11} fill="currentColor" />
      ) : (
        <Sparkles size={15} />
      )}
      <StableLabel
        options={[labels.generate, labels.stop]}
        active={studio.generating ? labels.stop : labels.generate}
        reduced={reduced}
      />
      {studio.generating ? (
        <bdi className="font-mono text-[11.5px] text-[var(--text-muted)]">
          {studio.doneCount}/4
        </bdi>
      ) : null}
    </button>
  </div>
</form>
);
}
