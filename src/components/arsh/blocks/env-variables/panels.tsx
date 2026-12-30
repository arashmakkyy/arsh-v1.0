import { useEffect, useMemo, useRef, useState } from "react";
import { CircleAlert, Plus, TriangleAlert } from "lucide-react";
import { EnvPill, FieldLabel, GhostButton, INPUT_CLASS, PrimaryButton, Segmented } from "./parts";
import { ENVIRONMENTS, envName } from "./sample-data";
import type { EnvName, EnvVariable, EnvVariablesLabels } from "./types";

export interface ParsedLine {
  line: number;
  key: string;
  value: string;
  status: "new" | "replace" | "duplicate" | "invalid";
  note: string;
}

export function parseDotenv(text: string, rows: EnvVariable[], envs: EnvName[]): ParsedLine[] {
  const lines = text.split("\n");
  const entries: { line: number; key: string; value: string }[] = [];
  lines.forEach((raw, i) => {
    let s = raw.trim();
    if (!s || s.startsWith("#")) return;
    if (s.startsWith("export ")) s = s.slice(7).trim();
    const eq = s.indexOf("=");
    if (eq < 0) return;
    const key = s.slice(0, eq).trim();
    let value = s.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    } else {
      value = value.split(" #")[0]?.trim() ?? value;
    }
    entries.push({ line: i + 1, key, value });
  });
  const lastLine = new Map<string, number>();
  for (const e of entries) lastLine.set(e.key, e.line);
  return entries.map((e) => {
    if (/^[0-9]/.test(e.key))
      return { ...e, status: "invalid" as const, note: "Keys can't start with a number, skipped" };
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(e.key))
      return { ...e, status: "invalid" as const, note: "Invalid key, skipped" };
    const later = lastLine.get(e.key) ?? e.line;
    if (later !== e.line)
      return { ...e, status: "duplicate" as const, note: `Line ${later} sets it again, skipped` };
    const existing = rows.some(
      (r) => r.key === e.key && r.environments.some((env) => envs.includes(env)),
    );
    if (existing) {
      const names = envs.map(envName).join(" and ");
      return { ...e, status: "replace" as const, note: `Replaces the ${names} value` };
    }
    return { ...e, status: "new" as const, note: "New" };
  });
}

function EnvPicker({
  value,
  onChange,
  labels,
}: {
  value: EnvName[];
  onChange: (v: EnvName[]) => void;
  labels: EnvVariablesLabels;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {ENVIRONMENTS.map((env) => (
        <EnvPill
          key={env.id}
          name={env.name}
          on={value.includes(env.id)}
          label={env.name}
          onToggle={() =>
            onChange(value.includes(env.id) ? value.filter((e) => e !== env.id) : [...value, env.id])
          }
        />
      ))}
      <span className="sr-only">{labels.environments}</span>
    </div>
  );
}

