import { GeminiLogo, GrokLogo, OpenAILogo } from "../../lib/brand-icons";
import type {
  ImageGenerationAspect,
  ImageGenerationGenerator,
  ImageGenerationModel,
  ImageGenerationScene,
  ImageGenerationUpscaler,
} from "./types";

export const imageGenerationModels: ImageGenerationModel[] = [
  { id: "gpt-image", name: "GPT Image", mark: <OpenAILogo size={16} className="text-[var(--accent)]" /> },
  { id: "gemini-image", name: "Gemini Image", mark: <GeminiLogo size={16} /> },
  { id: "grok-imagine", name: "Grok Imagine", mark: <GrokLogo size={16} className="text-[var(--foreground)]" /> },
];

export const imageGenerationAspects: ImageGenerationAspect[] = [
  { id: "1:1", label: "1:1", width: 1024, height: 1024 },
  { id: "4:5", label: "4:5", width: 1024, height: 1280 },
  { id: "16:9", label: "16:9", width: 1536, height: 864 },
];

export const DEFAULT_PROMPT = "Mediterranean summer on 35mm film";
export const DEFAULT_SUGGESTIONS = ["Villa", "Drive", "Island"];

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

// Token-free oklch gradient placeholders; real sample artwork is supplied
// by the host/demo via the `scenes` argument (never baked into the item).
const gradient = (h1: number, h2: number) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800"><defs>` +
      `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0" stop-color="oklch(72% 0.13 ${h1})"/>` +
      `<stop offset="1" stop-color="oklch(42% 0.15 ${h2})"/></linearGradient></defs>` +
      `<rect width="800" height="800" fill="url(#g)"/></svg>`,
  );
const DEFAULT_SCENES: ImageGenerationScene[] = [210, 160, 60, 20].map((h, i) => ({
  src: gradient(h, h + 50),
  alt: `Simulated image ${i + 1}`,
  keys: [],
}));

function sceneFor(
  scenes: ImageGenerationScene[],
  prompt: string,
  index: number,
  variationOf?: string,
) {
  const lower = prompt.toLowerCase();
  const hit = scenes.findIndex((s) => s.keys.some((k) => lower.includes(k)));
  const start = variationOf
    ? Math.max(0, scenes.findIndex((s) => s.alt === variationOf))
    : hit >= 0
      ? hit
      : 0;
  return scenes[(start + index) % scenes.length]!;
}

function run(
  duration: number,
  signal: AbortSignal,
  onProgress: (p: number) => void,
) {
  return new Promise<void>((resolve, reject) => {
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      if (signal.aborted) {
        reject(new DOMException("Stopped", "AbortError"));
        return;
      }
      const t = Math.min(1, (now - start) / duration);
      // Ease so the halftone lingers, then resolves.
      onProgress(t < 0.8 ? t * 0.92 : 0.736 + (t - 0.8) * 1.32);
      if (t >= 1) resolve();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    signal.addEventListener("abort", () => cancelAnimationFrame(raf), { once: true });
  });
}

/**
 * Built-in simulation: picks sample scenes matching the prompt, reports the
 * scene as preview and frame-by-frame progress over roughly five seconds.
 * Nothing is sent anywhere.
 */
export const simulateImageGeneration = async (
  request: Parameters<ImageGenerationGenerator>[0],
  { signal, onProgress }: Parameters<ImageGenerationGenerator>[1],
  scenes: ImageGenerationScene[] = DEFAULT_SCENES,
): ReturnType<ImageGenerationGenerator> => {
  const scene = sceneFor(scenes, request.prompt, request.index, request.variationOf?.alt);
  const seed = 100000 + (hash(`${request.prompt}|${request.model.id}|${request.index}`) % 899999);
  const duration = 4500 + (seed % 1400);
  onProgress(0, scene.src);
  await run(duration, signal, (p) => onProgress(Math.min(1, p), scene.src));
  onProgress(1, scene.src);
  return {
    id: `sim-${seed}`,
    src: scene.src,
    alt: scene.alt,
    width: request.aspect.width,
    height: request.aspect.height,
    seed,
    seconds: Math.round(duration / 100) / 10,
  };
};

export const simulateImageUpscale: ImageGenerationUpscaler = async (
  image,
  { signal, onProgress },
) => {
  await run(1800, signal, onProgress);
  onProgress(1);
  return {
    ...image,
    id: `${image.id}-2x`,
    width: image.width * 2,
    height: image.height * 2,
    upscaled: true,
  };
};
