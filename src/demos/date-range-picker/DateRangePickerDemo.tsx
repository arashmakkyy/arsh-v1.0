import { DateRangePicker } from "../../components/arsh/components/date-range-picker";

export function DateRangePickerDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <DateRangePicker
          label="Reporting period"
          defaultValue={{ start: new Date(2026, 8, 1), end: new Date(2026, 8, 14) }}
        />
      </div>
    </div>
  );
}
