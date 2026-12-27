import { AgentHandoff } from "../../components/arsh/components/agent-handoff";

export function AgentHandoffDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-[560px]">
        <AgentHandoff title="Order NW-48213" subtitle="Northwind Home support" />
      </div>
    </div>
  );
}
