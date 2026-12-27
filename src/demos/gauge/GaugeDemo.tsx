import { Gauge } from "../../components/arsh/components/gauge";

export function GaugeDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center rounded-surface border border-border bg-surface p-6 shadow-resting">
          <Gauge value={72} label="Storage used" detail="72 of 100 GB" />
        </div>
      </div>
    </div>
  );
}
