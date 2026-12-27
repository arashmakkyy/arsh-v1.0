import { ElasticSlider } from "../../components/arsh/components/elastic-slider";

export function ElasticSliderDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
          <ElasticSlider label="Volume" defaultValue={62} showValue format={(value) => value + "%"} />
        </div>
      </div>
    </div>
  );
}
