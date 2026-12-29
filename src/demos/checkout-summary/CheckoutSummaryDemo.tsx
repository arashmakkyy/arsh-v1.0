import { CheckoutSummary } from "../../components/arsh/blocks/checkout-summary";

export function CheckoutSummaryDemo() {
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full items-start justify-center bg-background px-4 pt-[86px] pb-8 max-[560px]:pt-4"
    >
      <CheckoutSummary />
    </div>
  );
}
