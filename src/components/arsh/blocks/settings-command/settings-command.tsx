import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "./cn";
import {
  savedSettings,
  settingDefinitions,
  settingsSections,
  suggestedSettingIds,
  type SettingDefinition,
  type SettingValue,
  type SettingsSection,
} from "./data";
import { SettingsChrome } from "./chrome";
import { Palette, SaveBar, type SaveState } from "./palette";
import { SettingRow } from "./row";

export interface SettingsCommandProps {
  sections?: SettingsSection[];
  settings?: SettingDefinition[];
  defaultValues?: Record<string, SettingValue>;
  suggested?: string[];
  onSave?: (values: Record<string, SettingValue>, changedIds: string[]) => Promise<void> | void;
  onValuesChange?: (values: Record<string, SettingValue>) => void;
  title?: string;
  className?: string;
}

export function SettingsCommand({
  sections = settingsSections,
  settings = settingDefinitions,
  defaultValues = savedSettings,
  suggested = suggestedSettingIds,
  onSave,
  onValuesChange,
  title = "Settings",
  className,
}: SettingsCommandProps) {
  const reduced = useReducedMotion();
  const [saved, setSaved] = useState(defaultValues);
  const [values, setValues] = useState(defaultValues);
  const [activeSection, setActiveSection] = useState(sections[0]?.id ?? "");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeResult, setActiveResult] = useState(0);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [status, setStatus] = useState("");
  const [pulseId, setPulseId] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const sectionRefs = useRef(new Map<string, HTMLElement>());
  const rowRefs = useRef(new Map<string, HTMLDivElement>());
  const controlRefs = useRef(new Map<string, HTMLElement>());
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = useCallback((fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); }, []);

  const changedIds = useMemo(
    () => settings.filter((s) => values[s.id] !== saved[s.id]).map((s) => s.id),
    [settings, values, saved],
  );
  const errors = useMemo(() => {
    const out = new Map<string, string>();
    for (const s of settings) {
      const error = s.validate?.(values[s.id] ?? "");
      if (error && changedIds.includes(s.id)) out.set(s.id, error);
    }
    return out;
  }, [settings, values, changedIds]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return suggested.map((id) => settings.find((s) => s.id === id)).filter((s): s is SettingDefinition => Boolean(s));
    return settings.filter((s) =>
      `${s.label} ${s.description} ${s.keywords ?? ""} ${sections.find((x) => x.id === s.section)?.label ?? ""}`
        .toLowerCase()
        .includes(q),
    );
  }, [query, settings, sections, suggested]);

  const setValue = useCallback(
    (id: string, next: SettingValue) => {
      setValues((prev) => {
        const draft = { ...prev, [id]: next };
        onValuesChange?.(draft);
        return draft;
      });
      if (saveState === "saved" || saveState === "error") setSaveState("idle");
    },
    [onValuesChange, saveState],
  );

  const jumpTo = useCallback(
    (setting: SettingDefinition) => {
      setPaletteOpen(false);
      setQuery("");
      setActiveResult(0);
      setActiveSection(setting.section);
      const row = rowRefs.current.get(setting.id);
      row?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
      setPulseId(setting.id);
      setStatus(`Jumped to ${setting.label}.`);
      later(() => controlRefs.current.get(setting.id)?.focus({ preventScroll: true }), reduced ? 60 : 420);
      later(() => setPulseId((p) => (p === setting.id ? null : p)), reduced ? 700 : 1500);
    },
    [later, reduced],
  );

  const closePalette = useCallback(() => {
    setPaletteOpen(false);
    setQuery("");
    setActiveResult(0);
    later(() => triggerRef.current?.focus(), 30);
  }, [later]);

  const openPalette = useCallback(() => {
    setActiveResult(0);
    setPaletteOpen(true);
  }, []);

  const handleSave = useCallback(async () => {
    const firstInvalid = settings.find((s) => errors.has(s.id));
    if (firstInvalid) {
      setStatus(errors.get(firstInvalid.id) ?? "Fix the highlighted setting before saving.");
      jumpTo(firstInvalid);
      return;
    }
    setSaveState("saving");
    try {
      if (onSave) await onSave(values, changedIds);
      else await new Promise((resolve) => window.setTimeout(resolve, 900));
      setSaved(values);
      setSaveState("saved");
      setStatus(`${changedIds.length} ${changedIds.length === 1 ? "change" : "changes"} saved.`);
      later(() => setSaveState("idle"), 2600);
    } catch {
      setSaveState("error");
      setStatus("Saving failed. Try again.");
    }
  }, [changedIds, errors, jumpTo, later, onSave, settings, values]);

  const handleDiscard = useCallback(() => {
    setValues(saved);
    onValuesChange?.(saved);
    setSaveState("idle");
    setStatus("Changes discarded.");
  }, [onValuesChange, saved]);

  const onScroll = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const top = scroller.getBoundingClientRect().top;
    let current = sections[0]?.id ?? "";
    for (const section of sections) {
      const el = sectionRefs.current.get(section.id);
      if (el && el.getBoundingClientRect().top - top <= 90) current = section.id;
    }
    setActiveSection(current);
  }, [sections]);

  const goSection = (id: string) => {
    setActiveSection(id);
    sectionRefs.current.get(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  return (
    <div ref={rootRef} className={cn("@container h-full min-h-0 w-full", className)}>
    <div
      data-sc-frame
      onKeyDown={(e) => {
        const target = e.target as HTMLElement;
        const typing = target.tagName === "INPUT" || target.tagName === "TEXTAREA";
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openPalette(); }
        if (e.key === "/" && !typing && !paletteOpen) { e.preventDefault(); openPalette(); }
      }}
      className="relative grid h-full min-h-0 w-full grid-cols-[208px_minmax(0,1fr)] grid-rows-[56px_minmax(0,1fr)] overflow-hidden rounded-[24px] border border-border bg-background text-xs leading-[17.4px] tracking-[-0.06px] text-foreground antialiased @max-[719px]:grid-cols-1 @max-[719px]:grid-rows-[56px_auto_minmax(0,1fr)]"
    >
      <SettingsChrome
        title={title}
        sections={sections}
        settings={settings}
        changedIds={changedIds}
        activeSection={activeSection}
        paletteOpen={paletteOpen}
        reduced={Boolean(reduced)}
        triggerRef={triggerRef}
        onOpenPalette={openPalette}
        onGoSection={goSection}
      />
      <div className="relative min-h-0 min-w-0">
        <div
          ref={scrollerRef}
          onScroll={onScroll}
          className="h-full overflow-y-auto px-8 pb-[120px] @min-[720px]:pt-2 @max-[719px]:px-4 @max-[719px]:pb-[112px]"
        >
          {sections.map((section) => (
            <section
              key={section.id}
              ref={(el) => { if (el) sectionRefs.current.set(section.id, el); }}
              aria-label={section.label}
              className="scroll-mt-2 pt-5 [&:not(:first-child)]:mt-5"
            >
              <h3 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.15px]">
                <bdi dir="auto">{section.label}</bdi>
              </h3>
              <div className="mt-1">
                {settings.filter((s) => s.section === section.id).map((setting) => (
                  <SettingRow
                    key={setting.id}
                    setting={setting}
                    value={values[setting.id] ?? ""}
                    edited={changedIds.includes(setting.id)}
                    error={errors.get(setting.id)}
                    pulse={pulseId === setting.id}
                    reduced={Boolean(reduced)}
                    onChange={(next) => setValue(setting.id, next)}
                    rowRef={(el) => { if (el) rowRefs.current.set(setting.id, el); }}
                    controlRef={(el) => { if (el) controlRefs.current.set(setting.id, el); }}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
        <SaveBar count={changedIds.length} state={saveState} onDiscard={handleDiscard} onSave={handleSave} />
      </div>

      <Palette
        open={paletteOpen}
        query={query}
        results={results}
        activeIndex={Math.min(activeResult, Math.max(0, results.length - 1))}
        suggested={!query.trim()}
        onQuery={(next) => { setQuery(next); setActiveResult(0); }}
        onActive={setActiveResult}
        onPick={jumpTo}
        onClose={closePalette}
      />
      <p role="status" aria-live="polite" className="sr-only">{status}</p>
    </div>
    </div>
  );
}

export default SettingsCommand;
