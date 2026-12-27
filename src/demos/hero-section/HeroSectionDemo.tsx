import { useState } from "react";
import SegmentedControl from "../../components/arsh/components/segmented-control";
import { HeroSection, type HeroSectionVariant } from "../../components/arsh/blocks/hero-section";
import { lumenData } from "./lumen-data";

const variantOptions = [
  { value: "centered", label: "Screenshot" },
  { value: "split", label: "Workflow" },
  { value: "minimal", label: "Mesh" },
];

export function HeroSectionDemo() {
  const [variant, setVariant] = useState<HeroSectionVariant>("centered");
  return (
    <div className="relative h-full w-full overflow-hidden bg-background">
      <HeroSection key={variant} variant={variant} data={lumenData} />
      <div className="pointer-events-none absolute inset-x-0 top-4 z-10 flex justify-center">
        <SegmentedControl
          label="Hero design"
          options={variantOptions}
          value={variant}
          onValueChange={(value) => setVariant(value as HeroSectionVariant)}
          className="pointer-events-auto shadow-resting"
        />
      </div>
    </div>
  );
}
