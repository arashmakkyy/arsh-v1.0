import { PricingCalculator } from "../../components/arsh/blocks/pricing-calculator";

export function PricingCalculatorDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-[color:color-mix(in_oklab,var(--foreground)_1.5%,var(--background))]" data-accent="blue">
      <div className="mx-auto w-full max-w-[762px] px-4 py-6">
        <PricingCalculator />
      </div>
    </div>
  );
}
