import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { changedWordIndices, countWords, sentenceTexts } from "./diff";
import { ToneTextView } from "./text-view";
import { useToneTour } from "./use-tour";
import { ACCENT, ChangesSwitch, CopyButton, RollingCount, StatusLine, ToneSlider, VoiceChip } from "./parts";
import type { ToneStatus } from "./parts";
import { composeToneSample, simulateToneRewrite, toneInstructions, toneTunerDefaultPresets, toneTunerSampleText } from "./data";
import { DEFAULT_LABELS } from "./types";
import type { ToneSettings, ToneTunerProps, ToneVoice } from "./types";

const ORIGINAL_SETTINGS: ToneSettings = { formality: 1, detail: 1, voice: "neutral" };
const VOICES: ToneVoice[] = ["neutral", "friendly", "confident", "empathetic"];

export function ToneTuner(props: ToneTunerProps) {
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const original = props.text ?? toneTunerSampleText;
  const isSample = props.text === undefined;
  const presets = props.presets ?? toneTunerDefaultPresets;
  const model = props.model ?? "Claude Sonnet 5.5";
  const recipient = props.recipient ?? { name: "Sofia Ramirez", subject: "Re: Duplicate charge" };
  const reduce = useReducedMotion();

  const [innerSettings, setInnerSettings] = useState<ToneSettings>(props.defaultValue ?? ORIGINAL_SETTINGS);
  const settings = props.value ?? innerSettings;
  const [innerShow, setInnerShow] = useState(props.defaultShowChanges ?? true);
  const showChanges = props.showChanges ?? innerShow;
  const [current, setCurrent] = useState(original);
  const [status, setStatus] = useState<ToneStatus>("original");
  const [announcement, setAnnouncement] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [fading, setFading] = useState<Set<number> | null>(null);
  const [textHeight, setTextHeight] = useState<number | undefined>(undefined);

  const rootRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const abortRef = useRef<AbortController | undefined>(undefined);
  const landedRef = useRef<ToneSettings>(settings);
  const interactedRef = useRef(false);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const changed = useMemo(() => changedWordIndices(original, current), [original, current]);

  const settingsText = `${settings.voice} ${labels.voiceSuffix}, ${labels.formalityLevels[settings.formality].toLowerCase()}, ${labels.detailLevels[settings.detail].toLowerCase()}`;

  const land = useCallback((text: string, value: ToneSettings) => {
    landedRef.current = value;
    const finish = () => {
      setCurrent(text);
      setFading(null);
      const isOriginal = text === original;
      setStatus(isOriginal ? "original" : "rewritten");
      setAnnouncement(isOriginal
        ? labels.showingOriginal
        : `Rewritten: ${value.voice} ${labels.voiceSuffix}, ${labels.formalityLevels[value.formality].toLowerCase()}, ${labels.detailLevels[value.detail].toLowerCase()}.${props.rewrite ? "" : ` ${labels.simulatedNote}`}`);
      props.onRewrite?.(text, value);
    };
    if (reduce) { finish(); return; }
    const before = sentenceTexts(currentRef.current);
    const after = sentenceTexts(text);
    const changedSentences = new Set<number>();
    after.forEach((sentence, i) => { if (before[i] !== sentence) changedSentences.add(i); });
    before.forEach((sentence, i) => { if (after[i] !== sentence) changedSentences.add(i); });
    if (changedSentences.size === 0) { finish(); return; }
    setFading(changedSentences);
    setTimeout(finish, 100);
  }, [labels, original, props, reduce]);

  const currentRef = useRef(current);
  currentRef.current = current;

  const runRewrite = useCallback((value: ToneSettings) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const request = { text: original, ...value, instructions: toneInstructions(value) };
    const task = props.rewrite
      ? props.rewrite(request, controller.signal)
      : isSample
        ? simulateToneRewrite(request, controller.signal)
        : new Promise<string>((resolve) => setTimeout(() => resolve(original), 620));
    task.then((text) => {
      if (!controller.signal.aborted) land(text, value);
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      setStatus("error");
      setAnnouncement(`${labels.couldntRewrite}. ${error instanceof Error ? error.message : ""}`.trim());
    });
  }, [isSample, labels, land, original, props]);

  const applySettings = useCallback((next: ToneSettings) => {
    if (!props.value) setInnerSettings(next);
    props.onValueChange?.(next);
    if (JSON.stringify(next) === JSON.stringify(landedRef.current)) {
      clearTimeout(timerRef.current);
      setStatus(currentRef.current === original ? "original" : "rewritten");
      return;
    }
    setStatus("rewriting");
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => runRewrite(next), props.debounceMs ?? 220);
  }, [original, props, runRewrite]);

  const autoPlay = props.autoPlay ?? (isSample && !props.value);
  useToneTour(rootRef, autoPlay && !reduce, presets, interactedRef, applySettings);

  useEffect(() => () => { clearTimeout(timerRef.current); abortRef.current?.abort(); }, []);

  // Reserve the height of the longest voice at the current sliders.
  useEffect(() => {
    const measure = measureRef.current;
    if (!measure) return;
    const update = () => {
      const heights = [...measure.children].map((child) => (child as HTMLElement).offsetHeight);
      if (heights.length) setTextHeight(Math.max(...heights));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(measure);
    return () => observer.disconnect();
  }, [settings.formality, settings.detail, current]);

  const stopTour = () => { interactedRef.current = true; };

  const pressPreset = (preset: (typeof presets)[number]) => {
    if (settings.voice === preset.voice) {
      applySettings({ ...settings, voice: "neutral" });
    } else {
      applySettings({ formality: preset.formality, detail: preset.detail, voice: preset.voice });
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(current);
      setCopyState("copied");
      props.onCopy?.(current);
    } catch {
      setCopyState("failed");
    }
    setTimeout(() => setCopyState("idle"), 1600);
  };
  const initials = recipient.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("");
  return (
    <div ref={rootRef} className="@container w-full max-w-[640px]" onPointerDownCapture={stopTour} onFocusCapture={stopTour}>
      <div className={`overflow-hidden rounded-[20px] border border-border bg-surface text-[13px] text-foreground @max-[520px]:rounded-none @max-[520px]:border-0 @max-[520px]:bg-transparent ${props.className ?? ""}`}>
        <div className="flex items-center gap-3 px-5 py-4 @max-[520px]:px-3">
          <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface-muted text-xs font-medium" role="img" aria-label={recipient.name}>
            {recipient.avatar
              ? <img src={recipient.avatar} alt="" className="size-full object-cover" />
              : initials}
          </span>
          <div className="min-w-0 flex-1">
            <span className="block truncate font-medium leading-[19px]"><bdi dir="ltr">{recipient.name}</bdi></span>
            {recipient.subject && (
              <span className="block truncate text-xs leading-[17px] text-muted"><bdi dir="ltr">{recipient.subject}</bdi></span>
            )}
          </div>
          <div dir="ltr" className="flex shrink-0 items-center gap-3 text-xs leading-[17px] text-muted">
            {changed.size > 0 && <span className="flex items-center gap-1.5 @max-[520px]:hidden">
                <span className="size-[9px] rounded-full" style={{ backgroundColor: `color-mix(in oklab, ${ACCENT} 35%, transparent)` }} aria-hidden="true" />
                <RollingCount value={changed.size} />
                <span className="sr-only">{changed.size}</span>
                {labels.changed}
            </span>}
            <span className="flex items-center gap-1">
              <RollingCount value={countWords(current)} />
              <span className="sr-only">{countWords(current)}</span>
              {labels.words}
            </span>
          </div>
        </div>

        <div className="relative border-t border-border-subtle px-5 pb-5 pt-[18px] @max-[520px]:px-3">
          <motion.div
            className="overflow-hidden text-[13px] leading-[19px]"
            animate={textHeight ? { height: textHeight } : undefined}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 210, damping: 30 }}
          >
            <div dir="auto"><ToneTextView text={current} marks={showChanges ? changed : null} fading={fading} /></div>
          </motion.div>
          <div ref={measureRef} aria-hidden="true" className="pointer-events-none invisible absolute inset-x-5 top-[18px] @max-[520px]:inset-x-3">
            {(isSample
              ? VOICES.map((voice) => composeToneSample({ ...settings, voice }))
              : [current]
            ).map((text, i) => (
              <div key={i} className="absolute inset-x-0 top-0 text-[13px] leading-[19px]">
                <ToneTextView text={text} marks={null} fading={null} />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-border-subtle px-5 pb-3 pt-4 @max-[520px]:px-3">
          <div role="group" aria-label={labels.voiceGroup} className="flex gap-2 @max-[520px]:gap-1">
            {presets.map((preset) => (
              <VoiceChip
                key={preset.voice}
                preset={preset}
                pressed={settings.voice === preset.voice}
                onPress={() => pressPreset(preset)}
              />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-2 @max-[520px]:grid-cols-1">
            <ToneSlider
              label={labels.formality}
              levels={labels.formalityLevels}
              value={settings.formality}
              onChange={(formality) => applySettings({ ...settings, formality })}
            />
            <ToneSlider
              label={labels.detail}
              levels={labels.detailLevels}
              value={settings.detail}
              onChange={(detail) => applySettings({ ...settings, detail })}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border-subtle px-5 py-3 @max-[520px]:px-3">
          <div className="min-w-0 flex-1 @max-[520px]:basis-full">
            <StatusLine
              status={status}
              settingsText={settingsText}
              model={model}
              labels={labels}
              onRetry={() => { setStatus("rewriting"); runRewrite(settingsRef.current); }}
            />
          </div>
          <ChangesSwitch
            checked={showChanges}
            labels={labels}
            onChange={(show) => {
              if (props.showChanges === undefined) setInnerShow(show);
              props.onShowChangesChange?.(show);
            }}
          />
          <div className="ms-auto">
            <CopyButton state={copyState} onCopy={copy} labels={labels} />
          </div>
        </div>
      </div>
      <span role="status" className="sr-only">{announcement}</span>
    </div>
  );
}
