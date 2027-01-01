import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { focusRing } from "./classes";
import type { ProductModel } from "./state";

export function StorefrontSections({ model }: { model: ProductModel }) {
  const { product } = model;
  const [openSection, setOpenSection] = useState<string | null>(null);
  return (
<div className="mt-4">
  {product.sections.map((section) => {
    const open = openSection === section.id;
    return (
      <div key={section.id}>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpenSection(open ? null : section.id)}
          className={`flex h-[52px] w-full items-center justify-between rounded-[10px] px-2 text-start text-sm text-foreground transition-colors ${
            open ? "bg-surface-muted" : "hover:bg-surface-muted"
          } ${focusRing}`}
        >
          <bdi dir="ltr">{section.title}</bdi>
          <ChevronDown
            className={`size-4 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
            strokeWidth={1.6}
            aria-hidden
          />
        </button>
        {open ? (
          <div className="px-2 pb-4 pt-1.5">
            {section.body.split("\n\n").map((paragraph) => (
              <p
                key={paragraph}
                className="mb-2 text-sm leading-[20px] text-secondary last:mb-0"
              >
                <bdi dir="ltr">{paragraph}</bdi>
              </p>
            ))}
          </div>
        ) : null}
      </div>
    );
  })}
</div>
  );
}
