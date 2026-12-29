import { useRef, useState, type ReactNode } from "react";
import {
  AudioLines, Brain, Check, Copy, FileText, Image as ImageIcon, Type, Video, Wrench,
} from "lucide-react";
import type { ModelCardLabels, ModelCardModality } from "./types";
import { MONTHLY_STOPS, formatTokens } from "./types";

export const ACCENT_FILL =
  "oklch(from var(--accent) max(l, min(calc(l + 0.08), 0.63)) c h)";

/** Large provider mark screened with halftone dots, as in the reference header. */
export function HalftoneMark({ mark, size }: { mark?: ReactNode; size: number }) {
  return (
    <div
      aria-hidden="true"
      className="relative shrink-0 overflow-hidden [&_svg]:h-full [&_svg]:w-full"
      style={{ width: size, height: size }}
    >
      {mark}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle, var(--surface) 1.05px, transparent 1.35px)",
          backgroundSize: "4px 4px",
        }}
      />
    </div>
  );
}

const MODALITY_ICONS: Record<ModelCardModality, typeof Type> = {
  text: Type, image: ImageIcon, pdf: FileText, audio: AudioLines,
  video: Video, tools: Wrench, reasoning: Brain,
};
export const ALL_MODALITIES: ModelCardModality[] = [
  "text", "image", "pdf", "audio", "video", "tools", "reasoning",
];

export function ModalityIcons({ supported, labels }: {
  supported: ModelCardModality[]; labels: ModelCardLabels;
}) {
  return (
    <ul aria-label="Modalities" className="flex items-center gap-3">
      {ALL_MODALITIES.map((m) => {
        const Icon = MODALITY_ICONS[m];
        const on = supported.includes(m);
        return (
          <li key={m} className={on ? "text-secondary" : "text-muted opacity-45"}>
            <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
            <span className="sr-only">{on ? labels.modalities[m] : `No ${labels.modalities[m].toLowerCase()}`}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function VolumeSlider({ index, onIndex, label, valueText }: {
  index: number; onIndex: (i: number) => void; label: string; valueText: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const last = MONTHLY_STOPS.length - 1;
  const setFromClientX = (clientX: number) => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const rtl = getComputedStyle(el).direction === "rtl";
    let frac = (clientX - r.left - 11) / Math.max(1, r.width - 22);
    if (rtl) frac = 1 - frac;
    onIndex(Math.round(Math.min(1, Math.max(0, frac)) * last));
  };
  const onKey = (e: React.KeyboardEvent) => {
    const rtl = getComputedStyle(ref.current!).direction === "rtl";
    const step = rtl ? -1 : 1;
    const map: Record<string, number> = {
      ArrowRight: index + step, ArrowUp: index + 1,
      ArrowLeft: index - step, ArrowDown: index - 1,
      PageUp: index + 1, PageDown: index - 1, Home: 0, End: last,
    };
    if (e.key in map) {
      e.preventDefault();
      onIndex(Math.min(last, Math.max(0, map[e.key]!)));
    }
  };
  const pct = (index / last) * 100;
  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={index}
      aria-valuetext={valueText}
      className="relative h-[38px] cursor-pointer touch-none outline-none focus-visible:ring-2 focus-visible:ring-focus"
      onKeyDown={onKey}
      onPointerDown={(e) => {
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        setFromClientX(e.clientX);
      }}
      onPointerMove={(e) => { if (e.buttons) setFromClientX(e.clientX); }}
    >
      <div className="absolute inset-x-[11px] top-1/2 h-[6px] -translate-y-1/2 rounded-full bg-control-track" />
      <div
        className="absolute top-1/2 h-[6px] -translate-y-1/2 rounded-full"
        style={{
          insetInlineStart: 11,
          width: `calc((100% - 22px) * ${pct / 100})`,
          background: ACCENT_FILL,
        }}
      />
      <div
        className="absolute top-1/2 h-[22px] w-[22px] -translate-y-1/2 rounded-full bg-control-thumb shadow-md ring-1 ring-border"
        style={{ insetInlineStart: `calc(11px + (100% - 22px) * ${pct / 100} - 11px)` }}
      />
    </div>
  );
}

export function CopyIdButton({ id, labels, onCopyId }: {
  id: string; labels: ModelCardLabels; onCopyId?: (id: string) => void;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(id);
      setState("copied"); onCopyId?.(id);
    } catch { setState("failed"); }
    setTimeout(() => setState("idle"), 1600);
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={labels.copyModelId}
      className="flex h-8 items-center gap-2 @max-[480px]:h-11 rounded-[13px] border border-border bg-surface px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-focus"
    >
      {state === "copied" ? <Check size={14} strokeWidth={1.5} /> : <Copy size={14} strokeWidth={1.5} />}
      <span aria-live="polite">
        {state === "copied" ? labels.copied : state === "failed" ? labels.copyFailed : labels.copyModelId}
      </span>
    </button>
  );
}

export { formatTokens };
