import { CartFly, CartFlyButton, CartFlyCart } from "../../components/arsh/components/cart-fly";
import { PRODUCTS } from "./products";

export function CartFlyDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center p-6 max-sm:p-6">
      <CartFly>
        <section className="w-[760px] max-w-full rounded-[24px] border border-[var(--border)] bg-[var(--surface)] text-[13px] leading-[18.85px] text-[var(--foreground)] max-sm:rounded-none max-sm:border-0 max-sm:bg-transparent">
          <header className="flex h-[57px] items-center justify-between gap-3 border-b border-[var(--border-subtle)] py-3 ps-6 pe-3 max-sm:px-1">
            <span className="text-[14px] leading-[20.3px] font-medium">Studio objects</span>
            <CartFlyCart label="Bag" onClick={() => {}} />
          </header>
          <ul className="grid grid-cols-4 gap-x-4 gap-y-6 px-6 pt-5 pb-6 max-sm:grid-cols-2 max-sm:gap-x-3 max-sm:gap-y-4 max-sm:px-1 max-sm:py-3">
            {PRODUCTS.map((p) => (
              <li key={p.name} data-cart-fly-item="">
                <span
                  data-cart-fly-source=""
                  className="block aspect-square overflow-hidden rounded-[14px] bg-[var(--surface-muted)]"
                >
                  <img src={p.image} alt={p.alt} className="h-full w-full object-cover" draggable={false} />
                </span>
                <span className="mt-[11px] block font-medium max-sm:mt-3">{p.name}</span>
                <span className="flex items-baseline justify-between gap-2 text-[12px] leading-[17.4px]">
                  <span className="text-[var(--text-muted)] max-sm:hidden">{p.detail}</span>
                  <span>{p.price}</span>
                </span>
                <CartFlyButton
                  name={p.name}
                  label="Add"
                  variant="secondary"
                  className="mt-3 w-full"
                />
              </li>
            ))}
          </ul>
        </section>
      </CartFly>
    </div>
  );
}
