import { RulerSlider } from "../../components/arsh/components/ruler-slider";

export function RulerSliderDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
          <RulerSlider label="Width" defaultValue={320} min={0} max={640} step={4} unit="px" />
        </div>
      </div>
    </div>
  );
}
