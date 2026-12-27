import { AgentTimeline } from "../../components/arsh/components/agent-timeline";

export function AgentTimelineDemo() {
  return (
    <div className="flex min-h-full w-full items-start justify-center overflow-auto bg-background p-4 font-sans text-foreground sm:p-6">
      <div className="w-full max-w-[760px]">
        <AgentTimeline />
      </div>
    </div>
  );
}
