import { DataFlow } from "../../components/arsh/components/data-flow";

export function DataFlowDemo() {
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full items-center justify-center p-8 max-sm:p-4"
    >
      <a href="#data-flow-diagram" className="sr-only">
        Skip to diagram
      </a>
      <a href="#data-flow-diagram" className="sr-only">
        Data flow diagram
      </a>
      <div id="data-flow-diagram" className="w-[920px] max-w-full p-2">
        <DataFlow />
      </div>
    </div>
  );
}
