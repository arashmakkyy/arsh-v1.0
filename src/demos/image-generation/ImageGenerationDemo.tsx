import { useRef, useState } from "react";
import {
  ImageGeneration,
  simulateImageGeneration,
  type ImageGenerationGenerator,
} from "../../components/arsh/components/image-generation";
import { demoScenes } from "./scenes-b";

export function ImageGenerationDemo() {
  const [fail, setFail] = useState(false);
  const failRef = useRef(fail);
  failRef.current = fail;

  const generate: ImageGenerationGenerator = async (request, context) => {
    if (failRef.current && request.index === 2) {
      await simulateImageGeneration(request, {
        signal: context.signal,
        onProgress: (p, preview) => context.onProgress(Math.min(p, 0.92), preview),
      }, demoScenes);
      throw new Error("The model timed out. Try again.");
    }
    return simulateImageGeneration(request, context, demoScenes);
  };

  return (
    <div data-accent="blue" className="flex w-full flex-col items-center">
      <ImageGeneration onGenerate={generate} autoGenerate />
      <button
        type="button"
        role="switch"
        aria-checked={fail}
        aria-label="Fail one image"
        onClick={() => setFail((v) => !v)}
        className="mt-4 flex h-[38px] items-center gap-3 text-[13px] text-[var(--foreground)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-full"
      >
        <span
          className={`flex h-6 w-[42px] items-center rounded-full p-[3px] transition-colors ${
            fail
              ? "bg-[var(--accent)] dark:bg-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)]"
              : "bg-[var(--control-track)]"
          }`}
        >
          <span
            className={`size-[18px] rounded-full bg-white shadow transition-transform ${
              fail ? "translate-x-[18px] rtl:-translate-x-[18px]" : ""
            }`}
          />
        </span>
        Fail one image
      </button>
    </div>
  );
}
