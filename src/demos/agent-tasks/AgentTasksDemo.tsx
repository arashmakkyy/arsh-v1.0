import { AgentTasks } from "../../components/arsh/blocks/agent-tasks";

export function AgentTasksDemo() {
  return (
    <div className="flex h-full w-full items-start justify-center bg-background px-3 pt-3 sm:px-16 sm:pt-[97px]">
      <div className="w-full max-w-[760px]">
        <AgentTasks />
      </div>
    </div>
  );
}
