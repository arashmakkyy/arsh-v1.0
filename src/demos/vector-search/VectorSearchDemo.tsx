"use client";

import { VectorSearch } from "../../components/arsh/components/vector-search";

export function VectorSearchDemo() {
  return (
    <div data-accent="blue" className="grid min-h-dvh place-items-center px-6 py-6">
      <div className="w-full min-w-0 max-w-[904px]">
        <VectorSearch />
      </div>
    </div>
  );
}
