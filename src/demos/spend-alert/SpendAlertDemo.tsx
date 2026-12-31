import { SpendAlert } from "../../components/arsh/blocks/spend-alert";

export function SpendAlertDemo() {
  return (
    <div data-accent="blue" className="flex h-full w-full items-start justify-center bg-background p-4">
      <div className="w-full max-w-[620px]">
        <SpendAlert />
      </div>
    </div>
  );
}
