import { NumberField } from "../../components/arsh/components/number-field";

export function NumberFieldDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <NumberField label="Seats" defaultValue={8} min={1} max={50} step={1} scrub description="You can change seats at any time." />
      </div>
    </div>
  );
}
