# Image Generation

An image studio where each image forms on a dot matrix: a soft halftone wave breathes across the grid, the dots take the colours of the coming photo and grow into a coloured halftone, then blur away into the sharp photo. One large canvas with a mono size label, a filmstrip of four variations, a prompt bar with model and ratio, and upscale with a sweeping dot band, vary or download, with real provider marks and a built-in simulation.

## When to use

- A text-to-image feature inside a product: marketing asset tools, listing photo helpers, slide or doc illustration.
- Any flow where people compare a few candidates and continue with one (upscale, vary, download).
- Prototyping an image model integration before the backend exists, using the built-in simulation.

## When not to use

- A full canvas editor with layers, masks and inpainting; build on a canvas library instead.
- Drawing a sketch to turn into an image; use sketch-to-image.
- Showing a single image with a loading state and no generation controls; use blur-image.

## Installation

```bash
npx shadcn@latest add @arsh/image-generation
```

Installs the component plus the `arsh-brand-icons` and `arsh-motion-tokens` bootstrap items. Requires the Arsh foundation tokens in the host app.

## Usage

```tsx
import { ImageGeneration } from "@/components/arsh/components/image-generation";

export function Studio() {
  return (
    <ImageGeneration
      onGenerate={async (request, { signal, onProgress }) => {
        const job = await fetch("/api/images", {
          method: "POST",
          signal,
          body: JSON.stringify({
            prompt: request.prompt,
            model: request.model.id,
            size: `${request.aspect.width}x${request.aspect.height}`,
            seedFrom: request.variationOf?.id,
          }),
        }).then((response) => response.json());
        onProgress(1);
        return {
          id: job.id,
          src: job.url,
          alt: request.prompt,
          width: request.aspect.width,
          height: request.aspect.height,
        };
      }}
      onDownload={(image) => window.open(image.src)}
    />
  );
}
```

With no props it runs a local simulation on sample scenes and generates once when scrolled into view.

## API reference

### ImageGeneration

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `prompt` | `string` | – | Controlled prompt. Pair with `onPromptChange`. |
| `defaultPrompt` | `string` | `"Mediterranean summer on 35mm film"` | Starting prompt when uncontrolled. |
| `onPromptChange` | `(prompt: string) => void` | – | Fires as the person types or picks a suggestion. |
| `models` | `ImageGenerationModel[]` | `imageGenerationModels` | Models offered as chips: `{ id, name, mark? }`. The chosen chip shows its name; the others collapse to their 16px mark with a tooltip. Defaults are GPT Image, Gemini Image and Grok Imagine with real provider marks. |
| `model` / `defaultModel` / `onModelChange` | `string` | first model | Controlled or starting model id. |
| `aspectRatios` | `ImageGenerationAspect[]` | `1:1, 4:5, 16:9` | Output shapes: `{ id, label, width, height }`. Width and height are the pixels a generation returns, drive the canvas shape and show in the size label. |
| `aspectRatio` / `defaultAspectRatio` / `onAspectRatioChange` | `string` | first ratio | Before the first generation the canvas springs to the new shape; after that the shape applies to the next generation and the current batch keeps its own. |
| `onGenerate` | `(request, context) => Promise<ImageGenerationImage>` | `simulateImageGeneration` | Produces one image. Called once per variation, in parallel, for Generate, Vary (`request.variationOf` is set) and Retry. Report progress 0–1, optionally with a preview URL: the dots sample their colours from it and dissolve into it over the last fifth. Reject to mark that variation failed; the signal aborts on Stop or Escape. |
| `onUpscale` | `(image, context) => Promise<ImageGenerationImage>` | `simulateImageUpscale` | Upscales the canvas image. Return the new image with width and height; the size label updates. |
| `onDownload` | `(image) => void` | – | Replaces the built-in download, which saves `image.src` with a file name built from the prompt, index and size. |
| `onSelect` | `(image \| null) => void` | – | Fires with the image on the canvas: picking a finished variation, the shown variation finishing, an upscale finishing, and `null` when a new batch starts. |
| `suggestions` | `string[]` | `["Villa", "Drive", "Island"]` | Prompts offered on the empty canvas before the first generation. |
| `autoGenerate` | `boolean` | `true` with the simulation, `false` with `onGenerate` | Generates once when the card first scrolls into view, unless someone has already touched it. |
| `placeholder` | `string` | `"Describe the image you want"` | Prompt placeholder. |
| `labels` | `Partial<ImageGenerationLabels>` | English | Override any UI string for i18n. |
| `className` | `string` | – | Class on the card. |

