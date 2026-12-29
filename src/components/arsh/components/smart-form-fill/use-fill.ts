import { useCallback, useEffect, useRef, useState } from "react";
import { simulateExtract } from "./extract";
import type { FieldState } from "./parts";
import type {
  SmartFormFillField, SmartFormFillLabels, SmartFormFillProps, SmartFormFillResult,
} from "./types";

export interface FieldMeta {
  confidence: number; source?: string; note?: string; state: FieldState; flash: number;
}
export type Phase = "edit" | "reading" | "filling" | "filled";
export interface Status { icon: "info" | "check" | "alert" | null; text: string }

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const fillTpl = (tpl: string, vars: Record<string, string | number>) =>
  tpl.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));

export function useSmartFill(props: SmartFormFillProps, fields: SmartFormFillField[], labels: SmartFormFillLabels, reduced: boolean) {
  const threshold = props.reviewThreshold ?? 0.8;
  const extract = props.extract ?? simulateExtract;
  const simulated = !props.extract;
  const [text, setText] = useState("");
  const [values, setValues] = useState<Record<string, string>>(props.defaultValues ?? {});
  const [meta, setMeta] = useState<Record<string, FieldMeta>>({});
  const [phase, setPhase] = useState<Phase>("edit");
  const [filling, setFilling] = useState(0);
  const [status, setStatus] = useState<Status>({ icon: null, text: labels.pasteToFill });
  const [announce, setAnnounce] = useState(labels.pasteToFill);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const snapshot = useRef<{ values: Record<string, string>; meta: Record<string, FieldMeta> } | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const sampleIdx = useRef(0);
  const valuesRef = useRef(values);
  valuesRef.current = values;
  const metaRef = useRef(meta);
  metaRef.current = meta;

  const say = useCallback((next: Status, extra?: string) => {
    setStatus(next);
    setAnnounce(extra ?? next.text);
  }, []);

  const applyValues = useCallback((next: Record<string, string>) => {
    setValues(next);
    props.onValuesChange?.(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.onValuesChange]);

  const reviewFields = fields.filter((f) => meta[f.id]?.state === "review");
  const fieldList = (list: SmartFormFillField[]) => {
    const names = list.map((f) => f.label.toLowerCase());
    return names.length <= 2 ? names.join(` ${labels.and} `)
      : `${names.slice(0, -1).join(", ")} ${labels.and} ${names[names.length - 1]}`;
  };

  const runFill = useCallback(async (sourceText: string): Promise<boolean> => {
    const trimmed = sourceText.trim();
    if (!trimmed) return false;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    snapshot.current = { values: valuesRef.current, meta: metaRef.current };
    setCanUndo(true);
    const lineCount = trimmed.split("\n").filter((l) => l.trim()).length;
    const reading = fillTpl(labels.readingLines, {
      n: lineCount, lines: lineCount === 1 ? labels.line : labels.lines,
    });
    setPhase("reading");
    say({ icon: null, text: reading }, reading);
    const started = performance.now();
    let result: SmartFormFillResult;
    try {
      result = await extract(sourceText, controller.signal);
    } catch {
      if (controller.signal.aborted) { setPhase("edit"); return false; }
      setPhase("edit");
      say({ icon: "alert", text: labels.readFailed });
      return false;
    }
    if (controller.signal.aborted) { setPhase("edit"); return false; }
    const present = fields.filter((f) => result[f.id]);
    if (present.length === 0) {
      setPhase("edit");
      say({ icon: "alert", text: labels.readFailed });
      return false;
    }
    setPhase("filling");
    const nextValues = { ...valuesRef.current };
    const nextMeta: Record<string, FieldMeta> = {};
    for (let i = 0; i < present.length; i++) {
      const field = present[i]!;
      const entry = result[field.id]!;
      nextValues[field.id] = entry.value;
      nextMeta[field.id] = {
        confidence: entry.confidence, source: entry.source, note: entry.note,
        state: entry.confidence < threshold ? "review" : "filled",
        flash: (metaRef.current[field.id]?.flash ?? 0) + 1,
      };
      setFilling(i + 1);
      setActiveId(field.id);
      applyValues({ ...nextValues });
      setMeta({ ...nextMeta });
      if (!reduced && i < present.length - 1) await sleep(140);
      if (controller.signal.aborted) return false;
    }
    setPhase("filled");
    setActiveId(null);
    const review = present.filter((f) => result[f.id]!.confidence < threshold);
    const secs = ((performance.now() - started) / 1000).toFixed(1);
    const filledText = fillTpl(labels.filledFields, { n: present.length });
    const text2 = review.length
      ? `${filledText}. ${fillTpl(labels.checkFields, { fields: fieldList(review) })}`
      : `${filledText} in ${secs}s.`;
    say(
      { icon: review.length ? "info" : "check", text: text2 },
      simulated ? `${text2} ${labels.simulated}` : text2,
    );
    props.onFill?.(result);
    return true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [extract, fields, labels, reduced, simulated, threshold, applyValues, say]);

  const trySample = useCallback(() => {
    const samples = props.samples ?? [];
    if (!samples.length) return Promise.resolve(false);
    const sample = samples[sampleIdx.current % samples.length]!;
    sampleIdx.current += 1;
    setText(sample.text);
    return runFill(sample.text);
  }, [props.samples, runFill]);

  const stop = useCallback(() => abortRef.current?.abort(), []);

  const undo = useCallback(() => {
    if (!snapshot.current) return;
    const restored = snapshot.current.values;
    applyValues(restored);
    setMeta(snapshot.current.meta);
    snapshot.current = null;
    setCanUndo(false);
    setPhase("edit");
    setActiveId(null);
    say({ icon: null, text: labels.restored });
    props.onUndo?.(restored);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applyValues, labels, say]);

  const check = useCallback((field: SmartFormFillField) => {
    const nextMeta = { ...metaRef.current, [field.id]: { ...metaRef.current[field.id]!, state: "checked" as FieldState } };
    setMeta(nextMeta);
    const left = fields.filter((f) => nextMeta[f.id]?.state === "review").length;
    say(left
      ? { icon: "info", text: `${field.label} ${labels.checked.toLowerCase()}. ${fillTpl(labels.leftToReview, { n: left })}` }
      : { icon: "check", text: labels.allChecked });
  }, [fields, labels, say]);

  const editField = useCallback((field: SmartFormFillField, value: string) => {
    applyValues({ ...valuesRef.current, [field.id]: value });
    const current = metaRef.current[field.id];
    if (current && current.state !== "edited") {
      setMeta({ ...metaRef.current, [field.id]: { ...current, state: "edited" } });
    }
  }, [applyValues]);

  const save = useCallback(async (focusReview: () => void) => {
    if (reviewFields.length) {
      const text2 = fillTpl(labels.checkBeforeSaving, { fields: fieldList(reviewFields) });
      say({ icon: "info", text: text2 });
      focusReview();
      return;
    }
    setSaving(true);
    try {
      if (props.onSubmit) await props.onSubmit(valuesRef.current);
      else await sleep(700);
      const name = valuesRef.current.name || fields[0] && valuesRef.current[fields[0].id] || "";
      const text2 = fillTpl(labels.saved, { name }).replace(/\s+\./, ".");
      say({ icon: "check", text: text2 }, props.onSubmit ? text2 : `${text2} ${labels.simulated}`);
    } catch {
      say({ icon: "alert", text: labels.saveFailed });
    } finally {
      setSaving(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fields, labels, say, meta]);

  useEffect(() => () => abortRef.current?.abort(), []);

  return {
    text, setText, values, meta, phase, setPhase, filling, status, announce,
    activeId, setActiveId, saving, canUndo, reviewFields,
    runFill, trySample, stop, undo, check, editField, save,
  };
}
