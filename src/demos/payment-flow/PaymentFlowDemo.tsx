"use client";

import { Pause, Play } from "lucide-react";
import { useState } from "react";
import { PaymentFlow } from "../../components/arsh/components/payment-flow";

export function PaymentFlowDemo() {
  const [paused, setPaused] = useState(false);
  return (
    <div data-accent="blue" className="mx-auto w-full max-w-[904px] px-6 py-10 min-[952px]:px-0 min-[952px]:py-[104px]">
      <div className="mb-2.5 flex items-center justify-between">
        <h2 className="text-[13px] leading-[19px] font-medium text-[var(--foreground)]">
          Payment simulation
        </h2>
        <button
          type="button"
          aria-label={paused ? "Play" : "Pause"}
          onClick={() => setPaused((p) => !p)}
          className="flex size-8 items-center justify-center rounded-[13px] border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] max-[700px]:size-11"
        >
          {paused
            ? <Play className="size-4" strokeWidth={1.5} aria-hidden />
            : <Pause className="size-4" strokeWidth={1.5} aria-hidden />}
        </button>
      </div>
      <PaymentFlow paused={paused} />
      <span className="sr-only">
        <a href="#payment-flow-demo-end">Skip payment diagram</a>
      </span>
      <span id="payment-flow-demo-end" />
    </div>
  );
}
