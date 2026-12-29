import { AgentGallery } from "../../components/arsh/blocks/agent-gallery";

export function AgentGalleryDemo() {
  return (
    <div className="grid min-h-full w-full place-items-center bg-background p-4">
      <div className="w-full max-w-[720px]">
        <AgentGallery />
      </div>
    </div>
  );
}
