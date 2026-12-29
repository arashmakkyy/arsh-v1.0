"use client";

import { ReasoningTree } from "../../components/arsh/components/reasoning-tree";

export function ReasoningTreeDemo() {
  return (
    <div
      data-accent="blue"
      className="mx-auto w-full max-w-[760px] px-6 py-[49px] min-[640px]:px-2 min-[800px]:py-[181px]"
    >
      <ReasoningTree accent="var(--accent)" />
    </div>
  );
}
