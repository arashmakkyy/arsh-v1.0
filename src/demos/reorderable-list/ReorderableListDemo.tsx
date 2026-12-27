import { useState } from "react";
import { ReorderableList } from "../../components/arsh/components/reorderable-list";

export function ReorderableListDemo() {
  const [items, setItems] = useState<Array<{ id: string; title: string; detail?: string }>>([
    { id: "hero", title: "Hero section", detail: "Headline, subcopy, and primary action" },
    { id: "features", title: "Feature grid", detail: "Six cards in a responsive layout" },
    { id: "pricing", title: "Pricing", detail: "Three plans with a billing toggle" },
    { id: "faq", title: "FAQ", detail: "Common questions and answers" },
  ]);

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
          <ReorderableList label="Page sections" items={items} onReorder={setItems} />
        </div>
      </div>
    </div>
  );
}
