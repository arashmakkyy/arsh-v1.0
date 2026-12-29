import { BudgetVariance } from "../../components/arsh/blocks/budget-variance";

export function BudgetVarianceDemo() {
  return (
    <div
      data-accent="blue"
      className="min-h-full w-full bg-background px-4 pt-4 sm:px-16 sm:pt-[70px]"
    >
      <div className="mx-auto w-full max-w-[1312px]">
        <BudgetVariance defaultExpanded={null} />
      </div>
    </div>
  );
}
