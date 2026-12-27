import { useState } from "react";
import { DatePicker } from "../../components/arsh/components/date-picker";

export function DatePickerDemo() {
  const [date, setDate] = useState<Date | undefined>(() => new Date(2026, 8, 18));

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <DatePicker label="Start date" value={date} onChange={setDate} description="When the project kicks off." showToday />
      </div>
    </div>
  );
}