`ImageGenerationImage` is `{ id, src, alt, width, height, seed?, seconds?, upscaled? }`; seed and seconds show in the status pill when present. `ImageGenerationRequest` is `{ prompt, model, aspect, index, variationOf? }`.

### simulateImageGeneration / simulateImageUpscale

The built-in generators, exported so you can wrap them in tests or demos. The generator picks sample scenes that match the prompt, reports the scene as the preview and frame-by-frame progress over about five seconds. Nothing is sent anywhere. Pass your own artwork as the third argument — `simulateImageGeneration(request, context, scenes)` with `ImageGenerationScene[]` (`src`, `alt`, prompt `keys`); without it, oklch gradient placeholders are used.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Cmd/Ctrl + Enter | Generate from the prompt field. |
| Arrow keys | Move between model chips or aspect chips, and between variations in the filmstrip (each one shows on the canvas as focus lands). RTL-aware. |
| Escape | Stop a running generation; finished images are kept. |
| Tab | The chosen variation, Upscale, Vary, Download, then the prompt, model, aspect and Generate. |

## Accessibility

- Model and aspect chips and the filmstrip are radio groups with a roving tab stop; collapsed model chips keep their name as the accessible label and in a tooltip.
- The canvas is labelled with the image description once done, or with the variation's state while it generates, fails or stops; each thumbnail names its number and state.
- A polite live region reports starts, finishes, failures, picks, upscales and downloads, and says when results are simulated.
- Status is never color alone: failures pair a danger icon with "Failed" and the error, stops a square icon with "Stopped", the chosen thumbnail an accent ring with `aria-checked`, progress a spinner with a percentage.
- Icon-only actions at narrow widths keep Upscale, Vary and Download as their accessible names.

## Motion

- Each image loads on a canvas of small neutral dots at device pixel ratio. A soft radial halftone wave breathes and wanders across the grid; a blurred twin glows like a lens.
- From 20% the dots take the colour of the coming photo at their cell (preview downscaled to the grid, cover fitted) and grow by the photo's darkness, so by 78% the image reads as a coloured halftone.
- Over the last fifth the dots fade while the photo sharpens out of them from 12px blur and 4% zoom. The filmstrip thumbnails run their own small dot fields.
- Upscale sweeps a vertical band of halftone dots in the photo's colours: soft ahead of it, sharp behind it. The status pill carries a 3×3 dot spinner with a mono percentage; pills crossfade by key.
- The canvas springs to a new aspect ratio. Labels that change inside buttons are stacked in one cell and crossfade, so no button changes width.
- Reduced motion draws a still dot grid, crossfades the photo in by progress, keeps the spinner still and drops the upscale sweep.

## Responsive & RTL

- The card fills its container up to 600px. The canvas keeps the batch's ratio and caps its height at 440px, so portrait shapes stay compact.
- Below 500px of card width the card goes borderless and the actions drop their labels to icons, so the four thumbnails always fit beside them.
- Below 440px the model chips and Generate share the first row of the prompt bar and the ratio chips move to a second.
- Fully logical layout: pills, filmstrip, chips and arrows mirror under `dir="rtl"`; Latin prompt text, model names, sizes and seeds are bidi-isolated.

## Notes for AI agents

- Wire `onGenerate` to your image API; it runs once per variation, so a provider that returns four images per call can be wrapped by caching one request and resolving each `request.index` from it.
- Use `request.variationOf` to pass a seed or reference image for Vary. Return width and height so the size label and file names show the real size.
- Keep model names to what your backend actually serves; the defaults are generic product names with provider marks. Pass `mark` as any React node for custom models.
- Pair with a gallery or asset picker by listening to `onSelect`; the component holds only the current batch.
- A cross-origin preview without CORS keeps the neutral dots; serve previews with CORS headers for the coloured halftone.
