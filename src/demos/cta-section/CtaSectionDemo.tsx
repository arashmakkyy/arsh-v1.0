import { useState } from "react";
import { Button } from "../../components/arsh/components/button";
import SegmentedControl from "../../components/arsh/components/segmented-control";
import { CtaSection, type CtaVariant } from "../../components/arsh/blocks/cta-section";
import { ctaCopy, ctaFaces, ctaSetup } from "./sample-data";

const variantOptions = [
  { value: "centered", label: "Centered" },
  { value: "split", label: "Split" },
  { value: "banner", label: "Banner" },
];

export function CtaSectionDemo() {
  const [variant, setVariant] = useState<CtaVariant>("centered");
  const [dismissed, setDismissed] = useState(false);
  const showRestore = variant === "banner" && dismissed;
  const copy = ctaCopy[variant];
  return (
    <div className="flex h-full w-full flex-col gap-4 overflow-auto bg-background p-6">
      <div className="flex justify-center">
        <SegmentedControl
          label="Call to action layout"
          options={variantOptions}
          value={variant}
          onValueChange={(next) => {
            setVariant(next as CtaVariant);
            setDismissed(false);
          }}
        />
      </div>
      <div className="overflow-hidden rounded-panel border border-border bg-surface">
        {showRestore ? (
          <div className="flex justify-center p-8">
            <Button variant="secondary" size="sm" onClick={() => setDismissed(false)}>
              Show the banner again
            </Button>
          </div>
        ) : (
          <CtaSection
            key={variant}
            variant={variant}
            title={copy.title}
            description={copy.description}
            primaryAction={copy.primary}
            secondaryAction={"secondary" in copy ? copy.secondary : undefined}
            note={"note" in copy ? copy.note : undefined}
            points={"points" in copy ? copy.points : undefined}
            faces={variant === "centered" ? ctaFaces : undefined}
            setup={ctaSetup}
            onDismiss={variant === "banner" ? () => setDismissed(true) : undefined}
          />
        )}
      </div>
    </div>
  );
}
