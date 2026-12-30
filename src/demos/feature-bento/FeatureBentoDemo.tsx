import { FeatureBento, bentoFeatures } from "../../components/arsh/blocks/feature-bento";

const features = bentoFeatures.map((feature) => ({ ...feature, href: "#" }));

export function FeatureBentoDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-background">
      <div className="mx-auto w-full max-w-[1344px] px-4 py-6">
        <FeatureBento features={features} />
      </div>
    </div>
  );
}
