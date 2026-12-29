import { useState } from "react";
import { motion } from "motion/react";
import { FeedbackMorph } from "../../components/arsh/components/feedback-morph";

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="rounded-[14px] border border-border bg-surface-muted"
    >
      <div className="flex gap-0.5 p-[3px]">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={`relative h-[30px] cursor-pointer rounded-[10px] px-3 text-[13px] font-medium leading-[19px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[color-mix(in_oklab,var(--accent)_45%,transparent)] ${
                active
                  ? "text-[var(--accent)] dark:text-[oklch(from_var(--accent)_0.72_c_h)]"
                  : "text-[color-mix(in_oklab,var(--foreground)_58%,var(--background))] hover:text-foreground"
              }`}
            >
              {active ? (
                <motion.span
                  layoutId={`arsh-feedback-demo-${label}`}
                  className="absolute inset-0 rounded-[10px] border border-border bg-surface"
                  transition={{ type: "spring", stiffness: 440, damping: 34, mass: 0.95 }}
                />
              ) : null}
              <span className="relative">
                <bdi>{option.label}</bdi>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function FeedbackMorphDemo() {
  const [side, setSide] = useState<"bottom" | "top">("bottom");
  const [result, setResult] = useState<"success" | "failure">("success");
  const [received, setReceived] = useState(0);

  return (
    <div className="flex min-h-dvh w-full flex-col items-center bg-surface-muted px-4 pt-[202px] dark:bg-background min-[720px]:pt-[253px]">
      <div
        className={`flex h-[340px] w-[720px] max-w-full justify-center ${
          side === "bottom" ? "items-start" : "items-end"
        }`}
      >
        <FeedbackMorph
          title="How was your visit?"
          side={side}
          onSubmit={() =>
            new Promise<void>((resolve, reject) => {
              window.setTimeout(() => {
                if (result === "success") {
                  setReceived((count) => count + 1);
                  resolve();
                } else {
                  reject(new Error("Simulated failure"));
                }
              }, 900);
            })
          }
        />
      </div>
      <div className="mt-4 flex flex-col items-center gap-2 min-[720px]:flex-row min-[720px]:gap-3">
        <Segmented
          label="Panel direction"
          value={side}
          onChange={setSide}
          options={[
            { value: "bottom", label: "Opens down" },
            { value: "top", label: "Opens up" },
          ]}
        />
        <Segmented
          label="Send result"
          value={result}
          onChange={setResult}
          options={[
            { value: "success", label: "Success" },
            { value: "failure", label: "Failure" },
          ]}
        />
      </div>
      <p className="sr-only" aria-live="polite">
        {received > 0 ? `${received} note${received === 1 ? "" : "s"} received.` : ""}
      </p>
    </div>
  );
}
