import { AgentMemory } from "../../components/arsh/blocks/agent-memory";

export function AgentMemoryDemo() {
  return (
    <div className="flex h-full w-full items-start justify-center bg-background px-4 pb-10 pt-[110px] sm:pt-[176px]">
      <div className="w-full max-w-[640px]">
        <AgentMemory />
      </div>
    </div>
  );
}
