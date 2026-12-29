"use client";

import { PromptCache } from "../../components/arsh/components/prompt-cache";

export function PromptCacheDemo() {
  return (
    <div
      data-accent="blue"
      className="mx-auto w-full max-w-[792px] px-6 py-6 min-[840px]:py-[191px]"
    >
      <PromptCache />
    </div>
  );
}
