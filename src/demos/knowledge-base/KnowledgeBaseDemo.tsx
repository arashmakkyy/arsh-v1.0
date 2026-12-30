import { KnowledgeBase } from "../../components/arsh/blocks/knowledge-base";

export function KnowledgeBaseDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-background">
      <div className="mx-auto w-full max-w-[650px]">
        <KnowledgeBase />
      </div>
    </div>
  );
}
