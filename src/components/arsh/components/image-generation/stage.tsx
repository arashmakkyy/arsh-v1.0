import { AnimatePresence, motion, useTransform, type MotionValue } from "motion/react";
import { CircleAlert, RotateCcw, Square } from "lucide-react";
import { DotField } from "./dot-field";
import { ACCENT_TEXT, DotSpinner, Pill } from "./parts";
import type { Variation } from "./use-studio";
import type { ImageGenerationAspect, ImageGenerationLabels } from "./types";

interface StageProps {
  variation: Variation;
  progress: MotionValue<number>;
  aspect: ImageGenerationAspect;
  labels: ImageGenerationLabels;
  suggestions: string[];
  started: boolean;
  upscaling: boolean;
  upscalePct: number;
  upscaleProgress: MotionValue<number>;
  reduced: boolean;
  onSuggestion: (suggestion: string) => void;
  onRetry: () => void;
}

export function Stage(props: StageProps) {
  const { variation: v, labels, reduced } = props;
  const src = v.image?.src ?? v.preview;
  const opacity = useTransform(props.progress, [0.84, 1], [0, 1]);
  const blur = useTransform(props.progress, [0.84, 1], [12, 0]);
  const filter = useTransform(blur, (b) => `blur(${b}px)`);
  const scale = useTransform(props.progress, [0.84, 1], [1.04, 1]);
  const sweepClip = useTransform(
    props.upscaleProgress,
    (p) => `inset(0 0 0 ${(p * 100).toFixed(1)}%)`,
  );
  const dims = v.image
    ? `${v.image.width} × ${v.image.height}`
    : `${props.aspect.width} × ${props.aspect.height}`;
  const statusKey = props.upscaling
    ? "upscaling"
    : v.status === "done" && v.image?.upscaled
      ? "upscaled"
      : v.status;

  return (
    <div
      role="img"
      aria-label={
        v.status === "done" && v.image
          ? v.image.alt
          : v.status === "empty"
            ? labels.empty
            : `${labels[v.status === "generating" ? "generating" : v.status === "failed" ? "failed" : "stopped"]}${v.error ? `. ${v.error}` : ""}`
      }
      className="relative h-full w-full overflow-hidden rounded-xl bg-[color-mix(in_oklab,var(--foreground)_3.5%,var(--surface))] ring-1 ring-[var(--border-subtle)]"
    >
      {src && v.status !== "empty" ? (
        <motion.img
          key={src.slice(0, 48) + src.length}
          src={src}
          alt=""
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
          style={
            v.status === "generating"
              ? { opacity, filter, scale }
              : v.status === "failed" || v.status === "stopped"
                ? { opacity: 0.32, filter: "blur(0px)", scale: 1 }
                : { opacity: 1, filter: "blur(0px)", scale: 1 }
          }
          initial={v.status === "done" ? { opacity: 0 } : false}
          animate={v.status === "done" ? { opacity: 1 } : undefined}
          transition={{ duration: reduced ? 0 : 0.2 }}
        />
      ) : null}
      {props.upscaling && src ? (
        <motion.img
          src={src}
          alt=""
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover blur-[7px]"
          style={{ clipPath: sweepClip }}
        />
      ) : null}
      <DotField
        progress={props.upscaling ? props.upscaleProgress : props.progress}
        preview={src}
        reduced={reduced}
        mode={
          props.upscaling
            ? "sweep"
            : v.status === "generating"
              ? "generating"
              : v.status === "done" || v.status === "failed"
                ? "hidden"
                : "still"
        }
        className={`absolute inset-0 ${v.status === "empty" ? "[mask-image:linear-gradient(to_bottom,black,transparent_58%)]" : ""}`}
      />
      {v.status === "empty" ? (
        <div className="absolute inset-x-0 bottom-9 flex flex-col items-center gap-3 px-4">
          <p className="text-center text-[13px] text-[var(--text-secondary)]">{labels.empty}</p>
          <div className="flex flex-wrap justify-center gap-1.5">
            {props.suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => props.onSuggestion(suggestion)}
                className="h-[30px] rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 text-[13px] text-[var(--text-secondary)] shadow-[var(--shadow-resting)] transition-colors outline-none hover:text-[var(--foreground)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <bdi>{suggestion}</bdi>
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {v.status === "failed" ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 px-6 text-center">
          <p className="flex items-center gap-1.5 text-[13px] font-medium text-[var(--foreground)]">
            <CircleAlert size={16} className="text-[var(--danger)]" />
            {labels.failed}
          </p>
          {v.error ? <p className="text-[13px] text-[var(--text-secondary)]">{v.error}</p> : null}
          <button
            type="button"
            onClick={props.onRetry}
            className="mt-1.5 flex h-8 items-center gap-1.5 rounded-full bg-[var(--surface)] px-3.5 text-[13px] font-medium text-[var(--foreground)] shadow-[var(--shadow-raised)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] [&_svg]:size-[15px]"
          >
            <RotateCcw />
            {labels.retry}
          </button>
        </div>
      ) : null}
      <span className="absolute end-2.5 top-2.5">
        <Pill>
          <bdi className="font-mono">{dims}</bdi>
        </Pill>
      </span>
      <span className="absolute bottom-2.5 start-2.5">
        <AnimatePresence mode="wait" initial={false}>
          {statusKey !== "empty" && statusKey !== "failed" ? (
            <motion.span
              key={statusKey}
              className="block"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.15 }}
            >
              <Pill>
                {statusKey === "generating" || statusKey === "upscaling" ? (
                  <>
                    <DotSpinner reduced={reduced} />
                    <span className={ACCENT_TEXT}>
                      {statusKey === "generating" ? labels.generating : labels.upscaling}
                    </span>
                    <bdi className="font-mono text-[var(--text-muted)]">
                      {statusKey === "generating" ? v.pct : props.upscalePct}%
                    </bdi>
                  </>
                ) : statusKey === "upscaled" ? (
                  <bdi>
                    {labels.upscaled} · 2×
                  </bdi>
                ) : statusKey === "stopped" ? (
                  <>
                    <Square size={10} fill="currentColor" />
                    {labels.stopped}
                  </>
                ) : v.image?.seed !== undefined ? (
                  <bdi className="font-mono">
                    seed {v.image.seed} · {v.image.seconds?.toFixed(1)}s
                  </bdi>
                ) : (
                  <bdi className="font-mono">{dims}</bdi>
                )}
              </Pill>
            </motion.span>
          ) : null}
        </AnimatePresence>
      </span>
    </div>
  );
}