export function AddPanel({
  mode,
  setMode,
  rows,
  sampleDotenv,
  labels,
  onCancel,
  onAdd,
  onImport,
}: {
  mode: "one" | "paste";
  setMode: (m: "one" | "paste") => void;
  rows: EnvVariable[];
  sampleDotenv: string;
  labels: EnvVariablesLabels;
  onCancel: () => void;
  onAdd: (key: string, value: string, envs: EnvName[], sensitive: boolean) => string;
  onImport: (lines: ParsedLine[], envs: EnvName[]) => void;
}) {
  const [key, setKey] = useState("");
  const [value, setValue] = useState("");
  const [envs, setEnvs] = useState<EnvName[]>(["development", "preview"]);
  const [sensitive, setSensitive] = useState(false);
  const [error, setError] = useState("");
  const [text, setText] = useState(sampleDotenv);
  const keyRef = useRef<HTMLInputElement>(null);
  const pasteRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    (mode === "one" ? keyRef : pasteRef).current?.focus({ preventScroll: true });
  }, [mode]);
  const parsed = useMemo(() => parseDotenv(text, rows, envs), [text, rows, envs]);
  const importable = parsed.filter((p) => p.status === "new" || p.status === "replace");
  const skipped = parsed.length - importable.length;

  return (
    <div className="mx-4 mt-1 mb-4 rounded-2xl border border-border-subtle bg-surface-muted/40 p-4 @min-[760px]:mx-6">
      <Segmented
        label={labels.addVariable}
        value={mode}
        onChange={setMode}
        options={[
          { id: "one", name: labels.oneVariable },
          { id: "paste", name: labels.pasteEnv },
        ]}
      />
      {mode === "one" ? (
        <form
          className="mt-4"
          onSubmit={(e) => {
            e.preventDefault();
            const err = onAdd(key.trim(), value, envs, sensitive);
            setError(err);
          }}
        >
          <div className="grid gap-4 @min-[760px]:grid-cols-[minmax(0,506px)_minmax(0,1fr)] @min-[760px]:gap-4">
            <div>
              <FieldLabel htmlFor="env-new-key">{labels.key}</FieldLabel>
              <input
                ref={keyRef}
                id="env-new-key"
                dir="ltr"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="e.g. CLIENT_ID"
                aria-invalid={!!error}
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
              <p className="mt-2 text-xs leading-[17.4px] text-muted">
                Paste a whole .env here to import many at once
              </p>
            </div>
            <div>
              <FieldLabel htmlFor="env-new-value">{labels.value}</FieldLabel>
              <input
                id="env-new-value"
                dir="ltr"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
            </div>
          </div>
          {error && <p role="alert" className="mt-2 text-xs text-tone-rose">{error}</p>}
          <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
            <div>
              <FieldLabel>{labels.environments}</FieldLabel>
              <EnvPicker value={envs} onChange={setEnvs} labels={labels} />
            </div>
            <label className="flex cursor-pointer items-start gap-2.5 pt-6">
              <input
                type="checkbox"
                checked={sensitive}
                onChange={(e) => setSensitive(e.target.checked)}
                className="mt-0.5 size-4 shrink-0 accent-[var(--accent)]"
              />
              <span>
                <span className="block text-[13px] leading-[18.85px] font-medium text-foreground">{labels.sensitive}</span>
                <span className="block text-xs leading-[17.4px] text-muted">{labels.writeOnlyAfterSaving}</span>
              </span>
            </label>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <GhostButton onClick={onCancel}>{labels.cancel}</GhostButton>
            <PrimaryButton type="submit">{labels.saveVariable}</PrimaryButton>
          </div>
        </form>
      ) : (
        <form
          className="mt-4"
          onSubmit={(e) => {
            e.preventDefault();
            onImport(importable, envs);
          }}
        >
          <FieldLabel htmlFor="env-paste">{labels.envContents}</FieldLabel>
          <textarea
            ref={pasteRef}
            id="env-paste"
            dir="ltr"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={7}
            className="w-full resize-y rounded-[14px] border border-border bg-surface px-3 py-2.5 font-mono text-xs leading-[18px] text-foreground outline-none focus:border-accent"
          />
          <div className="mt-4">
            <FieldLabel>{labels.importInto}</FieldLabel>
            <EnvPicker value={envs} onChange={setEnvs} labels={labels} />
          </div>
          <p aria-live="polite" className="mt-4 text-xs leading-[17.4px] text-secondary">
            {importable.length} to import, {skipped} skipped
          </p>
          <ul className="mt-2 overflow-hidden rounded-xl border border-border-subtle bg-surface">
            {parsed.map((p) => (
              <li
                key={p.line}
                className="flex items-center gap-3 border-t border-border-subtle px-3 py-2.5 text-xs leading-[17.4px] first:border-t-0"
              >
                <span className="w-4 shrink-0 text-end text-muted tabular-nums">{p.line}</span>
                <bdi dir="ltr" className={`w-[38%] shrink-0 truncate font-mono font-medium @max-[559px]:w-auto @max-[559px]:flex-1 ${p.status === "duplicate" || p.status === "invalid" ? "text-muted line-through decoration-border-strong" : "text-foreground"}`}>
                  {p.key}
                </bdi>
                <span aria-hidden="true" className="shrink-0 font-mono tracking-[0.08em] text-muted @max-[559px]:hidden">
                  {"•".repeat(8)}
                </span>
                <span className="flex min-w-0 items-center gap-1.5 text-secondary">
                  {p.status === "new" && <Plus aria-hidden="true" className="size-3.5 shrink-0" />}
                  {p.status === "replace" && <TriangleAlert aria-hidden="true" className="size-3.5 shrink-0 text-tone-amber" />}
                  {p.status === "duplicate" && <TriangleAlert aria-hidden="true" className="size-3.5 shrink-0 text-tone-amber" />}
                  {p.status === "invalid" && <CircleAlert aria-hidden="true" className="size-3.5 shrink-0 text-tone-rose" />}
                  <span className="truncate">{p.note}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-end gap-2">
            <GhostButton onClick={onCancel}>{labels.cancel}</GhostButton>
            <PrimaryButton type="submit" disabled={importable.length === 0}>
              Import {importable.length} variables
            </PrimaryButton>
          </div>
        </form>
      )}
    </div>
  );
}
