import { SmartScheduler } from "../../components/arsh/blocks/smart-scheduler";

export function SmartSchedulerDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-[color:color-mix(in_oklab,var(--foreground)_1.5%,var(--background))]" data-accent="neutral">
      <div className="mx-auto w-full max-w-[632px] px-4 py-6">
        <SmartScheduler />
      </div>
    </div>
  );
}
