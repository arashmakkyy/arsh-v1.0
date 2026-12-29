import { useState } from "react";
import { ImageTrail } from "../../components/arsh/components/image-trail";
import { DEMO_IMAGES } from "./scenes";

/**
 * Reference scene: a 744x420 surface card; an intro S-curve sweep plays on
 * load, then dragging leaves a trail of square photos. The hint sits at
 * the bottom center. On narrow screens the card chrome drops, the stage
 * runs full-bleed at 360px tall, and photos shrink a little.
 */
export function ImageTrailDemo() {
  const [runId, setRunId] = useState(0);
  return (
    <div className="flex min-h-full w-full items-center justify-center p-2 sm:p-8">
      <ImageTrail
        key={runId}
        images={DEMO_IMAGES}
        intro
        size={136}
        aspectRatio={1}
        spacing={84}
        className="h-[360px] w-full max-w-[744px] bg-surface sm:h-[420px] sm:rounded-[24px] sm:border sm:border-border max-sm:bg-transparent"
      >
        <a
          href="#image-trail-hint"
          className="sr-only focus:not-sr-only focus:absolute focus:start-3 focus:top-3 focus:z-20 focus:rounded-full focus:bg-surface focus:px-3 focus:py-1.5 focus:text-[13px] focus:text-foreground focus:shadow-[var(--shadow-raised)]"
        >
          Skip trail demo
        </a>
        <button
          type="button"
          onClick={() => setRunId((id) => id + 1)}
          className="sr-only focus:not-sr-only focus:absolute focus:end-3 focus:top-3 focus:z-20 focus:rounded-full focus:bg-surface focus:px-3 focus:py-1.5 focus:text-[13px] focus:text-foreground focus:shadow-[var(--shadow-raised)]"
        >
          Replay intro sweep
        </button>
        <h3
          id="image-trail-hint"
          className="absolute inset-x-0 bottom-[13px] text-center text-[13px] font-normal text-secondary"
        >
          <bdi>Drag to reveal photos</bdi>
        </h3>
      </ImageTrail>
    </div>
  );
}
