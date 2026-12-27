import { useState } from "react";
import { Calendar } from "../../components/arsh/components/calendar";

export function CalendarDemo() {
  const [date, setDate] = useState<Date | undefined>(() => new Date(2026, 8, 18));

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center">
          <Calendar value={date} onChange={setDate} showToday />
        </div>
      </div>
    </div>
  );
}
