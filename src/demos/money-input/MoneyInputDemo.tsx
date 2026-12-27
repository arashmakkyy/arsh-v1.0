import { MoneyInput } from "../../components/arsh/components/money-input";

export function MoneyInputDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <MoneyInput
          label="Monthly budget"
          defaultValue={240000}
          currencies={["USD", "EUR", "GBP"]}
          quickAdd={[100, 500, 1000]}
          description="Charged on the first day of each month."
        />
      </div>
    </div>
  );
}
