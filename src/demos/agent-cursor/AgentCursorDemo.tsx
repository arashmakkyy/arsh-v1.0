import { AgentCursor } from "../../components/arsh/components/agent-cursor";
import { avatar } from "../_shared/media";

export function AgentCursorDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-[680px]">
        <AgentCursor
          meta="Owner: Emma Collins · Target: March 14"
          collaborator={{ name: "Emma Collins", avatar: avatar("emma-collins") }}
        />
      </div>
    </div>
  );
}
