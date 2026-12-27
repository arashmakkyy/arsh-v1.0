import { RangeHistogramSlider } from "../../components/arsh/components/range-histogram-slider";

export function RangeHistogramSliderDemo() {
  const data = Array.from({ length: 96 }, (_, i) => Math.round(20 + 180 * Math.abs(Math.sin(i / 9)) + (i % 11) * 2));
  const min = Math.min(...data);
  const max = Math.max(...data);

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
          <RangeHistogramSlider label="Price range" data={data} defaultValue={[min, max]} format={(value) => "$" + value} />
        </div>
      </div>
    </div>
  );
}
