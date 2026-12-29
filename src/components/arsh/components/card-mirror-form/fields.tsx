import type { InputHTMLAttributes, RefObject } from "react";
import { brandLabel } from "./card-utils";
import type { CardBrand, CardField } from "./types";

export interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  inputRef: RefObject<HTMLInputElement | null>;
  onFocusField: (field: CardField) => void;
  field: CardField;
  input: InputHTMLAttributes<HTMLInputElement>;
  brand?: CardBrand;
}

export function CardFieldInput({ id, label, error, hint, inputRef, onFocusField, field, input, brand }: FieldProps) {
  const errorId = `${id}-error`;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex h-[19px] items-baseline gap-2">
        <label htmlFor={id} className="text-[13px] font-medium leading-[19px] text-foreground">
          {label}
        </label>
        {error ? (
          <span id={errorId} className="ms-auto truncate text-xs text-[var(--danger)]">
            {error}
          </span>
        ) : hint ? (
          <span className="ms-auto text-xs text-[var(--text-muted)]">{hint}</span>
        ) : null}
      </div>
      <div className="relative">
        <input
          {...input}
          id={id}
          ref={inputRef}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          onFocus={(e) => {
            onFocusField(field);
            input.onFocus?.(e);
          }}
          className={`h-[38px] w-full rounded-[14px] border bg-[var(--surface)] ps-3 text-[13px] text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:shadow-[var(--focus-ring)] ${
            brand !== undefined ? "pe-24" : "pe-3"
          } ${error ? "border-[var(--danger)]" : "border-[color-mix(in_oklab,var(--border-strong)_55%,transparent)]"}`}
        />
        {brand && brand !== "unknown" ? (
          <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]">
            {brandLabel[brand]}
          </span>
        ) : null}
      </div>
    </div>
  );
}
