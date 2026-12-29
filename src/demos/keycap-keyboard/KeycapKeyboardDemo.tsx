import { useState } from "react";
import { KeycapKeyboard } from "../../components/arsh/components/keycap-keyboard";

export function KeycapKeyboardDemo() {
  const [layout, setLayout] = useState<"compact" | "letters">(() =>
    typeof window !== "undefined" && window.innerWidth < 640
      ? "letters"
      : "compact",
  );
  return (
    <div className="grid min-h-full w-full place-items-center bg-background px-6 py-2 sm:px-2 font-sans text-foreground">
      <div className="grid w-full max-w-[744px] justify-items-center gap-4">
        <KeycapKeyboard layout={layout} listen="window" placeholder="Type anything" />
        <div
          role="group"
          aria-label="Layout"
          className="grid grid-cols-2 rounded-full bg-surface-muted p-0.5"
        >
          {(["compact", "letters"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={layout === option}
              onClick={() => setLayout(option)}
              className={`h-[30px] rounded-full px-3.5 text-[13px] capitalize transition-colors duration-150 ${
                layout === option
                  ? "bg-surface-raised text-accent shadow-[0_1px_3px_oklch(0%_0_0/0.12)] dark:bg-[color-mix(in_oklab,var(--foreground)_14%,var(--background))] dark:text-[oklch(from_var(--accent)_max(l,min(calc(l+0.17),0.72))_c_h)]"
                  : "text-muted"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
