import { Check } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";

export const ACCENT_BG =
  "bg-[light-dark(var(--accent),oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h))]";
export const ACCENT_TEXT =
  "text-[light-dark(var(--accent),oklch(from_var(--accent)_max(l,min(l+0.14,0.72))_c_h))]";
export const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function PrimaryButton({
  children,
  onClick,
  disabled,
  type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-[38px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[14px] border border-transparent px-4 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-white transition-opacity hover:opacity-90 disabled:cursor-default disabled:opacity-50 ${ACCENT_BG} ${FOCUS} @max-[559px]:flex-1`}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
  type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`flex h-[38px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[14px] border border-border-subtle bg-surface px-4 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-foreground transition-colors hover:bg-surface-muted ${FOCUS} @max-[559px]:flex-1`}
    >
      {children}
    </button>
  );
}

export function CheckMark({ on, size = 18 }: { on: boolean; size?: number }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      aria-hidden="true"
      animate={{ scale: on ? 1 : 0.92 }}
      transition={pickTransition(reduced, motionTokens.spring.snappy)}
      className={`flex shrink-0 items-center justify-center rounded-[5px] border ${
        on
          ? `border-transparent text-white ${ACCENT_BG}`
          : "border-border-strong/70 bg-surface text-transparent"
      }`}
      style={{ width: size, height: size }}
    >
      <Check className="size-3" strokeWidth={2.4} />
    </motion.span>
  );
}

export function EnvPill({
  name,
  on,
  onToggle,
  label,
}: {
  name: string;
  on: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      onClick={onToggle}
      className={`flex h-9 cursor-pointer items-center gap-2 rounded-full border bg-surface ps-2.5 pe-3.5 text-xs leading-[17.4px] whitespace-nowrap transition-colors hover:bg-surface-muted ${
        on ? "border-border text-foreground" : "border-border-subtle text-secondary"
      } ${FOCUS}`}
    >
      <CheckMark on={on} />
      <bdi dir="ltr">{name}</bdi>
    </button>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: T; name: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex w-fit shrink-0 items-center gap-0.5 rounded-[14px] border border-border-subtle bg-surface-muted/60 p-[3px]"
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={`h-[30px] cursor-pointer rounded-[10px] px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap transition-colors ${
            value === o.id
              ? `bg-surface shadow-[0_1px_2px_oklch(0%_0_0/0.06)] ${ACCENT_TEXT}`
              : "text-muted hover:text-foreground"
          } ${FOCUS}`}
        >
          {o.name}
        </button>
      ))}
    </div>
  );
}

export const INPUT_CLASS =
  "h-[38px] w-full rounded-[14px] border border-border bg-surface px-3 text-[13px] leading-[18.85px] text-foreground outline-none placeholder:text-muted focus:border-accent";

export function FieldLabel({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-[13px] leading-[18.85px] font-medium text-foreground">
      {children}
    </label>
  );
}
