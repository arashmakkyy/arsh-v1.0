import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { DotMatrixLoader, type DotMatrixState, type DotMatrixVariant } from "../../components/arsh/components/dot-matrix-loader";
import { motionTokens } from "../../components/arsh/lib/motion-tokens";

type Mode = "loading" | "progress" | "success" | "error";

const VARIANTS: { id: DotMatrixVariant; name: string }[] = [
  { id: "wave", name: "Wave" },
  { id: "ripple", name: "Ripple" },
  { id: "orbit", name: "Orbit" },
  { id: "bars", name: "Bars" },
  { id: "spin", name: "Spin" },
];

const MODES: { id: Mode; name: string }[] = [
  { id: "loading", name: "Loading" },
  { id: "progress", name: "Progress" },
  { id: "success", name: "Success" },
  { id: "error", name: "Error" },
];

export function DotMatrixLoaderDemo() {
  const [mode, setMode] = useState<Mode>("loading");
  const [progress, setProgress] = useState(0);
  const [run, setRun] = useState(0);
  const frameRef = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setNarrow(el.clientWidth < 560));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Progress mode simulates an upload: 0 to 100 in about seven seconds,
  // then the loaders resolve into the check.
  useEffect(() => {
    if (mode !== "progress") return;
    setProgress(0);
    const started = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - started) / 7000);
      setProgress(p);
      if (p < 1) raf = requestAnimationFrame(tick);
      else setMode("success");
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode, run]);

  const state: DotMatrixState =
    mode === "success" ? "success" : mode === "error" ? "error" : "loading";
  const status =
    mode === "success"
      ? "Uploaded"
      : mode === "error"
        ? "Upload failed"
        : mode === "progress"
          ? `${Math.round(progress * 100)}%`
          : "Uploading";

  return (
    <div ref={frameRef} className="mx-auto grid w-full max-w-[560px] gap-3 text-[13px]">
      <div className="flex flex-wrap items-center justify-center gap-2 min-[560px]:justify-between">
        <div
          role="group"
          aria-label="Loader state"
          className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-muted)]"
        >
          <div className="flex gap-0.5 p-[3px]">
            {MODES.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMode(m.id)}
                  className={`relative h-[30px] rounded-[10px] px-3 text-[13px] font-medium whitespace-nowrap transition-colors ${
                    active
                      ? "text-[var(--accent)] dark:text-[oklch(from_var(--accent)_calc(max(l,0.72))_c_h)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="dot-matrix-mode-pill"
                      transition={motionTokens.spring.responsive}
                      className="absolute inset-0 rounded-[10px] bg-[var(--surface)] shadow-[0_1px_2px_oklch(0%_0_0/0.08),0_0_0_1px_var(--border-subtle)]"
                    />
                  )}
                  <span className="relative">{m.name}</span>
                </button>
              );
            })}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setRun((r) => r + 1);
            setMode("progress");
          }}
          className="flex h-8 items-center justify-center gap-2 rounded-[13px] border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-[13px] font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)]"
        >
          <RotateCcw className="size-4" aria-hidden />
          Replay
        </button>
      </div>

      <ul className="grid grid-cols-5">
        {VARIANTS.map((v, i) => (
          <li
            key={v.id}
            className={`grid justify-items-center px-1 pt-8 pb-5 min-[560px]:gap-3.5 ${
              i > 0 ? "border-s border-[var(--border-subtle)]" : ""
            } ${narrow ? "gap-3 pt-6 pb-3.5" : "gap-3.5"}`}
          >
            <DotMatrixLoader
              variant={v.id}
              state={state}
              progress={mode === "progress" ? progress : undefined}
              size={narrow ? 40 : 56}
              label={`Uploading, ${v.id} pattern`}
              successLabel="Upload complete"
              errorLabel="Upload failed"
              decorative={i > 0}
            />
            <span className="text-xs font-medium text-[color:color-mix(in_oklab,var(--foreground)_72%,var(--background))]">
              {v.name}
            </span>
          </li>
        ))}
      </ul>

      <p className="flex h-5 items-center justify-center text-xs text-[var(--text-secondary)] tabular-nums">
        {status}
      </p>
    </div>
  );
}
