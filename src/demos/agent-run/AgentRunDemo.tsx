import { AgentRun } from "../../components/arsh/blocks/agent-run";

export function AgentRunDemo() {
  return (
    <div
      data-accent="blue"
      className="flex h-full w-full items-center justify-center overflow-auto bg-background px-4 max-[519px]:items-start max-[519px]:px-0 max-[519px]:pt-12 max-[519px]:pb-0"
    >
      <AgentRun />
    </div>
  );
}
