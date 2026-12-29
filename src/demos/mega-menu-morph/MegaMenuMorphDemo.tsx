import { useState, type CSSProperties } from "react";
import { MegaMenuMorph } from "../../components/arsh/components/mega-menu-morph";

export function MegaMenuMorphDemo() {
  const [safeArea, setSafeArea] = useState(false);
  const [visited, setVisited] = useState("Explore the menu");
  return (
    <div
      className="flex min-h-full w-full items-center justify-center px-6 py-8 font-sans text-foreground"
      style={{ backgroundColor: "color-mix(in oklab, var(--foreground) 1.5%, var(--background))" }}
    >
      <div className="w-[864px] max-w-full">
        <section className="relative h-[390px] overflow-hidden rounded-3xl border border-border bg-[var(--background)] max-sm:h-[470px] max-sm:rounded-none max-sm:border-0">
          <MegaMenuMorph
            current="products"
            showSafeArea={safeArea}
            style={{ "--mm-sheet-max": "410px" } as CSSProperties}
            onNavigate={(destination) => setVisited(destination.label)}
          />
          <div className="pointer-events-none absolute inset-x-0 top-[60px] bottom-0 flex flex-col items-center justify-center gap-3 border-t border-border-subtle p-6 text-center">
            <h2 className="font-display text-xl leading-[22px] font-medium">
              <bdi>Payments in 46 currencies</bdi>
            </h2>
            <span aria-live="polite" className="text-[13px] leading-[18.85px] text-[var(--text-muted)]">
              <bdi>{visited}</bdi>
            </span>
          </div>
        </section>
        <div className="flex h-[38px] items-center px-2 pt-3">
          <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-foreground">
            <button
              type="button"
              role="switch"
              aria-checked={safeArea}
              aria-label="Show safe area"
              onClick={() => setSafeArea((v) => !v)}
              className="relative h-5 w-8 shrink-0 cursor-pointer rounded-full transition-colors focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none"
              style={{ backgroundColor: safeArea ? "var(--accent)" : "var(--control-track)" }}
            >
              <span
                aria-hidden="true"
                className="absolute top-0.5 size-4 rounded-full bg-[var(--control-thumb)] shadow-[var(--control-thumb-shadow)] transition-[inset-inline-start]"
                style={{ insetInlineStart: safeArea ? 14 : 2 }}
              />
            </button>
            <bdi>Show safe area</bdi>
          </label>
        </div>
      </div>
    </div>
  );
}
