import { useEffect, useRef, useState } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { Composer } from "./composer";
import { Filmstrip } from "./controls";
import {
  DEFAULT_PROMPT,
  DEFAULT_SUGGESTIONS,
  imageGenerationAspects,
  imageGenerationModels,
  simulateImageGeneration,
  simulateImageUpscale,
} from "./simulation";
import { Stage } from "./stage";
import { useStudio } from "./use-studio";
import {
  DEFAULT_LABELS,
  type ImageGenerationAspect,
  type ImageGenerationGenerator,
  type ImageGenerationImage,
  type ImageGenerationLabels,
  type ImageGenerationModel,
  type ImageGenerationUpscaler,
} from "./types";

export interface ImageGenerationProps {
  prompt?: string;
  defaultPrompt?: string;
  onPromptChange?: (prompt: string) => void;
  models?: ImageGenerationModel[];
  model?: string;
  defaultModel?: string;
  onModelChange?: (id: string) => void;
  aspectRatios?: ImageGenerationAspect[];
  aspectRatio?: string;
  defaultAspectRatio?: string;
  onAspectRatioChange?: (id: string) => void;
  onGenerate?: ImageGenerationGenerator;
  onUpscale?: ImageGenerationUpscaler;
  onDownload?: (image: ImageGenerationImage) => void;
  onSelect?: (image: ImageGenerationImage | null) => void;
  suggestions?: string[];
  autoGenerate?: boolean;
  placeholder?: string;
  labels?: Partial<ImageGenerationLabels>;
  className?: string;
}

/**
 * Image studio: one canvas where each image forms on a dot matrix, a
 * filmstrip of four variations beside Upscale / Vary / Download, and a
 * prompt bar with model and aspect chips. Runs a local simulation with
 * no props.
 */
export function ImageGeneration(props: ImageGenerationProps) {
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const reduced = useReducedMotion() ?? false;
  const models = props.models ?? imageGenerationModels;
  const aspects = props.aspectRatios ?? imageGenerationAspects;
  const [promptState, setPromptState] = useState(props.defaultPrompt ?? DEFAULT_PROMPT);
  const [modelState, setModelState] = useState(props.defaultModel ?? models[0]!.id);
  const [aspectState, setAspectState] = useState(props.defaultAspectRatio ?? aspects[0]!.id);
  const prompt = props.prompt ?? promptState;
  const model = models.find((m) => m.id === (props.model ?? modelState)) ?? models[0]!;
  const aspect = aspects.find((a) => a.id === (props.aspectRatio ?? aspectState)) ?? aspects[0]!;
  const [saved, setSaved] = useState(false);
  const [frameWidth, setFrameWidth] = useState(582);
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const autoRan = useRef(false);

  const studio = useStudio({
    prompt,
    model,
    aspect,
    generate: props.onGenerate ?? simulateImageGeneration,
    upscale: props.onUpscale ?? simulateImageUpscale,
    simulated: !props.onGenerate,
    onSelect: props.onSelect,
  });
  const { batch, selected } = studio;
  const current = batch[selected]!;
  const stageAspect = studio.batchAspect ?? aspect;
  const ratio = stageAspect.width / stageAspect.height;
  const stageWidth = Math.min(frameWidth, 440 * ratio);
  const stageHeight = Math.min(440, stageWidth / ratio);
  const finalWidth = stageHeight >= 440 ? 440 * ratio : stageWidth;
  const canAct = current.status === "done" && !!current.image && !studio.upscaling;

  useEffect(() => {
    const frame = frameRef.current!;
    const ro = new ResizeObserver(() => setFrameWidth(frame.clientWidth));
    ro.observe(frame);
    setFrameWidth(frame.clientWidth);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const auto = props.autoGenerate ?? !props.onGenerate;
    if (!auto || autoRan.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !touched.current && !autoRan.current) {
          autoRan.current = true;
          studio.startBatch();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(rootRef.current!);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setPrompt = (next: string) => {
    touched.current = true;
    setPromptState(next);
    props.onPromptChange?.(next);
  };

  const download = () => {
    if (!current.image) return;
    if (props.onDownload) props.onDownload(current.image);
    else {
      const slug = prompt.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "image";
      const a = document.createElement("a");
      a.href = current.image.src;
      a.download = `${slug}-${selected + 1}-${current.image.width}x${current.image.height}.svg`;
      a.click();
    }
    setSaved(true);
    studio.setAnnouncement(`Downloaded image ${selected + 1}.`);
    window.setTimeout(() => setSaved(false), 1800);
  };

  return (
    <Tooltip.Provider>
      <div
        ref={rootRef}
        className={`@container w-full max-w-[600px] rounded-[20px] border border-[var(--border-subtle)] bg-[var(--surface)] p-2 text-[13px] text-[var(--foreground)] shadow-[var(--shadow-resting)] @max-[500px]:border-0 @max-[500px]:bg-transparent @max-[500px]:p-0 @max-[500px]:shadow-none ${props.className ?? ""}`}
        onKeyDown={(e) => {
          if (e.key === "Escape" && studio.generating) studio.stop();
        }}
      >
        <div ref={frameRef} className="flex justify-center">
          <motion.div
            initial={false}
            animate={{ width: finalWidth, height: stageHeight }}
            transition={pickTransition(reduced, motionTokens.spring.gentle)}
            className="shrink-0"
          >
            <Stage
              variation={current}
              progress={studio.progress[selected]!}
              aspect={stageAspect}
              labels={labels}
              suggestions={props.suggestions ?? DEFAULT_SUGGESTIONS}
              started={studio.started}
              upscaling={studio.upscaling}
              upscalePct={studio.upscalePct}
              upscaleProgress={studio.upscaleProgress}
              reduced={reduced}
              onSuggestion={setPrompt}
              onRetry={() => studio.retry(selected)}
            />
          </motion.div>
        </div>

        <Filmstrip
          batch={batch}
          selected={selected}
          progress={studio.progress}
          prompt={prompt}
          labels={labels}
          reduced={reduced}
          canAct={canAct}
          upscaling={studio.upscaling}
          generating={studio.generating}
          saved={saved}
          onPick={(i) => {
            touched.current = true;
            studio.pick(i);
          }}
          onUpscale={() => void studio.runUpscale()}
          onVary={() => studio.startBatch(current.image)}
          onDownload={download}
        />
        <Composer
          prompt={prompt}
          placeholder={props.placeholder ?? "Describe the image you want"}
          labels={labels}
          models={models}
          model={model}
          aspects={aspects}
          aspect={aspect}
          generating={studio.generating}
          doneCount={studio.doneCount}
          reduced={reduced}
          onPrompt={setPrompt}
          onModel={(id) => {
            touched.current = true;
            setModelState(id);
            props.onModelChange?.(id);
          }}
          onAspect={(id) => {
            touched.current = true;
            setAspectState(id);
            props.onAspectRatioChange?.(id);
          }}
          onSubmit={() => {
            touched.current = true;
            if (studio.generating) studio.stop();
            else studio.startBatch();
          }}
        />
        <span aria-live="polite" className="sr-only">
          {studio.announcement}
        </span>
      </div>
    </Tooltip.Provider>
  );
}
