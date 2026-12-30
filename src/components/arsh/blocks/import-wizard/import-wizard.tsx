import { motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "./cn";
import { makeFile, toCsv } from "./csv";
import { contactTargets, demoHeaders, demoRows, existingContactEmails } from "./data";
import { ImportStep } from "./import-step";
import { matchColumns, validateRows } from "./logic";
import { MapStep } from "./map";
import { motionTokens, pickTransition } from "./motion";
import { Stepper } from "./parts";
import { ReviewStep } from "./review";
import type { ColumnMapping, ImportRecord, ImportResult, ImportWizardProps, ParsedFile } from "./types";
import { UploadStep } from "./upload";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function ImportWizard({
  targets = contactTargets,
  existingEmails = existingContactEmails,
  onImportBatch,
  onComplete,
  batchSize = 5,
  noun = ["contact", "contacts"],
  className,
}: ImportWizardProps) {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [file, setFile] = useState<ParsedFile | null>(null);
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);
  const [mappings, setMappings] = useState<ColumnMapping[]>([]);
  const [skippedRows, setSkippedRows] = useState<Set<number>>(new Set());
  const [imported, setImported] = useState(0);
  const [importTotal, setImportTotal] = useState(0);
  const [result, setResult] = useState<ImportResult>({ created: 0, updated: 0, skipped: 0 });
  const [done, setDone] = useState(false);
  const importRun = useRef(0);

  const issues = useMemo(() => validateRows(rows, mappings, targets), [rows, mappings, targets]);
  const goTo = (next: number) => {
    setDirection(next >= step ? 1 : -1);
    setStep(next);
  };
  const loadFile = (parsed: ParsedFile) => {
    if (!parsed.headers.length || !parsed.rows.length) {
      setError("That file has no data rows. Choose a CSV with headers and at least one row.");
      return;
    }
    if (parsed.rows.length > 5000) {
      setError("That file has more than 5,000 rows. Split it and import in parts.");
      return;
    }
    setError(null);
    setFile(parsed);
    setRows(parsed.rows.map((r) => [...r]));
    setMappings(matchColumns(parsed, targets));
    setSkippedRows(new Set());
  };
  const handleFile = async (chosen: File) => {
    try {
      loadFile(makeFile(chosen.name, await chosen.text()));
    } catch {
      setError("That file could not be read as CSV.");
    }
  };

  const loadDemo = () =>
    loadFile(makeFile("contacts-september.csv", toCsv(demoHeaders, demoRows)));

  // Mapping resolves one column at a time when the step first opens.
  useEffect(() => {
    if (step !== 2) return;
    const pending = mappings.findIndex((m) => !m.resolved);
    if (pending === -1) return;
    const timer = setTimeout(() => {
      setMappings((prev) => prev.map((m, i) => (i === pending ? { ...m, resolved: true } : m)));
    }, reduced ? 0 : 320);
    return () => clearTimeout(timer);
  }, [step, mappings, reduced]);

  const changeMapping = (col: number, targetKey: string | null) =>
    setMappings((prev) =>
      prev.map((m, i) => {
        if (i === col) return { targetKey, confidence: targetKey ? 100 : 0, resolved: true };
        if (targetKey && m.targetKey === targetKey) return { targetKey: null, confidence: 0, resolved: true };
        return m;
      }),
    );

  const autoFix = async () => {
    const fixable = [...issues.values()].filter((i) => i.fixable && !skippedRows.has(i.row));
    for (const issue of fixable) {
      const fixed = issue.target.fix?.(rows[issue.row]?.[issue.col] ?? "");
      if (fixed == null) continue;
      setRows((prev) => prev.map((row, r) =>
        r === issue.row ? row.map((cell, c) => (c === issue.col ? fixed : cell)) : row));
      if (!reduced) await wait(90);
    }
  };

  const readyRowIndexes = () => {
    const issueRows = new Set([...issues.values()].map((i) => i.row));
    return rows.map((_, r) => r).filter((r) => !issueRows.has(r) && !skippedRows.has(r));
  };

  const startImport = async () => {
    const ready = readyRowIndexes();
    const skipped = rows.length - ready.length;
    const emailCol = mappings.findIndex((m) => m.targetKey === "email");
    const run = ++importRun.current;
    setImported(0);
    setImportTotal(ready.length);
    setResult({ created: 0, updated: 0, skipped });
    setDone(false);
    goTo(4);
    let created = 0;
    let updated = 0;
    for (let start = 0; start < ready.length; start += batchSize) {
      const batch = ready.slice(start, start + batchSize);
      const records: ImportRecord[] = batch.map((r) => {
        const record: ImportRecord = {};
        mappings.forEach((m, c) => {
          if (m.targetKey) record[m.targetKey] = rows[r]?.[c] ?? "";
        });
        return record;
      });
      await Promise.all([
        onImportBatch ? onImportBatch(records) : wait(reduced ? 0 : 420),
        reduced ? Promise.resolve() : wait(350),
      ]);
      if (importRun.current !== run) return;
      for (const r of batch) {
        const email = emailCol >= 0 ? (rows[r]?.[emailCol] ?? "").trim().toLowerCase() : "";
        if (existingEmails.has(email)) updated++;
        else created++;
      }
      setImported(start + batch.length);
      setResult({ created, updated, skipped });
    }
    if (importRun.current !== run) return;
    setDone(true);
    onComplete?.({ created, updated, skipped });
  };

  const downloadSkipped = () => {
    if (!file) return;
    const ready = new Set(readyRowIndexes());
    const skipped = rows.filter((_, r) => !ready.has(r));
    const url = URL.createObjectURL(new Blob([toCsv(file.headers, skipped)], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "skipped-rows.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const restart = () => {
    importRun.current++;
    setFile(null);
    setRows([]);
    setMappings([]);
    setSkippedRows(new Set());
    setImported(0);
    setResult({ created: 0, updated: 0, skipped: 0 });
    setDone(false);
    setError(null);
    goTo(1);
  };

  return (
    <motion.div
      layout={!reduced}
      transition={pickTransition(reduced, motionTokens.spring.gentle)}
      className={cn(
        "@container w-full max-w-[650px] overflow-hidden rounded-3xl border border-border bg-surface font-sans text-[13px] leading-[1.45] tracking-[-0.005em] text-foreground",
        className,
      )}
    >
      <Stepper step={done ? 5 : step} onStep={goTo} />
      <motion.div
        key={step}
        initial={reduced ? { opacity: 0 } : { opacity: 0, x: direction * 24, filter: "blur(4px)" }}
        animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
        transition={pickTransition(reduced, motionTokens.spring.gentle)}
        className="grid gap-[18px] p-5 @max-[560px]:p-4"
      >
        {step === 1 && (
          <UploadStep
            file={file}
            error={error}
            onFile={handleFile}
            onSample={loadDemo}
            onRemove={() => { setFile(null); setRows([]); setMappings([]); }}
            onNext={() => goTo(2)}
          />
        )}
        {step === 2 && file && (
          <MapStep
            file={file}
            targets={targets}
            mappings={mappings}
            onChange={changeMapping}
            onBack={() => goTo(1)}
            onNext={() => goTo(3)}
          />
        )}
        {step === 3 && (
          <ReviewStep
            rows={rows}
            mappings={mappings}
            targets={targets}
            issues={issues}
            skippedRows={skippedRows}
            noun={noun}
            onEdit={(row, col, value) => setRows((prev) => prev.map((r, ri) =>
              ri === row ? r.map((cell, ci) => (ci === col ? value : cell)) : r))}
            onToggleSkip={(row) =>
              setSkippedRows((prev) => {
                const next = new Set(prev);
                if (next.has(row)) next.delete(row);
                else next.add(row);
                return next;
              })
            }
            onAutoFix={autoFix}
            onBack={() => goTo(2)}
            onNext={startImport}
          />
        )}
        {step === 4 && file && (
          <ImportStep
            fileName={file.name}
            noun={noun}
            total={importTotal}
            imported={imported}
            result={result}
            done={done}
            onDownloadSkipped={downloadSkipped}
            onRestart={restart}
          />
        )}
      </motion.div>
    </motion.div>
  );
}
