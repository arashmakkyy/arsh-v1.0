import { useCallback, useEffect, useRef, useState } from "react";
import { useMotionValue, type MotionValue } from "motion/react";
import type {
  ImageGenerationAspect,
  ImageGenerationGenerator,
  ImageGenerationImage,
  ImageGenerationModel,
  ImageGenerationRequest,
  ImageGenerationUpscaler,
} from "./types";

export type VariationStatus = "empty" | "generating" | "done" | "failed" | "stopped";

export interface Variation {
  status: VariationStatus;
  preview?: string;
  image?: ImageGenerationImage;
  error?: string;
  pct: number;
}

const emptyBatch = (): Variation[] =>
  Array.from({ length: 4 }, () => ({ status: "empty" as const, pct: 0 }));

interface StudioOptions {
  prompt: string;
  model: ImageGenerationModel;
  aspect: ImageGenerationAspect;
  generate: ImageGenerationGenerator;
  upscale: ImageGenerationUpscaler;
  simulated: boolean;
  onSelect?: (image: ImageGenerationImage | null) => void;
}

export function useStudio({ prompt, model, aspect, generate, upscale, simulated, onSelect }: StudioOptions) {
  const [batch, setBatch] = useState<Variation[]>(emptyBatch);
  const [selected, setSelected] = useState(0);
  const [batchAspect, setBatchAspect] = useState<ImageGenerationAspect | null>(null);
  const [upscaling, setUpscaling] = useState(false);
  const [upscalePct, setUpscalePct] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const progress: MotionValue<number>[] = [
    useMotionValue(0),
    useMotionValue(0),
    useMotionValue(0),
    useMotionValue(0),
  ];
  const upscaleProgress = useMotionValue(0);
  const aborts = useRef<(AbortController | null)[]>([null, null, null, null]);
  const requests = useRef<(ImageGenerationRequest | null)[]>([null, null, null, null]);
  const runId = useRef(0);
  const selectedRef = useRef(selected);
  selectedRef.current = selected;
  const batchRef = useRef(batch);
  batchRef.current = batch;

  const patch = useCallback((index: number, next: Partial<Variation>) => {
    setBatch((prev) => prev.map((v, i) => (i === index ? { ...v, ...next } : v)));
  }, []);

  const runOne = useCallback(
    async (index: number, request: ImageGenerationRequest, id: number) => {
      const controller = new AbortController();
      aborts.current[index] = controller;
      requests.current[index] = request;
      progress[index]!.set(0);
      patch(index, { status: "generating", pct: 0, error: undefined, image: undefined, preview: undefined });
      let reported = false;
      const started = performance.now();
      const estimate = window.setInterval(() => {
        if (reported || controller.signal.aborted) return;
        const est = Math.min(0.9, (performance.now() - started) / 6500);
        progress[index]!.set(est);
        patch(index, { pct: Math.round(est * 100) });
      }, 120);
      try {
        const image = await generate(request, {
          signal: controller.signal,
          onProgress: (p, preview) => {
            reported = true;
            const clamped = Math.min(1, Math.max(0, p));
            progress[index]!.set(clamped);
            setBatch((prev) =>
              prev.map((v, i) =>
                i === index
                  ? { ...v, pct: Math.round(clamped * 100), preview: preview ?? v.preview }
                  : v,
              ),
            );
          },
        });
        if (runId.current !== id) return;
        progress[index]!.set(1);
        patch(index, { status: "done", pct: 100, image, preview: image.src });
        if (selectedRef.current === index) onSelect?.(image);
        const done = batchRef.current.filter((v, i) => i === index || v.status === "done").length;
        const failed = batchRef.current.filter((v, i) => i !== index && v.status === "failed").length;
        if (done + failed === 4) {
          setAnnouncement(
            failed
              ? `${done} of 4 images ready, ${failed} failed.`
              : "4 images ready. Pick one to upscale, vary or download.",
          );
        }
      } catch (error) {
        if (runId.current !== id) return;
        if (controller.signal.aborted) {
          patch(index, { status: "stopped" });
        } else {
          const message = error instanceof Error ? error.message : "Generation failed.";
          patch(index, { status: "failed", error: message });
          setAnnouncement(`Image ${index + 1} failed. ${message}`);
        }
      } finally {
        window.clearInterval(estimate);
      }
    },
    // progress motion values are stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [generate, onSelect, patch],
  );

  const startBatch = useCallback(
    (variationOf?: ImageGenerationImage) => {
      const id = ++runId.current;
      aborts.current.forEach((c) => c?.abort());
      setBatchAspect(aspect);
      setSelected(0);
      selectedRef.current = 0;
      onSelect?.(null);
      setAnnouncement(
        simulated ? "Generating 4 images. Results are simulated." : "Generating 4 images.",
      );
      for (let i = 0; i < 4; i++) {
        void runOne(i, { prompt, model, aspect, index: i, variationOf }, id);
      }
    },
    [aspect, model, onSelect, prompt, runOne, simulated],
  );

  const retry = useCallback(
    (index: number) => {
      const request = requests.current[index];
      if (request) void runOne(index, request, runId.current);
    },
    [runOne],
  );

  const stop = useCallback(() => {
    aborts.current.forEach((c) => c?.abort());
    setAnnouncement("Generation stopped. Finished images are kept.");
  }, []);

  const pick = useCallback(
    (index: number) => {
      setSelected(index);
      selectedRef.current = index;
      const v = batchRef.current[index];
      if (v?.status === "done" && v.image) {
        onSelect?.(v.image);
        setAnnouncement(`Image ${index + 1}.`);
      } else if (v?.status === "failed") {
        setAnnouncement(`Image ${index + 1}, failed.`);
      }
    },
    [onSelect],
  );

  const runUpscale = useCallback(async () => {
    const v = batchRef.current[selectedRef.current];
    if (!v?.image || v.status !== "done" || upscaling) return;
    const index = selectedRef.current;
    const controller = new AbortController();
    setUpscaling(true);
    setUpscalePct(0);
    upscaleProgress.set(0);
    try {
      const image = await upscale(v.image, {
        signal: controller.signal,
        onProgress: (p) => {
          upscaleProgress.set(Math.min(1, Math.max(0, p)));
          setUpscalePct(Math.round(Math.min(1, Math.max(0, p)) * 100));
        },
      });
      patch(index, { image, preview: image.src });
      onSelect?.(image);
      setAnnouncement(`Upscaled image ${index + 1} to ${image.width} × ${image.height}.`);
    } catch {
      setAnnouncement("Upscale failed. Try again.");
    } finally {
      setUpscaling(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onSelect, patch, upscale, upscaling]);

  useEffect(() => {
    const controllers = aborts.current;
    return () => controllers.forEach((c) => c?.abort());
  }, []);

  const generating = batch.some((v) => v.status === "generating");
  const doneCount = batch.filter((v) => v.status === "done").length;
  const started = batchAspect !== null;

  return {
    batch,
    selected,
    batchAspect,
    started,
    generating,
    doneCount,
    upscaling,
    upscalePct,
    upscaleProgress,
    progress,
    announcement,
    setAnnouncement,
    startBatch,
    retry,
    stop,
    pick,
    runUpscale,
  };
}
