import { EvalSuite } from "../../components/arsh/blocks/eval-suite";

export function EvalSuiteDemo() {
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full bg-background px-4 py-8 max-[480px]:px-4 max-[480px]:py-4"
    >
      <div className="m-auto flex w-full justify-center">
        <EvalSuite />
      </div>
    </div>
  );
}
