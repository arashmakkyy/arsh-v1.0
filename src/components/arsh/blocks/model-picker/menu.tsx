import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronRight, Layers } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { ACCENT_INK, HIGHLIGHT_BG, MENU_SURFACE, ROW } from "./classes";
import { cn } from "./cn";
import { ModelMark } from "./marks";
import { motionTokens, pickTransition } from "./motion";
import type { PickerModel, PickerProvider } from "./types";

type Highlight = { top: number; height: number } | null;

export function MenuSurface({ children, className }: { children: ReactNode; className?: string }) {
  const [hl, setHl] = useState<Highlight>(null);
  const reduced = useReducedMotion();
  const onHighlight = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    setHl({ top: el.offsetTop, height: el.offsetHeight });
  }, []);
  return (
    <div
      className={cn("relative p-1.5", className)}
      onPointerLeave={() => setHl(null)}
    >
      <motion.span
        aria-hidden="true"
        className={cn("pointer-events-none absolute inset-x-1.5 top-0 rounded-[14px]", HIGHLIGHT_BG)}
        initial={false}
        animate={{
          y: hl?.top ?? 0,
          height: hl?.height ?? 0,
          opacity: hl ? 1 : 0,
        }}
        transition={pickTransition(reduced, motionTokens.spring.snappy)}
      />
      <HighlightContext.Provider value={{ set: onHighlight, clear: () => setHl(null) }}>
        {children}
      </HighlightContext.Provider>
    </div>
  );
}

type HighlightApi = { set: (el: HTMLElement | null) => void; clear: () => void };

export const HighlightContext = createContext<HighlightApi>({ set: () => {}, clear: () => {} });

export function useRowHighlight() {
  const { set, clear } = useContext(HighlightContext);
  return {
    onPointerEnter: (e: React.PointerEvent<HTMLElement>) => set(e.currentTarget),
    onFocus: (e: React.FocusEvent<HTMLElement>) => set(e.currentTarget),
    onBlur: () => clear(),
  };
}

export function useHighlightSetter() {
  return useContext(HighlightContext).set;
}

export function MenuShell({ children, className }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={pickTransition(reduced, motionTokens.spring.snappy)}
      className={cn(MENU_SURFACE, "origin-[var(--radix-dropdown-menu-content-transform-origin)]", className)}
    >
      {children}
    </motion.div>
  );
}

export function CheckMark({ show }: { show: boolean }) {
  return (
    <span className={cn("inline-flex size-4 shrink-0 items-center justify-center", ACCENT_INK)}>
      {show ? <Check size={16} strokeWidth={1.5} aria-hidden="true" /> : null}
    </span>
  );
}

export function FeaturedRow({
  model, providers, selected, onSelect,
}: {
  model: PickerModel; providers: PickerProvider[]; selected: boolean;
  onSelect: (model: PickerModel) => void;
}) {
  const hl = useRowHighlight();
  return (
    <DropdownMenu.RadioItem
      value={model.id}
      onSelect={() => onSelect(model)}
      className={cn(ROW, "h-[54px] gap-3 px-2.5 py-1.5")}
      {...hl}
    >
      <ModelMark model={model} providers={providers} size={18} />
      <span className="flex min-w-0 flex-1 flex-col gap-px">
        <span className={cn("truncate text-[13px] leading-[16.9px] font-medium tracking-[-0.13px]", selected && ACCENT_INK)}>
          <bdi dir="ltr">{model.name}</bdi>
        </span>
        <span className="truncate text-[12px] leading-[16.2px] tracking-[-0.13px] text-secondary" dir="auto">
          {model.blurb}
        </span>
      </span>
      <CheckMark show={selected} />
    </DropdownMenu.RadioItem>
  );
}


function EffortIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-secondary" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="m12 14 3.5-3.5" />
      <path d="M7.5 16.5a6.5 6.5 0 1 1 9 0" />
    </svg>
  );
}

export function NavRow({
  icon, label, value, onSelect,
}: {
  icon: "effort" | "more"; label: string; value?: string;
  onSelect?: (e: Event) => void;
}) {
  const hl = useRowHighlight();
  const Icon = Layers;
  return (
    <DropdownMenu.Item
      onSelect={onSelect}
      className={cn(ROW, "h-10 gap-3 px-2.5")}
      {...hl}
    >
      {icon === "effort" ? <EffortIcon /> : <Icon size={18} strokeWidth={1.5} className="shrink-0 text-secondary" aria-hidden="true" />}
      <span className="flex-1 truncate text-[13px] leading-[18.85px] tracking-[-0.13px]">{label}</span>
      {value ? (
        <span className="text-[13px] leading-[18.85px] tracking-[-0.13px] text-muted">{value}</span>
      ) : null}
      <ChevronRight size={15} strokeWidth={1.5} className="shrink-0 text-muted rtl:-scale-x-100" aria-hidden="true" />
    </DropdownMenu.Item>
  );
}

export function SubNavTrigger({
  icon, label, value,
}: {
  icon: "effort" | "more"; label: string; value?: string;
}) {
  const hl = useRowHighlight();
  const Icon = Layers;
  return (
    <DropdownMenu.SubTrigger className={cn(ROW, "h-10 gap-3 px-2.5")} {...hl}>
      {icon === "effort" ? <EffortIcon /> : <Icon size={18} strokeWidth={1.5} className="shrink-0 text-secondary" aria-hidden="true" />}
      <span className="flex-1 truncate text-[13px] leading-[18.85px] tracking-[-0.13px]">{label}</span>
      {value ? (
        <span className="text-[13px] leading-[18.85px] tracking-[-0.13px] text-muted">{value}</span>
      ) : null}
      <ChevronRight size={15} strokeWidth={1.5} className="shrink-0 text-muted rtl:-scale-x-100" aria-hidden="true" />
    </DropdownMenu.SubTrigger>
  );
}


export function MenuSeparator() {
  return <DropdownMenu.Separator className="mx-1.5 my-1.5 h-px bg-border-subtle" />;
}

