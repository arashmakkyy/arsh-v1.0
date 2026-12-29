import { AvailabilityPicker } from "../../components/arsh/blocks/availability-picker";

export function AvailabilityPickerDemo() {
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full justify-center bg-background px-4 pt-[86px] pb-8 max-[560px]:px-8 max-[560px]:pt-9"
    >
      <div className="w-full max-w-[720px]">
        <AvailabilityPicker />
      </div>
    </div>
  );
}
