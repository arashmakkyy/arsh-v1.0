import { AgentBuilder } from "../../components/arsh/blocks/agent-builder";

export function AgentBuilderDemo() {
  return (
    <div
      data-accent="blue"
      className="flex h-full w-full items-center justify-center overflow-auto bg-background px-4 py-8 max-[480px]:items-start max-[480px]:py-4"
    >
      <AgentBuilder />
    </div>
  );
}
