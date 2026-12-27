import { useRef, useState } from "react";
import SegmentedControl from "../../components/arsh/components/segmented-control";
import { SiteHeader, type SiteHeaderVariant } from "../../components/arsh/blocks/site-header";
import { siteHeaderItems, siteHeaderPageLabels } from "./sample-data";

const variantOptions = [
  { value: "mega", label: "Mega menu" },
  { value: "simple", label: "Simple" },
  { value: "centered", label: "Centered" },
];

export function SiteHeaderDemo() {
  const [variant, setVariant] = useState<SiteHeaderVariant>("mega");
  const [current, setCurrent] = useState("product");
  const [last, setLast] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  return (
    <div className="flex h-full w-full flex-col gap-4 overflow-auto bg-background p-6">
      <div className="flex justify-center">
        <SegmentedControl
          label="Header layout"
          options={variantOptions}
          value={variant}
          onValueChange={(value) => setVariant(value as SiteHeaderVariant)}
        />
      </div>
      <div ref={scrollRef} className="relative h-96 overflow-y-auto rounded-panel border border-border bg-surface">
        <SiteHeader
          variant={variant}
          items={siteHeaderItems}
          current={current}
          onCurrentChange={setCurrent}
          onNavigate={(destination) => setLast(destination.label)}
          scrollContainer={scrollRef}
          secondaryAction={{ label: "Sign in", onClick: () => setLast("Sign in") }}
          primaryAction={{ label: "Get Arsh", onClick: () => setLast("Get Arsh") }}
        />
        <div className="flex flex-col gap-4 p-6">
          <div className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-panel bg-muted/50 p-8 text-center">
            <h2 className="text-2xl font-semibold text-foreground">{siteHeaderPageLabels[current] ?? "Arsh"}</h2>
            <p className="sr-only" aria-live="polite">{last ? `Opened ${last}` : ""}</p>
          </div>
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="flex gap-4 rounded-panel border border-border p-4" aria-hidden="true">
              <span className="h-4 w-24 rounded-full bg-muted" />
              <span className="h-4 flex-1 rounded-full bg-muted" />
              <span className="h-4 w-16 rounded-full bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
