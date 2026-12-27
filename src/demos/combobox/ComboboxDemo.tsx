import { Combobox } from "../../components/arsh/components/combobox";

export function ComboboxDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <Combobox
          label="Timezone"
          defaultValue="lisbon"
          description="Used for schedules and activity timestamps."
          options={[
            { value: "utc", label: "UTC", keywords: ["gmt"] },
            { value: "lisbon", label: "Europe/Lisbon", keywords: ["portugal", "west"] },
            { value: "london", label: "Europe/London", keywords: ["uk"] },
            { value: "new-york", label: "America/New_York", keywords: ["us", "east"] },
            { value: "tokyo", label: "Asia/Tokyo", keywords: ["japan"] },
          ]}
        />
      </div>
    </div>
  );
}
