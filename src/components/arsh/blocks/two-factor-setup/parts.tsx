import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "./cn";
import { encodeQr } from "./qr";

export const btnBase =
  "inline-flex h-8 shrink-0 items-center justify-center gap-2 rounded-[13px] border px-3 text-[13px] font-medium leading-[18.85px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] disabled:opacity-[0.52]";
export const btnPrimary =
  "border-[var(--accent)] bg-[var(--accent)] text-white hover:opacity-90 dark:border-[color:oklch(from_var(--accent)_calc(l_+_0.17)_c_h)] dark:bg-[color:oklch(from_var(--accent)_calc(l_+_0.17)_c_h)]";
export const btnOutline =
  "border-[var(--border-subtle)] bg-surface text-foreground hover:bg-surface-muted";
export const btnGhost =
  "border-transparent text-secondary hover:bg-surface-muted hover:text-foreground focus:bg-surface-muted focus:text-foreground";

const GLYPHS = {
  download: [
    "M2.99969 17.0002C2.99969 17.9302 2.99969 18.3952 3.10192 18.7767C3.37932 19.8119 4.18796 20.6206 5.22324 20.898C5.60474 21.0002 6.06972 21.0002 6.99969 21.0002L16.9997 21.0002C17.9297 21.0002 18.3947 21.0002 18.7762 20.898C19.8114 20.6201 20.6201 19.8119 20.8975 18.7767C20.9997 18.3952 20.9997 17.9302 20.9997 17.0002",
    "M16.4998 11.5002C16.4998 11.5002 13.1856 16.0002 11.9997 16.0002C10.8139 16.0002 7.49976 11.5002 7.49976 11.5002M11.9997 15.0002V3.00016",
  ],
  phone: [
    "M13.5 2H10.5C8.14298 2 6.96447 2 6.23223 2.73223C5.5 3.46447 5.5 4.64298 5.5 7V17C5.5 19.357 5.5 20.5355 6.23223 21.2678C6.96447 22 8.14298 22 10.5 22H13.5C15.857 22 17.0355 22 17.7678 21.2678C18.5 20.5355 18.5 19.357 18.5 17V7C18.5 4.64298 18.5 3.46447 17.7678 2.73223C17.0355 2 15.857 2 13.5 2Z",
    "M12.125 19H12M12.25 19C12.25 19.1381 12.1381 19.25 12 19.25C11.8619 19.25 11.75 19.1381 11.75 19C11.75 18.8619 11.8619 18.75 12 18.75C12.1381 18.75 12.25 18.8619 12.25 19Z",
  ],
  key: [
    "M14.5 9.5a5.5 5.5 0 1 0 5.5 5.5c0-.34-.03-.67-.09-1L21 13.9V10h-3.9l-1.1-1.1c.33.06.66.1 1 .1a5.5 5.5 0 0 0-2.5.5Z",
  ],
  alert: ["M12 8v5", "M12 16.5h.01"],
} as const;

export function Glyph({ name, className }: { name: keyof typeof GLYPHS; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      {name === "alert" && <circle cx="12" cy="12" r="9" />}
      {GLYPHS[name].map((d) => <path key={d.slice(0, 20)} d={d} />)}
    </svg>
  );
}

/** Fictional issuer mark (sample brand), two-peak geometric glyph. */
export function IssuerMark({ label, className }: { label: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" role="img" aria-label={label} className={className}>
      <path d="M12 2.5 4 21.5h4.6L12 12l3.4 9.5H20L12 2.5Z" fill="currentColor" fillOpacity="0.92" />
      <path d="M12 2.5 4 21.5h4.6L12 12V2.5Z" fill="currentColor" fillOpacity="0.45" />
    </svg>
  );
}

export function QrSvg({ value, label, className }: { value: string; label: string; className?: string }) {
  const grid = useMemo(() => encodeQr(value), [value]);
  const size = grid.length;
  const path = useMemo(() => {
    let d = "";
    for (let y = 0; y < size; y++) {
      let x = 0;
      while (x < size) {
        if (!grid[y]?.[x]) { x++; continue; }
        let w = 1;
        while (x + w < size && grid[y]?.[x + w]) w++;
        const inEye = (y < 8 && (x < 8 || x + w > size - 8)) || (y >= size - 8 && x < 8);
        if (!inEye) d += `M${x} ${y}h${w}v1h-${w}z`;
        x += w;
      }
    }
    return d;
  }, [grid, size]);
  const eye = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x + 0.5} y={y + 0.5} width="6" height="6" rx="1.7" fill="none" stroke="currentColor" strokeWidth="1" />
      <rect x={x + 2} y={y + 2} width="3" height="3" rx="0.9" fill="currentColor" />
    </g>
  );
  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} shapeRendering="crispEdges" className={className}>
      <path d={path} fill="currentColor" />
      {eye(0, 0)}{eye(size - 7, 0)}{eye(0, size - 7)}
    </svg>
  );
}

export function useCopy(): [string, (text: string) => Promise<boolean>] {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async (text: string) => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      ok = false;
      setState("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2000);
    return ok;
  };
  return [state, copy];
}

export function CopyGlyph({ copied }: { copied: boolean }) {
  return copied
    ? <Check className="size-4" strokeWidth={1.75} aria-hidden />
    : <Copy className="size-4" strokeWidth={1.75} aria-hidden />;
}

export function StepHead({ title, desc }: { title: string; desc: string }) {
  return (
    <div>
      <h3 className="font-[family-name:var(--font-display)] text-[13px] font-medium leading-[14.3px] tracking-[-0.03em] text-foreground">
        {title}
      </h3>
      <p className="mt-[4px] text-[13px] leading-[18.85px] text-secondary">{desc}</p>
    </div>
  );
}

export { cn };
