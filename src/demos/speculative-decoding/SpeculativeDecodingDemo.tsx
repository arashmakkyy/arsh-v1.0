"use client";

import { SpeculativeDecoding } from "../../components/arsh/components/speculative-decoding";

export function SpeculativeDecodingDemo() {
  return (
    <div data-accent="blue" className="grid min-h-dvh place-items-center px-6 py-6">
      <div className="w-full max-w-[720px]">
        <SpeculativeDecoding />
      </div>
    </div>
  );
}
