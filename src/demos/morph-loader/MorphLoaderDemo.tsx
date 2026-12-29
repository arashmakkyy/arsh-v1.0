import { useState } from "react";
import { motion } from "motion/react";
import {
  MorphLoader,
  type MorphLoaderStatus,
  type MorphLoaderVariant,
} from "../../components/arsh/components/morph-loader";
import { motionTokens } from "../../components/arsh/lib/motion-tokens";

const VARIANTS: { id: MorphLoaderVariant; name: string }[] = [
  { id: "dots", name: "Dots" },
  { id: "bars", name: "Bars" },
  { id: "ring", name: "Ring" },
  { id: "square", name: "Square" },
];

export function MorphLoaderDemo() {
  const [variant, setVariant] = useState<MorphLoaderVariant>("dots");
  const [status, setStatus] = useState<MorphLoaderStatus>("loading");

  return (
    <div className="@container mx-auto grid w-full max-w-[480px] gap-5 px-6">
      <div className="grid h-[156px] place-items-center text-[var(--accent)] dark:text-[oklch(from_var(--accent)_calc(max(l,0.63))_c_h)]">
        <MorphLoader
          variant={variant}
          status={status}
          size={72}
          successLabel="Published"
          errorLabel="Publish failed"
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <div
          role="radiogroup"
          aria-label="Loader shape"
          className="flex rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-[2px]"
        >
          {VARIANTS.map((v) => {
            const active = variant === v.id;
            return (
              <button
                key={v.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setVariant(v.id);
                  setStatus("loading");
                }}
                className={`relative h-[26px] min-w-[60px] rounded-[11px] px-3 text-[13px] whitespace-nowrap transition-colors @max-[400px]:h-11 @max-[400px]:min-w-0 @max-[400px]:px-2.5 ${
                  active
                    ? "text-[var(--accent)] dark:text-[oklch(from_var(--accent)_calc(max(l,0.72))_c_h)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--foreground)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="morph-loader-thumb"
                    transition={motionTokens.spring.responsive}
                    className="absolute inset-0 rounded-[11px] bg-[var(--surface)]"
                  />
                )}
                <span className="relative">{v.name}</span>
              </button>
            );
          })}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={status === "success"}
            onClick={() => setStatus("success")}
            className="h-8 rounded-[13px] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[13px] font-medium whitespace-nowrap text-white transition-opacity disabled:opacity-[0.52] @max-[400px]:h-11 dark:border-[oklch(from_var(--accent)_calc(max(l,0.63))_c_h)] dark:bg-[oklch(from_var(--accent)_calc(max(l,0.63))_c_h)]"
          >
            Succeed
          </button>
          <button
            type="button"
            disabled={status === "error"}
            onClick={() => setStatus("error")}
            className="h-8 rounded-[13px] border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-[13px] font-medium whitespace-nowrap text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)] @max-[400px]:h-11"
          >
            Fail
          </button>
        </div>
      </div>
    </div>
  );
}
