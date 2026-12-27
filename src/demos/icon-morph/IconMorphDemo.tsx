import { useState } from "react";
import { IconMorph } from "../../components/arsh/components/icon-morph";

export function IconMorphDemo() {
  const [active, setActive] = useState(false);
  const names = ["menu", "play", "plus", "copy", "theme", "chevron", "bell", "heart"] as const;

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="grid justify-items-center gap-4 rounded-surface border border-border bg-surface p-6 shadow-resting">
          <div className="flex flex-wrap items-center justify-center gap-3">
            {names.map((name) => (
              <IconMorph key={name} name={name} state={active} size={24} />
            ))}
          </div>
          <button type="button" onClick={() => setActive((value) => !value)} className="rounded-control border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground">
            Toggle state
          </button>
        </div>
      </div>
    </div>
  );
}
