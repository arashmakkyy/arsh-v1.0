import { DateReel } from "../../components/arsh/components/date-reel";

export function DateReelDemo() {
  return (
    <div
      data-accent="blue"
      className="flex h-full w-full items-center justify-center bg-background px-6 py-4 sm:p-8"
    >
      <div className="w-full max-w-[520px]">
        <DateReel
          title="Send later"
          today={new Date(2026, 8, 24)}
          defaultValue={new Date(2026, 8, 25, 9, 0)}
          labels={{ confirm: "Schedule", confirming: "Scheduling", confirmed: "Scheduled" }}
          onConfirm={() => new Promise((resolve) => setTimeout(resolve, 900))}
        />
      </div>
    </div>
  );
}
