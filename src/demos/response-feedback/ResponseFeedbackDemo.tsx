import { useState } from "react";
import { ResponseFeedback } from "../../components/arsh/components/response-feedback";

export function ResponseFeedbackDemo() {
  const [simulateError, setSimulateError] = useState(false);
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full flex-col items-center justify-center gap-4 p-6"
    >
      <a
        href="#response-feedback-demo"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-control focus:bg-surface focus:px-3 focus:py-2 focus:text-[13px]"
      >
        Skip to response feedback
      </a>
      <div id="response-feedback-demo" className="flex w-full justify-center">
        <ResponseFeedback
          onFeedback={async (event) => {
            await new Promise((r) => setTimeout(r, 450));
            if (simulateError && event.stage === "details") {
              throw new Error("Simulated send error");
            }
          }}
          thanksMessage="Demo feedback saved."
        />
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={simulateError}
        aria-label="Simulate send error"
        onClick={() => setSimulateError((v) => !v)}
        className="flex h-[38px] cursor-pointer items-center gap-3 text-[13px] leading-[18.85px] text-foreground outline-none focus-visible:outline-2 focus-visible:outline-accent"
      >
        <span
          className="flex h-6 w-[42px] items-center rounded-full p-[3px] transition-colors"
          style={{
            background: simulateError
              ? "light-dark(var(--accent), oklch(from var(--accent) max(l, min(l + 0.08, 0.63)) c h))"
              : "var(--control-track)",
          }}
        >
          <span
            className={`h-[18px] w-[18px] rounded-full bg-control-thumb shadow-[var(--control-thumb-shadow)] transition-transform ${
              simulateError ? "translate-x-[18px] rtl:-translate-x-[18px]" : ""
            }`}
          />
        </span>
        Simulate send error
      </button>
    </div>
  );
}
