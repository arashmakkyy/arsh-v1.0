import { TimePicker } from "../../components/arsh/components/time-picker";

export function TimePickerDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <TimePicker label="Start time" defaultValue="09:30" description="Times are shown in your local time zone." />
      </div>
    </div>
  );
}
