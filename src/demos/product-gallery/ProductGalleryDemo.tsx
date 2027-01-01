import { useState } from "react";
import { RotateCcw, ShoppingBag } from "lucide-react";
import {
  ProductGallery, isSoldOut,
  type ProductGalleryColor, type ProductGallerySize,
} from "../../components/arsh/components/product-gallery";
import oatBed from "./assets/oat-bed.webp";
import oatShams from "./assets/oat-shams.webp";
import oatSeam from "./assets/oat-seam.webp";
import forestBed from "./assets/forest-bed.webp";
import forestShams from "./assets/forest-shams.webp";
import forestSeam from "./assets/forest-seam.webp";
import walnutBed from "./assets/walnut-bed.webp";
import walnutShams from "./assets/walnut-shams.webp";
import walnutSeam from "./assets/walnut-seam.webp";

const COLORS: ProductGalleryColor[] = [
  { value: "oat", label: "Oat", swatch: "oklch(0.86 0.03 80)", images: [
    { src: oatBed, alt: "Oat duvet on a walnut bed" },
    { src: oatShams, alt: "Oat pillow shams" },
    { src: oatSeam, alt: "Oat linen seam detail" },
  ] },
  { value: "forest", label: "Forest", swatch: "oklch(0.42 0.05 145)", images: [
    { src: forestBed, alt: "Forest green duvet on a walnut bed" },
    { src: forestShams, alt: "Forest green pillow shams" },
    { src: forestSeam, alt: "Forest green linen seam detail" },
  ] },
  { value: "walnut", label: "Walnut", swatch: "oklch(0.43 0.06 50)", images: [
    { src: walnutBed, alt: "Walnut duvet on a walnut bed" },
    { src: walnutShams, alt: "Walnut pillow shams" },
    { src: walnutSeam, alt: "Walnut linen seam detail" },
  ] },
];
const SIZES: ProductGallerySize[] = [
  { value: "twin", label: "Twin", soldOut: ["walnut"] },
  { value: "full", label: "Full" },
  { value: "queen", label: "Queen" },
  { value: "king", label: "King", soldOut: ["forest"] },
  { value: "cal-king", label: "Cal king", soldOut: true },
];
const ACCENT =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(l + 0.08, 0.63)) c h))";

export function ProductGalleryDemo() {
  const [color, setColor] = useState("oat");
  const [size, setSize] = useState<string | null>(null);
  const [bag, setBag] = useState(0);
  const [warn, setWarn] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const soldOut = SIZES.filter((s) => isSoldOut(s, color)).map((s) => s.label);
  const dirty = bag > 0 || size !== null || color !== "oat";
  return (
    <div data-accent="blue"
      className="flex min-h-full w-full items-center justify-center bg-background px-6 py-6">
      <a href="#product-gallery-demo" className="sr-only">Skip to product gallery</a>
      <div id="product-gallery-demo"
        className="w-full max-w-[742px] rounded-[24px] border border-border-subtle bg-surface p-6 max-[680px]:border-0 max-[680px]:p-0">
        <ProductGallery
          key={resetKey}
          label="Washed linen duvet set"
          colors={COLORS}
          sizes={SIZES}
          color={color}
          onColorChange={setColor}
          size={size}
          onSizeChange={(v) => { setSize(v); setWarn(false); }}
          aspectRatio={1}
          header={(
            <div>
              <div className="flex items-start justify-between gap-4">
                <h1 className="text-[15px] font-semibold leading-[22px] text-foreground">
                  <bdi dir="ltr">Washed linen duvet set</bdi>
                </h1>
                <span aria-label={`${bag} items in bag`}
                  className="flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-surface-muted px-3 text-[13px] font-medium text-foreground">
                  <ShoppingBag size={14} strokeWidth={1.5} aria-hidden="true" />
                  <bdi dir="ltr" className="tabular-nums">{bag}</bdi>
                </span>
              </div>
              <p className="mt-3 flex items-baseline gap-2 text-[13px] leading-[19px]">
                <span className="font-semibold text-foreground"><bdi dir="ltr">$248</bdi></span>
                <span className="text-secondary">
                  <bdi dir="ltr">{size ? "Cover and two shams" : "Queen set"}</bdi>
                </span>
              </p>
            </div>
          )}
          footer={(
            <div>
              <button type="button"
                onClick={() => { if (size) setBag((b) => b + 1); else setWarn(true); }}
                style={{ background: ACCENT }}
                className="h-[38px] w-full rounded-[14px] text-[13px] font-medium text-white outline-none transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] max-[520px]:h-11">
                <bdi dir="ltr">{warn && !size ? "Choose a size first" : size ? "Add to bag · $248" : "Add to bag"}</bdi>
              </button>
              <div className="mt-4 flex items-center justify-between gap-4">
                <span className="text-[12px] leading-[17px] text-secondary">
                  <bdi dir="ltr">Sold out · {soldOut.join(", ")}</bdi>
                </span>
                {dirty && (
                  <button type="button" aria-label="Reset demo"
                    onClick={() => { setColor("oat"); setSize(null); setBag(0); setWarn(false); setResetKey((k) => k + 1); }}
                    className="grid size-7 shrink-0 place-items-center rounded-full text-secondary outline-none transition hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]">
                    <RotateCcw size={14} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          )}
        />
      </div>
    </div>
  );
}
