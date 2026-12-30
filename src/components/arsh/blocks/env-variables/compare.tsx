import { useMemo, useState } from "react";
import { ArrowLeftRight, Check, ChevronDown, Info, TriangleAlert } from "lucide-react";
import { ACCENT_TEXT, FOCUS, FieldLabel, GhostButton } from "./parts";
import { ENVIRONMENTS, envName, fingerprint } from "./sample-data";
import type { EnvName, EnvVariable, EnvVariablesLabels } from "./types";

interface CompareRow {
  key: string;
  a?: EnvVariable;
  b?: EnvVariable;
  result: "missing-a" | "missing-b" | "different" | "matching";
}

function EnvSelect({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: EnvName;
  onChange: (v: EnvName) => void;
}) {
  return (
    <div className="min-w-0 flex-1 @min-[760px]:max-w-[228px]">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as EnvName)}
        className={`h-[38px] w-full cursor-pointer appearance-none rounded-[14px] border border-border bg-surface px-3 text-[13px] leading-[18.85px] text-foreground outline-none focus:border-accent ${FOCUS}`}
      >
        {ENVIRONMENTS.map((env) => (
          <option key={env.id} value={env.id}>
            {env.name}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
      </div>
    </div>
  );
}

function FingerprintCell({ row, labels }: { row?: EnvVariable; labels: EnvVariablesLabels }) {
  if (!row) return <span className="text-xs leading-[17.4px] text-muted">{labels.notSet}</span>;
  return (
    <span className="flex items-center gap-2 text-xs leading-[17.4px]">
      <span aria-hidden="true" className="font-mono tracking-[0.08em] text-muted">••••</span>
      <span className="sr-only">{labels.fingerprint}</span>
      <bdi dir="ltr" className={`font-mono ${ACCENT_TEXT}`}>{fingerprint(row)}</bdi>
      {row.sensitive && <Info aria-hidden="true" className="size-3.5 text-muted" />}
    </span>
  );
}

export function CompareView({
  rows,
  labels,
  onCopyTo,
}: {
  rows: EnvVariable[];
  labels: EnvVariablesLabels;
  onCopyTo: (row: EnvVariable, env: EnvName) => void;
}) {
  const [a, setA] = useState<EnvName>("preview");
  const [b, setB] = useState<EnvName>("production");
  const [showMatching, setShowMatching] = useState(false);

  const compared = useMemo<CompareRow[]>(() => {
    const keys = [...new Set(rows.map((r) => r.key))].sort();
    return keys.map((key) => {
      const ra = rows.find((r) => r.key === key && r.environments.includes(a));
      const rb = rows.find((r) => r.key === key && r.environments.includes(b));
      const result: CompareRow["result"] = !ra
        ? "missing-a"
        : !rb
          ? "missing-b"
          : fingerprint(ra) === fingerprint(rb) || ra.value === rb.value
            ? "matching"
            : "different";
      return { key, a: ra, b: rb, result };
    });
  }, [rows, a, b]);

  const missing = compared.filter((c) => c.result.startsWith("missing")).length;
  const different = compared.filter((c) => c.result === "different").length;
  const matching = compared.filter((c) => c.result === "matching").length;
  const visible = compared.filter((c) => showMatching || c.result !== "matching");

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3 px-4 pb-4 @min-[760px]:px-6">
        <EnvSelect id="env-compare-a" label={labels.environment} value={a} onChange={setA} />
        <button
          type="button"
          aria-label="Swap environments"
          onClick={() => {
            setA(b);
            setB(a);
          }}
          className={`mb-1 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground ${FOCUS}`}
        >
          <ArrowLeftRight aria-hidden="true" className="size-4 rtl:-scale-x-100" />
        </button>
        <EnvSelect id="env-compare-b" label={labels.comparedWith} value={b} onChange={setB} />
        <div className="ms-auto flex flex-wrap items-center gap-x-4 gap-y-2 pb-1.5 text-xs leading-[17.4px] text-secondary">
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-tone-amber" />
            {missing} missing
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className={`size-1.5 rounded-full bg-current ${ACCENT_TEXT}`} />
            {different} different
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-border-strong" />
            {matching} matching
          </span>
          <label className="flex cursor-pointer items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={showMatching}
              aria-label={labels.showMatching}
              onClick={() => setShowMatching((s) => !s)}
              className={`relative h-6 w-[42px] shrink-0 cursor-pointer rounded-full transition-colors ${showMatching ? "bg-accent" : "bg-control-track"} ${FOCUS}`}
            >
              <span
                aria-hidden="true"
                className={`absolute top-[3px] size-[18px] rounded-full bg-control-thumb shadow transition-all ${showMatching ? "start-[21px]" : "start-[3px]"}`}
              />
            </button>
            <span className="text-[13px] leading-[18.85px] text-foreground">{labels.showMatching}</span>
          </label>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-3 px-4 pt-3 pb-2.5 text-xs leading-[17.4px] text-secondary @min-[760px]:grid-cols-[minmax(0,383px)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] @min-[760px]:px-6">
          <span>{labels.key}</span>
          <span className="hidden @min-[760px]:block">{envName(a)}</span>
          <span className="hidden @min-[760px]:block">{envName(b)}</span>
          <span>{labels.result}</span>
        </div>
        <ul>
          {visible.map((c) => (
            <li
              key={c.key}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-3 gap-y-1 border-t border-border-subtle px-4 py-3 @min-[760px]:h-16 @min-[760px]:grid-cols-[minmax(0,383px)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] @min-[760px]:px-6 @min-[760px]:py-0"
            >
              <bdi dir="ltr" className="truncate font-mono text-xs leading-[17.4px] font-medium text-foreground">
                {c.key}
              </bdi>
              <span className="hidden @min-[760px]:block">
                <FingerprintCell row={c.a} labels={labels} />
              </span>
              <span className="hidden @min-[760px]:block">
                <FingerprintCell row={c.b} labels={labels} />
              </span>
              <span className="flex items-center justify-between gap-2">
                {c.result === "different" && (
                  <span className="flex items-center gap-1.5 text-xs leading-[17.4px] text-foreground">
                    <ArrowLeftRight aria-hidden="true" className={`size-3.5 rtl:-scale-x-100 ${ACCENT_TEXT}`} />
                    Different values
                  </span>
                )}
                {c.result === "matching" && (
                  <span className="flex items-center gap-1.5 text-xs leading-[17.4px] text-foreground">
                    <Check aria-hidden="true" className="size-3.5 text-tone-green" />
                    Matching
                  </span>
                )}
                {(c.result === "missing-a" || c.result === "missing-b") && (
                  <>
                    <span className="flex items-center gap-1.5 text-xs leading-[17.4px] text-foreground">
                      <TriangleAlert aria-hidden="true" className="size-3.5 text-tone-amber" />
                      Missing in {envName(c.result === "missing-a" ? a : b)}
                    </span>
                    <GhostButton
                      onClick={() => {
                        const src = c.result === "missing-a" ? c.b : c.a;
                        if (src) onCopyTo(src, c.result === "missing-a" ? a : b);
                      }}
                    >
                      Copy to {envName(c.result === "missing-a" ? a : b)}
                    </GhostButton>
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
