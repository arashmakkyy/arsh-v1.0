import { UsageForecast } from "../../components/arsh/blocks/usage-forecast";

export function UsageForecastDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-background">
      <div className="mx-auto w-full max-w-[682px] px-4 py-6">
        <UsageForecast />
      </div>
    </div>
  );
}
