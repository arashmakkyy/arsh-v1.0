import { PiiRedaction } from "../../components/arsh/components/pii-redaction";

export function PiiRedactionDemo() {
  return (
    <div data-accent="blue" className="flex min-h-full w-full items-center justify-center p-6">
      <a href="#pii-redaction-demo" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-control focus:bg-surface focus:px-3 focus:py-2 focus:text-[13px]">
        Skip to PII guardrail
      </a>
      <div id="pii-redaction-demo" className="flex w-full justify-center">
        <PiiRedaction />
      </div>
    </div>
  );
}
