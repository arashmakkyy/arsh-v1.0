import { AnimatePresence, motion } from "motion/react";
import { cn } from "./cn";
import { ACCENT_SOFT, MUTED, NAV_INK, Segmented, SettingSwitch, SettingText } from "./controls";
import type { SettingDefinition, SettingValue } from "./data";
import { SettingIcon } from "./icons";
import { SettingSelect } from "./select";

interface RowProps {
  setting: SettingDefinition;
  value: SettingValue;
  edited: boolean;
  error?: string;
  pulse: boolean;
  reduced: boolean;
  onChange: (next: SettingValue) => void;
  rowRef: (el: HTMLDivElement | null) => void;
  controlRef: (el: HTMLElement | null) => void;
}

export function SettingRow({ setting, value, edited, error, pulse, reduced, onChange, rowRef, controlRef }: RowProps) {
  const wide = setting.kind === "text";
  const hintId = `sc-hint-${setting.id}`;
  const errorId = `sc-error-${setting.id}`;
  const describedBy = error ? `${hintId} ${errorId}` : hintId;
  return (
    <div
      ref={rowRef}
      className={cn(
        "relative grid items-center gap-x-6 gap-y-2 py-3",
        wide ? "grid-cols-[minmax(0,1fr)_240px]" : "grid-cols-[minmax(0,1fr)_auto]",
        "@max-[480px]:grid-cols-1",
      )}
    >
      <AnimatePresence>
        {pulse && (
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.35, 1, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.7 : 1.5, ease: "easeInOut" }}
            className={cn("pointer-events-none absolute -inset-x-3 inset-y-0 rounded-[14px]", ACCENT_SOFT)}
          />
        )}
      </AnimatePresence>
      <div className="relative min-w-0">
        <span className="flex h-5 items-center gap-2">
          <SettingIcon name={setting.icon} className={cn("size-4 shrink-0", NAV_INK)} />
          <label htmlFor={`sc-${setting.id}`} className="text-[13px] leading-5 font-medium">
            <bdi dir="auto">{setting.label}</bdi>
          </label>
          {edited && (
            <>
              <span className="size-[6px] shrink-0 rounded-full bg-[color:var(--accent)] dark:bg-[color:color-mix(in_oklab,var(--accent)_62%,white)]" />
              <span className="sr-only">Edited</span>
            </>
          )}
        </span>
        <p id={hintId} className={cn("mt-px ps-6 text-xs leading-[17.4px]", MUTED)}>
          <bdi dir="auto">{setting.description}</bdi>
        </p>
      </div>
      <div className={cn("relative flex min-h-8 items-center justify-end @max-[480px]:justify-start", setting.kind === "switch" && "@max-[480px]:absolute @max-[480px]:end-0 @max-[480px]:top-3")}>
        {setting.kind === "switch" && (
          <SettingSwitch id={`sc-${setting.id}`} label={setting.label} checked={Boolean(value)} describedBy={describedBy} onChange={onChange} controlRef={controlRef} />
        )}
        {setting.kind === "segmented" && (
          <Segmented id={`sc-${setting.id}`} label={setting.label} options={setting.options ?? []} value={String(value)} describedBy={describedBy} onChange={onChange} controlRef={controlRef} />
        )}
        {setting.kind === "select" && (
          <SettingSelect id={`sc-${setting.id}`} label={setting.label} icon={setting.icon} options={setting.options ?? []} value={String(value)} describedBy={describedBy} onChange={onChange} controlRef={controlRef} />
        )}
        {setting.kind === "text" && (
          <SettingText id={`sc-${setting.id}`} label={setting.label} value={String(value)} prefix={setting.prefix} placeholder={setting.placeholder} invalid={Boolean(error)} describedBy={describedBy} onChange={onChange} controlRef={controlRef} />
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="relative text-xs leading-[17.4px] text-danger @min-[481px]:col-start-2">
          {error}
        </p>
      )}
    </div>
  );
}

