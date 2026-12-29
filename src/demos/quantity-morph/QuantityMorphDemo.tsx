import { useState, type ComponentType } from "react";
import { QuantityMorph } from "../../components/arsh/components/quantity-morph";
import { SalmonThumb, TastingThumb, WineThumb } from "./scenes";

interface Dish {
  name: string;
  detail: string;
  price: number;
  max: number;
  Thumb: ComponentType;
}

const DISHES: Dish[] = [
  { name: "Seared salmon", detail: "Charred lemon", price: 24, max: 9, Thumb: SalmonThumb },
  { name: "Tasting plate", detail: "Five courses", price: 38, max: 3, Thumb: TastingThumb },
  { name: "House red", detail: "500 ml", price: 22, max: 9, Thumb: WineThumb },
];

export function QuantityMorphDemo() {
  const [quantities, setQuantities] = useState([1, 0, 0]);
  const items = quantities.reduce((sum, q) => sum + q, 0);
  const total = DISHES.reduce((sum, dish, i) => sum + dish.price * (quantities[i] ?? 0), 0);

  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full items-center justify-center bg-background px-6 py-8 font-sans text-foreground max-[520px]:px-6"
    >
      <section
        aria-label="Takeaway order"
        className="w-[440px] max-w-full rounded-3xl border border-border bg-surface px-2 pt-2 text-[13px] leading-[1.45] max-[520px]:border-transparent max-[520px]:bg-transparent"
      >
        <header className="flex items-baseline justify-between gap-3 px-4 pb-2 pt-4 max-[520px]:px-3">
          <h3 className="font-[Geist] text-sm font-medium leading-[1.1]">
            Tonight&rsquo;s menu
          </h3>
          <span className="text-muted">
            <bdi>Ready in 25 min</bdi>
          </span>
        </header>

        <ul>
          {DISHES.map((dish, index) => (
            <li
              key={dish.name}
              className={`grid grid-cols-[auto_1fr_auto] items-center gap-3.5 px-4 py-3 max-[520px]:min-h-[76px] max-[520px]:px-1 ${
                index > 0 ? "border-t border-border-subtle" : ""
              }`}
            >
              <span className="block size-14 overflow-hidden rounded-[14px] bg-surface-muted max-[520px]:size-11">
                <dish.Thumb />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-medium">
                  <bdi>{dish.name}</bdi>
                </span>
                <span className="block text-xs leading-[1.45] text-muted max-[520px]:hidden">
                  <bdi>{dish.detail}</bdi>
                </span>
                <span className="block text-secondary">
                  <bdi>${dish.price}</bdi>
                </span>
              </span>
              <QuantityMorph
                size="sm"
                name={dish.name}
                max={dish.max}
                value={quantities[index] ?? 0}
                onValueChange={(next) =>
                  setQuantities((qs) => qs.map((q, i) => (i === index ? next : q)))
                }
              />
            </li>
          ))}
        </ul>

        <footer className="-mx-2 mt-1 flex items-baseline justify-between gap-3 border-t border-border px-6 pb-[18px] pt-4 max-[520px]:border-t-0 max-[520px]:shadow-[inset_0_1px_0_var(--border)]">
          <span className="leading-[18.85px] text-secondary">
            <bdi>{items === 0 ? "Nothing added yet" : items === 1 ? "1 item" : `${items} items`}</bdi>
          </span>
          <span className="text-sm font-medium leading-[20.3px]">
            <bdi>${total}</bdi>
          </span>
        </footer>
      </section>
    </div>
  );
}
