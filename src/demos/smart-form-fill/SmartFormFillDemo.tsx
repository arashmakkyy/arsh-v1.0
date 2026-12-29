import { SmartFormFill } from "../../components/arsh/components/smart-form-fill";

export function SmartFormFillDemo() {
  return (
    <div data-accent="blue" className="flex min-h-full w-full items-center justify-center p-6">
      <a href="#smart-form-fill-demo" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-control focus:bg-surface focus:px-3 focus:py-2 focus:text-[13px]">
        Skip to smart form fill
      </a>
      <div id="smart-form-fill-demo" className="flex w-full max-w-[744px] justify-center">
        <SmartFormFill />
      </div>
    </div>
  );
}
