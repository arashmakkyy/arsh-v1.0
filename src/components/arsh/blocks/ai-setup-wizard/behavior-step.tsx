import { Check } from "lucide-react";
import * as Switch from "@radix-ui/react-switch";
import { motion } from "motion/react";
import { cn } from "./cn";
import { ACCENT_BORDER, ACCENT_TEXT, SECTION_LABEL } from "./parts";
import type {
  AiSetupWizardLabels,
  WizardGuardrail,
  WizardModel,
  WizardOption,
} from "./types";

export function BehaviorStep({
  models,
  modelId,
  tones,
  tone,
  guardrails,
  guardrailState,
  labels,
  onModel,
  onTone,
  onGuardrail,
}: {
  models: WizardModel[];
  modelId: string;
  tones: WizardOption[];
  tone: string;
  guardrails: WizardGuardrail[];
  guardrailState: Record<string, boolean>;
  labels: AiSetupWizardLabels;
  onModel: (id: string) => void;
  onTone: (value: string) => void;
  onGuardrail: (id: string, on: boolean) => void;
}) {
  return (
    <div>
      <span className={SECTION_LABEL}>{labels.model}</span>
      <div role="radiogroup" aria-label={labels.model} className="mt-2 flex gap-2">
        {models.map((model, i) => {
          const selected = model.id === modelId;
          return (
            <button
              key={model.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={model.note ? `${model.name}, ${model.note}` : model.name}
              tabIndex={selected ? 0 : -1}
              onClick={() => onModel(model.id)}
              onKeyDown={(e) => {
                if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
                e.preventDefault();
                const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
                const next = models[(i + dir + models.length) % models.length]!;
                onModel(next.id);
                requestAnimationFrame(() => {
                  document
                    .querySelector<HTMLElement>(`[data-model="${next.id}"]`)
                    ?.focus();
                });
              }}
              data-model={model.id}
              className={cn(
                "relative h-[88px] min-w-0 flex-1 cursor-pointer rounded-lg border p-3 text-start transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                selected
                  ? cn(ACCENT_BORDER, "bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))]")
                  : "border-border bg-surface hover:bg-surface-muted",
              )}
            >
              <span className="flex size-4 items-center justify-center text-foreground">{model.mark}</span>
              {selected ? (
                <Check className={cn("absolute end-3 top-3 size-3.5", ACCENT_TEXT)} aria-hidden />
              ) : null}
              <span
                className={cn(
                  "mt-3 block truncate text-[13px] leading-[18px] font-medium @max-[480px]:whitespace-normal",
                  selected && ACCENT_TEXT,
                )}
              >
                <bdi dir="ltr">{model.shortName ?? model.name}</bdi>
              </span>
              {model.note ? (
                <span className="block truncate text-xs leading-4 text-muted">
                  <bdi dir="ltr">{model.note}</bdi>
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      <div className="mt-4">
        <div className="flex h-11 items-center gap-3 ps-4 pe-3">
          <span className="flex-1 text-[13px] leading-5">{labels.tone}</span>
          <span className="flex gap-0.5 rounded-[9px] border border-border bg-surface-muted p-0.5">
            {tones.map((option) => {
              const selected = option.value === tone;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onTone(option.value)}
                  className={cn(
                    "relative h-[30px] cursor-pointer rounded-[7px] px-3 text-[13px] leading-5 outline-none focus-visible:outline-2 focus-visible:outline-accent",
                    selected ? ACCENT_TEXT : "text-secondary hover:text-foreground",
                  )}
                >
                  {selected ? (
                    <motion.span
                      layoutId="ai-setup-wizard-tone"
                      className="absolute inset-0 rounded-[7px] bg-surface shadow-[0_1px_2px_oklch(0_0_0/0.08)]"
                      transition={{ type: "spring", stiffness: 440, damping: 34, mass: 0.95 }}
                    />
                  ) : null}
                  <span className="relative">{option.label}</span>
                </button>
              );
            })}
          </span>
        </div>
        {guardrails.map((guardrail) => {
          const checked = guardrailState[guardrail.id] ?? false;
          return (
            <label
              key={guardrail.id}
              className="flex h-11 cursor-pointer items-center gap-3 ps-4 pe-3"
            >
              <span className="min-w-0 flex-1 truncate text-[13px] leading-5">
                <bdi dir="ltr">{guardrail.label}</bdi>
              </span>
              <Switch.Root
                checked={checked}
                onCheckedChange={(on) => onGuardrail(guardrail.id, on)}
                aria-label={guardrail.label}
                className="relative h-[38px] w-[42px] shrink-0 rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-x-0 top-[7px] h-6 rounded-full p-[3px] transition-colors duration-200",
                    checked
                      ? "bg-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)]"
                      : "bg-control-track",
                  )}
                >
                  <Switch.Thumb
                    className={cn(
                      "block size-[18px] rounded-full bg-control-thumb shadow-[0_0_0_0.5px_oklch(0_0_0/0.07),0_1px_2px_oklch(0_0_0/0.14)] transition-transform duration-200",
                      checked ? "translate-x-[18px] rtl:-translate-x-[18px]" : "translate-x-0",
                    )}
                  />
                </span>
              </Switch.Root>
            </label>
          );
        })}
      </div>
    </div>
  );
}
