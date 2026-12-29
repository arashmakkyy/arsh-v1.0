import { useState } from "react";
import { TrialBanner, type TrialVariant } from "../../components/arsh/components/trial-banner";

function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (value: T) => void;
}) {
  return (
    <div className="rounded-[14px] border border-border bg-surface-muted">
      <div className="flex gap-[2px] p-[3px]">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`relative h-[30px] rounded-[10px] px-3 text-[13px] font-medium leading-[18.85px] transition-colors ${
              value === option.value
                ? "bg-surface text-accent shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
                : "text-muted hover:text-foreground"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function TrialBannerDemo() {
  const [variant, setVariant] = useState<TrialVariant>("banner");
  const [days, setDays] = useState("9");
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full flex-col items-center bg-background px-4 py-10 font-sans text-foreground"
    >
      <div className="flex w-full max-w-[744px] flex-col gap-6">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Segmented
            value={variant}
            onChange={setVariant}
            options={[
              { value: "banner", label: "Banner" },
              { value: "card", label: "Card" },
              { value: "pill", label: "Pill" },
            ]}
          />
          <Segmented
            value={days}
            onChange={setDays}
            options={[
              { value: "9", label: "9 days" },
              { value: "2", label: "2 days" },
              { value: "0", label: "Expired" },
            ]}
          />
        </div>
        <div
          className={
            variant === "card"
              ? "flex justify-center"
              : variant === "pill"
                ? "flex justify-center"
                : ""
          }
        >
          <TrialBanner
            key={`${variant}-${days}`}
            variant={variant}
            daysLeft={Number(days)}
            className={variant === "card" ? "w-full max-w-[340px]" : ""}
          />
        </div>
      </div>
    </div>
  );
}
