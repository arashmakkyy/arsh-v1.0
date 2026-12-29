import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function BackButton(props: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={props.label}
      disabled={props.disabled}
      onClick={props.onClick}
      className={`grid size-11 flex-none cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-foreground disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent ${focusRing}`}
    >
      <ArrowLeft className="size-[18px] rtl:-scale-x-100" aria-hidden />
    </button>
  );
}

export function NextButton(props: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={props.label}
      onClick={props.onClick}
      className={`grid size-11 flex-none cursor-pointer place-items-center rounded-full bg-accent text-white transition-colors hover:bg-accent-strong ${focusRing}`}
    >
      <ArrowRight className="size-[18px] rtl:-scale-x-100" aria-hidden />
    </button>
  );
}

export function PrimaryButton(props: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={props.disabled}
      onClick={props.onClick}
      className={`h-11 flex-1 cursor-pointer rounded-full bg-accent px-4 text-[13px] font-medium text-white transition-colors hover:bg-accent-strong disabled:cursor-default ${focusRing}`}
    >
      {props.children}
    </button>
  );
}

export { focusRing };
