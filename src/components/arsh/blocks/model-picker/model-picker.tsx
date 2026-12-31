import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "./cn";
import { DEFAULT_FEATURED, EFFORT_META, sampleModels, sampleProviders, snapEffort } from "./data";
import { ModelMark } from "./marks";
import { MenuSeparator, MenuShell, MenuSurface } from "./menu";
import { RootMenu } from "./root-menu";
import { motionTokens, pickTransition } from "./motion";
import { BackRow, EffortRows, MoreRows } from "./submenu";
import { ModelSummary } from "./summary";
import type { Effort, ModelPickerProps, PickerModel } from "./types";

type Page = "root" | "effort" | "more";

function useIsPhone() {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setPhone(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return phone;
}

export function ModelPicker({
  models = sampleModels,
  providers = sampleProviders,
  featured,
  value,
  defaultValue,
  onValueChange,
  effort: effortProp,
  defaultEffort,
  onEffortChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  showSummary = true,
  className,
}: ModelPickerProps) {
  const reduced = useReducedMotion();
  const phone = useIsPhone();
  const featuredIds = useMemo(() => {
    const ids = featured ?? (models === sampleModels ? DEFAULT_FEATURED : models.slice(0, 4).map((m) => m.id));
    return ids.filter((id) => models.some((m) => m.id === id));
  }, [featured, models]);
  const featuredModels = featuredIds
    .map((id) => models.find((m) => m.id === id))
    .filter((m): m is PickerModel => Boolean(m));
  const moreModels = models.filter((m) => !featuredIds.includes(m.id));

  const [internalValue, setInternalValue] = useState(defaultValue ?? featuredIds[0] ?? models[0]?.id);
  const selectedId = value ?? internalValue;
  const model = models.find((m) => m.id === selectedId) ?? models[0];
  const [internalEffort, setInternalEffort] = useState<Effort>(
    defaultEffort ?? model?.effort?.default ?? "medium",
  );
  const effort = model ? snapEffort(model, effortProp ?? internalEffort) : "medium";
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const open = openProp ?? internalOpen;
  const [page, setPage] = useState<Page>("root");
  const [switchedFrom, setSwitchedFrom] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const prevModelRef = useRef(model);

  if (!model) return null;

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInternalOpen(next);
    if (!next) setPage("root");
    onOpenChange?.(next);
  };

  const chooseModel = (next: PickerModel) => {
    const prev = prevModelRef.current;
    if (value === undefined) setInternalValue(next.id);
    prevModelRef.current = next;
    if (prev && prev.id !== next.id) {
      setSwitchedFrom(prev.name);
      setAnnouncement(
        next.effort
          ? `${next.name}, ${EFFORT_META[snapEffort(next, effort)].label} effort`
          : next.name,
      );
    }
    if (next.effort) {
      const snapped = snapEffort(next, effort);
      if (snapped !== effort) {
        if (effortProp === undefined) setInternalEffort(snapped);
        onEffortChange?.(snapped);
      }
    }
    onValueChange?.(next.id, next);
  };

  const chooseEffort = (next: Effort) => {
    if (effortProp === undefined) setInternalEffort(next);
    setAnnouncement(`${model.name}, ${EFFORT_META[next].label} effort`);
    onEffortChange?.(next);
  };

  return (
    <div className={cn("@container flex w-full flex-col items-center gap-5", className)}>
      <DropdownMenu.Root open={open} onOpenChange={setOpen}>
        <DropdownMenu.Trigger asChild>
          <motion.button
            type="button"
            layout={!reduced}
            transition={pickTransition(reduced, motionTokens.spring.snappy)}
            aria-label={
              model.effort
                ? `Model: ${model.name}, ${EFFORT_META[effort].label.toLowerCase()} effort. Change model`
                : `Model: ${model.name}. Change model`
            }
            className="inline-flex h-[38px] max-w-full cursor-pointer items-center gap-2 rounded-[14px] border border-border-subtle bg-surface px-3 text-[13px] leading-[18.85px] font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-[var(--series-1)]"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={model.id + effort}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={pickTransition(reduced, { duration: motionTokens.duration.fast })}
                className="inline-flex min-w-0 items-center gap-2"
              >
                <ModelMark model={model} providers={providers} size={16} />
                <span className="inline-flex min-w-0 items-baseline gap-[7px]">
                  <span className="truncate"><bdi dir="ltr">{model.name}</bdi></span>
                  {model.effort ? (
                    <span className="shrink-0 text-muted">{EFFORT_META[effort].label}</span>
                  ) : null}
                </span>
              </motion.span>
            </AnimatePresence>
            <ChevronDown
              size={15}
              strokeWidth={1.5}
              aria-hidden="true"
              className={cn("shrink-0 text-muted transition-transform duration-200", open && "rotate-180")}
            />
          </motion.button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            side="top"
            sideOffset={8}
            align="center"
            collisionPadding={12}
            className="z-50 w-[304px] max-w-[calc(100vw-24px)]"
          >
            <MenuShell>
              <MenuSurface className={phone && page === "more" ? "max-h-[320px] overflow-y-auto" : page === "root" ? "pb-[5px]" : undefined}>
                {phone && page === "effort" && model.effort ? (
                  <>
                    <BackRow label="Effort" onSelect={(e) => { e.preventDefault(); setPage("root"); }} />
                    <MenuSeparator />
                    <EffortRows
                      levels={model.effort.levels}
                      value={effort}
                      defaultLevel={model.effort.default}
                      onSelect={chooseEffort}
                      autoHighlight
                    />
                  </>
                ) : phone && page === "more" ? (
                  <>
                    <BackRow label="More models" onSelect={(e) => { e.preventDefault(); setPage("root"); }} />
                    <MenuSeparator />
                    <MoreRows
                      models={moreModels}
                      providers={providers}
                      selectedId={model.id}
                      onSelect={chooseModel}
                    />
                  </>
                ) : (
                  <RootMenu
                    featuredModels={featuredModels}
                    moreModels={moreModels}
                    providers={providers}
                    model={model}
                    effort={effort}
                    phone={phone}
                    onModel={chooseModel}
                    onEffort={chooseEffort}
                    onPage={setPage}
                  />
                )}
              </MenuSurface>
            </MenuShell>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      {showSummary ? (
        <ModelSummary model={model} effort={effort} switchedFrom={switchedFrom} />
      ) : null}
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
