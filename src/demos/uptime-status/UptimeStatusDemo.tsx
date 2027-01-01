import { UptimeStatus } from "../../components/arsh/blocks/uptime-status";

export function UptimeStatusDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-background">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-4 min-[700px]:px-[60px] min-[700px]:py-[72px]">
        <UptimeStatus />
      </div>
    </div>
  );
}
