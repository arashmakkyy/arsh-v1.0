import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { cn } from "./cn";
import { BrandMark, CaseStudyPanel } from "./parts";
import { sampleBrands } from "./sample-data";
import { DEFAULT_LABELS, type LogoFieldBrand, type LogoFieldProps } from "./types";
import { useField } from "./use-field";

function useCountUp(target: number, reduced: boolean) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(reduced ? target : 0);
  useEffect(() => {
    if (reduced) { setValue(target); return; }
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver((entries) => {
      if (!entries[0]?.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min((now - start) / 1400, 1);
        setValue(Math.round(target * (1 - Math.pow(1 - t, 4))));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [target, reduced]);
  return { ref, value };
}

export function LogoField({
  brands = sampleBrands,
  count = 24000,
  title = "Loved by {count} teams",
  description = "Explore customer stories.",
  onOpenCaseStudy,
  labels: labelOverrides,
  className,
}: LogoFieldProps) {
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...labelOverrides }), [labelOverrides]);
  const reduced = useReducedMotion() ?? false;
  const [active, setActive] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [focusIndex, setFocusIndex] = useState(0);
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<number>(0);
  const field = useField(brands.length, reduced);
  const counter = useCountUp(count, reduced);
  const openBrand = brands.find((b) => b.id === openId) ?? null;
  const formatted = count.toLocaleString("en-US");
  const [before, after] = title.split("{count}");

  const open = useCallback((brand: LogoFieldBrand, index: number) => {
    if (!brand.caseStudy) return;
    if (onOpenCaseStudy?.(brand) === false) return;
    returnTo.current = index;
    setOpenId(brand.id);
  }, [onOpenCaseStudy]);

  const close = useCallback(() => {
    setOpenId(null);
    requestAnimationFrame(() => buttons.current[returnTo.current]?.focus());
  }, []);

  useEffect(() => {
    if (!openId) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openId, close]);

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const cols = (() => {
      const first = field.cells.current[0]?.getBoundingClientRect();
      const second = field.cells.current[1]?.getBoundingClientRect();
      if (!first || !second || second.y !== first.y) return 1;
      let n = 0;
      for (const c of field.cells.current) {
        if (c && Math.abs(c.getBoundingClientRect().y - first.y) < 2) n++;
      }
      return Math.max(n, 1);
    })();
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    let next: number | null = null;
    if (e.key === "ArrowRight") next = index + (rtl ? -1 : 1);
    else if (e.key === "ArrowLeft") next = index + (rtl ? 1 : -1);
    else if (e.key === "ArrowDown") next = index + cols;
    else if (e.key === "ArrowUp") next = index - cols;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = brands.length - 1;
    else if (e.key === "Escape" && openId) { close(); return; }
    if (next === null) return;
    e.preventDefault();
    const clamped = Math.min(Math.max(next, 0), brands.length - 1);
    setFocusIndex(clamped);
    buttons.current[clamped]?.focus();
  };

  return (
    <section className={cn("@container w-full font-[family-name:var(--font-body)] text-[13px] leading-[18.85px] tracking-[-0.065px] text-foreground", className)}>
      <div className="flex flex-col gap-8 px-4 py-12 @min-[480px]:gap-12 @min-[480px]:px-10 @min-[480px]:py-[88px]">
        <header className="flex flex-col items-center gap-3 text-center">
          <h2 className="font-[family-name:var(--font-display)] text-[20px] font-medium leading-[22px] tracking-[-0.6px]">
            {before}
            <span ref={counter.ref} className="relative inline-block">
              <span aria-hidden="true" className="invisible">{formatted}</span>
              <span aria-hidden="true" className="absolute inset-0 text-center">
                <bdi dir="ltr">{counter.value.toLocaleString("en-US")}</bdi>
              </span>
              <span className="sr-only">{formatted}</span>
            </span>
            {after}
          </h2>
          {description && <p dir="auto" className="text-[13px] leading-[18.85px] text-secondary">{description}</p>}
        </header>

        <div
          className="relative"
          style={{ touchAction: "pan-y" }}
          onPointerMove={field.onPointerMove}
          onPointerLeave={() => { field.onPointerLeave(); setActive(null); }}
          onClick={() => { if (openId) close(); }}
        >
          <ul
            aria-hidden={openId ? true : undefined}
            className={cn(
              "grid grid-cols-3 transition-[opacity,filter] duration-300 @min-[480px]:grid-cols-4 @min-[760px]:grid-cols-6",
              openId && "pointer-events-none opacity-[0.18] blur-[1.5px]",
            )}
          >
            {brands.map((brand, i) => {
              const isActive = active === brand.id && !openId;
              const inner = (
                <span
                  ref={(el) => { field.inners.current[i] = el; }}
                  className="flex flex-col items-center gap-2.5 will-change-transform"
                >
                  <BrandMark brand={brand} />
                  <span className="relative block h-[18px] min-w-[49px] text-center text-[12px] leading-[18px]">
                    <span
                      className={cn(
                        "block whitespace-nowrap text-secondary transition-[opacity,transform,filter] duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
                        isActive && brand.caseStudy && "-translate-y-1.5 opacity-0 blur-[2px]",
                      )}
                    >
                      <bdi dir="ltr">{brand.name}</bdi>
                    </span>
                    {brand.caseStudy && (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute inset-x-0 top-0 flex items-center justify-center gap-1 whitespace-nowrap font-medium text-accent transition-[opacity,transform,filter] duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
                          isActive ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-0 blur-[2px]",
                        )}
                      >
                        {labels.story}
                        <ArrowRight size={14} strokeWidth={1.5} aria-hidden className="rtl:-scale-x-100" />
                      </span>
                    )}
                  </span>
                </span>
              );
              return (
                <li
                  key={brand.id}
                  ref={(el) => { field.cells.current[i] = el; }}
                  className="h-[84px] @min-[480px]:h-[88px]"
                  onPointerEnter={() => setActive(brand.id)}
                >
                  {brand.caseStudy ? (
                    <button
                      ref={(el) => { buttons.current[i] = el; }}
                      type="button"
                      tabIndex={i === focusIndex ? 0 : -1}
                      aria-label={labels.readCaseStudy(brand.name)}
                      aria-haspopup="dialog"
                      disabled={!!openId}
                      onClick={(e) => { e.stopPropagation(); open(brand, i); }}
                      onFocus={() => { setActive(brand.id); setFocusIndex(i); field.focusAt(i); }}
                      onBlur={() => setActive(null)}
                      onKeyDown={(e) => onKeyDown(e, i)}
                      className="flex h-full w-full items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus-outline)] disabled:pointer-events-none"
                    >
                      {inner}
                    </button>
                  ) : (
                    <span className="flex h-full w-full items-center justify-center">{inner}</span>
                  )}
                </li>
              );
            })}
          </ul>

          <AnimatePresence>
            {openBrand && (
              <CaseStudyPanel
                key={openBrand.id}
                brand={openBrand}
                labels={labels}
                reduced={reduced}
                onClose={close}
                closeRef={closeRef}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
