import type { ReactNode } from "react";

export interface ImageGenerationModel {
  id: string;
  name: string;
  /** Provider mark, rendered at 16px. Defaults ship real provider marks. */
  mark?: ReactNode;
}

export interface ImageGenerationAspect {
  id: string;
  label: string;
  width: number;
  height: number;
}

export interface ImageGenerationImage {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  seed?: number;
  seconds?: number;
  upscaled?: boolean;
}

export interface ImageGenerationRequest {
  prompt: string;
  model: ImageGenerationModel;
  aspect: ImageGenerationAspect;
  index: number;
  variationOf?: ImageGenerationImage;
}

export interface ImageGenerationContext {
  signal: AbortSignal;
  onProgress: (progress: number, preview?: string) => void;
}

/** Sample artwork for the built-in simulation; hosts supply their own. */
export interface ImageGenerationScene {
  src: string;
  alt: string;
  /** Prompt keywords that select this scene. */
  keys: string[];
}

export type ImageGenerationGenerator = (
  request: ImageGenerationRequest,
  context: ImageGenerationContext,
) => Promise<ImageGenerationImage>;

export type ImageGenerationUpscaler = (
  image: ImageGenerationImage,
  context: ImageGenerationContext,
) => Promise<ImageGenerationImage>;

export interface ImageGenerationLabels {
  prompt: string;
  model: string;
  aspectRatio: string;
  generate: string;
  stop: string;
  upscale: string;
  upscaling: string;
  upscaled: string;
  vary: string;
  download: string;
  saved: string;
  generating: string;
  failed: string;
  stopped: string;
  retry: string;
  empty: string;
  variations: string;
}

export const DEFAULT_LABELS: ImageGenerationLabels = {
  prompt: "Prompt",
  model: "Model",
  aspectRatio: "Aspect ratio",
  generate: "Generate",
  stop: "Stop",
  upscale: "Upscale",
  upscaling: "Upscaling",
  upscaled: "Upscaled",
  vary: "Vary",
  download: "Download",
  saved: "Saved",
  generating: "Generating",
  failed: "Failed",
  stopped: "Stopped",
  retry: "Retry",
  empty: "Describe an image, then generate",
  variations: "Variations",
};
