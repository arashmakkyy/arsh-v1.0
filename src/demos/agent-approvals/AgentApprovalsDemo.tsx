import { AgentApprovals } from "../../components/arsh/blocks/agent-approvals";

export function AgentApprovalsDemo() {
  return (
    <div className="flex h-full w-full items-start justify-center bg-background sm:px-16 sm:pt-[158px]">
      <div className="w-full max-w-[640px]">
        <AgentApprovals />
      </div>
    </div>
  );
}
