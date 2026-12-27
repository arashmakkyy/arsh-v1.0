import { Slider } from "../../components/arsh/components/slider";

export function SliderDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
          <Slider label="Temperature" defaultValue={22} min={16} max={30} step={1} showValue format={(value) => value + "°C"} />
        </div>
      </div>
    </div>
  );
}
