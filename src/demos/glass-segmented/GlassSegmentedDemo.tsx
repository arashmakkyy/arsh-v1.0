import { useState } from "react";
import { GlassSegmented } from "../../components/arsh/components/glass-segmented";
import { SailScene, VillaScene } from "./scenes";
import { DriveScene } from "./scenes2";
import { IslandScene } from "./scenes3";

const PHOTOS = [
  { value: "sail", label: "Sail", Scene: SailScene },
  { value: "villa", label: "Villa", Scene: VillaScene },
  { value: "drive", label: "Drive", Scene: DriveScene },
  { value: "island", label: "Island", Scene: IslandScene },
] as const;

export function GlassSegmentedDemo() {
  const [value, setValue] = useState<string>("sail");
  return (
    <div className="flex min-h-full w-full items-center justify-center px-6 py-8 font-sans text-foreground">
      <a href="#glass-segmented-stage" className="sr-only focus:not-sr-only">
        Skip to coastal photos
      </a>
      <div id="glass-segmented-stage" className="relative h-[320px] w-[min(744px,100%)] overflow-hidden rounded-3xl bg-surface-muted sm:h-[480px]">
        {PHOTOS.map(({ value: photo, Scene }) => (
          <div
            key={photo}
            aria-hidden={photo !== value}
            className="absolute inset-0 transition-opacity duration-500 ease-out"
            style={{ opacity: photo === value ? 1 : 0 }}
          >
            <Scene />
          </div>
        ))}
        <div className="absolute inset-x-3.5 bottom-3.5 flex justify-center">
          <div className="w-[min(440px,100%)]">
            <GlassSegmented
              label="Coastal photos"
              value={value}
              onValueChange={setValue}
              fullWidth
              options={PHOTOS.map(({ value: v, label }) => ({ value: v, label }))}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
