"use client";

import { ObservabilityTrace } from "../../components/arsh/components/observability-trace";

export function ObservabilityTraceDemo() {
  return (
    <div data-accent="blue" className="mx-auto w-full max-w-[904px] px-6 py-10 min-[952px]:px-0 min-[952px]:py-[104px]">
      <a href="#observability-trace-diagram" className="sr-only">
        Skip to trace
      </a>
      <a href="#observability-trace-diagram" className="sr-only">
        Trace diagram
      </a>
      <div id="observability-trace-diagram">
        <ObservabilityTrace />
      </div>
    </div>
  );
}
