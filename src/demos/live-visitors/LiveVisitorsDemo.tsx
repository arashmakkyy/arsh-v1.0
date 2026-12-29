import { LiveVisitors } from "../../components/arsh/components/live-visitors";

export function LiveVisitorsDemo() {
  return (
    <div className="grid min-h-full w-full place-items-center bg-[color-mix(in_oklab,var(--foreground)_1%,var(--surface))] p-6 text-foreground">
      <div className="w-full max-w-[744px]">
        <LiveVisitors label={() => "people online"} />
      </div>
    </div>
  );
}
