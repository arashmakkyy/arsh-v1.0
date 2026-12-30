import { FOCUS, GhostButton, FieldLabel, INPUT_CLASS, PrimaryButton } from "./parts";
import { envName } from "./sample-data";
import type { EnvVariable, EnvVariablesLabels } from "./types";
import { useState } from "react";

export function RowEditor({
  row,
  labels,
  onCancel,
  onSave,
  onRemove,
}: {
  row: EnvVariable;
  labels: EnvVariablesLabels;
  onCancel: () => void;
  onSave: (value: string, sensitive: boolean) => void;
  onRemove: () => void;
}) {
  const [value, setValue] = useState(row.sensitive ? "" : row.value);
  const [sensitive, setSensitive] = useState(!!row.sensitive);
  const [error, setError] = useState("");
  const envList = row.environments.map(envName).join(" and ");
  return (
    <form
      className="mx-4 mb-3 rounded-2xl border border-border-subtle bg-surface-muted/40 p-4 @min-[760px]:mx-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!value.trim()) {
          setError("Enter a value.");
          return;
        }
        onSave(value, sensitive);
      }}
    >
      <FieldLabel htmlFor={`edit-${row.id}`}>
        {labels.value} {labels.forEnv} <bdi dir="ltr">{envList}</bdi>
      </FieldLabel>
      <input
        id={`edit-${row.id}`}
        dir="ltr"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-invalid={!!error}
        className={`${INPUT_CLASS} font-mono text-xs`}
      />
      {error && <p role="alert" className="mt-1.5 text-xs text-tone-rose">{error}</p>}
      <label className="mt-4 flex cursor-pointer items-start gap-2.5">
        <input
          type="checkbox"
          checked={sensitive}
          disabled={!!row.sensitive}
          onChange={(e) => setSensitive(e.target.checked)}
          className="mt-0.5 size-4 shrink-0 accent-[var(--accent)]"
        />
        <span>
          <span className="block text-[13px] leading-[18.85px] font-medium text-foreground">{labels.sensitive}</span>
          <span className="block text-xs leading-[17.4px] text-muted">
            {labels.writeOnlyAfterSaving}. It can be replaced, but nobody can reveal it again.
          </span>
        </span>
      </label>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onRemove}
          className={`h-[38px] cursor-pointer rounded-[14px] px-2 text-[13px] font-medium text-foreground transition-colors hover:bg-surface-muted ${FOCUS}`}
        >
          {labels.removeVariable}
        </button>
        <span className="ms-auto flex gap-2">
          <GhostButton onClick={onCancel}>{labels.cancel}</GhostButton>
          <PrimaryButton type="submit">{labels.saveValue}</PrimaryButton>
        </span>
      </div>
    </form>
  );
}
