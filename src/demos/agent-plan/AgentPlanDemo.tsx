import { AgentPlan } from "../../components/arsh/components/agent-plan";

export function AgentPlanDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-[560px]">
        <AgentPlan />
      </div>
    </div>
  );
}
