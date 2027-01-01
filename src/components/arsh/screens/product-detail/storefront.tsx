import {
  Heart,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { useState } from "react";
import { focusRing } from "./classes";
import { Stars } from "./marks";
import { StorefrontGallery } from "./gallery";
import { StorefrontSections } from "./sections";
import { money, type ProductModel } from "./state";

const SHIPPING_ICONS = [Package, RotateCcw, ShieldCheck];

export function Storefront({ model }: { model: ProductModel }) {
  const { labels, product, finish, size, selected } = model;
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState(false);
  const price = model.prices[size.id] ?? size.price;
  const soldOut = selected.available === 0 && !model.sellWhenOut;
  const maxQuantity = model.props.maxQuantity ?? 9;

  const addToBag = async () => {
    setAdding(true);
    setAddError(false);
    try {
      await model.props.onAddToCart?.({
        finishId: finish.id,
        sizeId: size.id,
        quantity: model.quantity,
      });
      model.setCartCount(model.cartCount + model.quantity);
      model.showToast(labels.addedToBag);
    } catch {
      setAddError(true);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1020px] px-4 pb-12 pt-[39px] min-[360px]:pt-[43px] min-[700px]:px-6 min-[900px]:pt-6 min-[1080px]:pt-[45px]">
      <div className="flex flex-col gap-[28px] min-[360px]:max-[899px]:gap-[44px] min-[900px]:flex-row min-[900px]:gap-[54px]">
        <StorefrontGallery model={model} />
        <div className="w-full shrink-0 min-[900px]:w-[422px]">
          <div className="flex items-start gap-3">
            <h2 className="min-w-0 flex-1 font-[family-name:var(--font-display)] text-xl font-medium leading-[26px] tracking-[-0.02em] text-foreground">
              <bdi dir="ltr">{model.title}</bdi>
            </h2>
            <span className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full bg-surface-muted px-3 max-[899px]:h-11 max-[899px]:w-14 text-sm tabular-nums text-foreground">
              <ShoppingBag className="size-4" strokeWidth={1.6} aria-hidden />
              {model.cartCount}
            </span>
            <button
              type="button"
              aria-label={labels.saveForLater}
              aria-pressed={model.wishlist}
              onClick={() => {
                model.setWishlist(!model.wishlist);
                model.props.onWishlistChange?.(!model.wishlist);
              }}
              className={`grid size-8 shrink-0 place-items-center rounded-full text-foreground hover:bg-surface-muted max-[899px]:size-11 ${focusRing}`}
            >
              <Heart
                className={`size-[18px] ${model.wishlist ? "fill-danger text-danger" : ""}`}
                strokeWidth={1.6}
                aria-hidden
              />
            </button>
          </div>

          <div className="mt-[14px] flex flex-wrap items-center gap-x-4 gap-y-1 max-[899px]:mt-[15px]">
            <span className="text-base tabular-nums text-foreground">
              {money(price, model.props.currency, model.props.locale)}
            </span>
            <span className="ms-[6px] flex items-center gap-2 text-sm">
              <Stars rating={product.rating} />
              <span className="font-medium tabular-nums text-accent">
                {product.rating.toFixed(1)}
              </span>
              <span className="tabular-nums text-muted">({product.reviewCount})</span>
            </span>
          </div>
          <p className="mt-[4px] text-sm leading-[19px] text-secondary max-[899px]:mt-[22px]">
            <bdi dir="ltr">{model.description}</bdi>
          </p>

          <p className="mt-6 text-sm leading-[19px] max-[899px]:mt-[20px]">
            <span className="font-medium text-foreground">{labels.finish}</span>{" "}
            <span className="text-muted">
              <bdi dir="ltr">{finish.name}</bdi>
            </span>
          </p>
          <div role="radiogroup" aria-label={labels.finish} className="mt-2.5 flex gap-2 min-[360px]:max-[899px]:mt-[14px]">
            {product.finishes.map((option) => {
              const active = option.id === finish.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={option.name}
                  onClick={() => {
                    model.setFinishId(option.id);
                    model.setPhotoIndex(0);
                  }}
                  className={`grid size-9 place-items-center rounded-full max-[899px]:size-11 ${focusRing} ${
                    active ? "ring-2 ring-accent ring-offset-2 ring-offset-surface" : ""
                  }`}
                >
                  <span
                    aria-hidden
                    className="size-7 rounded-full border border-border max-[899px]:size-8"
                    style={{ background: option.swatch }}
                  />
                </button>
              );
            })}
          </div>

          <p className="mt-6 text-sm leading-[19px] max-[899px]:mt-[18px]">
            <span className="font-medium text-foreground">{labels.size}</span>{" "}
            <span className="text-muted">
              <bdi dir="ltr">{size.note ?? ""}</bdi>
            </span>
          </p>
          <div role="radiogroup" aria-label={labels.size} className="mt-2.5 grid grid-cols-2 gap-2">
            {product.sizes.map((option) => {
              const active = option.id === size.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => model.setSizeId(option.id)}
                  className={`rounded-[14px] border px-3.5 py-3 text-start transition-colors ${focusRing} ${
                    active
                      ? "border-accent bg-accent/[0.06]"
                      : "border-border bg-surface hover:border-border-strong"
                  }`}
                >
                  <span
                    className={`block text-sm leading-[19px] ${
                      active ? "font-medium text-accent" : "text-foreground"
                    }`}
                  >
                    <bdi dir="ltr">{option.name}</bdi>
                  </span>
                  <span className="block text-sm tabular-nums leading-[19px] text-muted">
                    {money(
                      model.prices[option.id] ?? option.price,
                      model.props.currency,
                      model.props.locale,
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex gap-2">
            <div className="flex h-[42px] shrink-0 items-center rounded-[14px] border border-border bg-surface px-1">
              <button
                type="button"
                aria-label={labels.decreaseQuantity}
                disabled={model.quantity <= 1}
                onClick={() => model.setQuantity(model.quantity - 1)}
                className={`grid size-8 place-items-center rounded-[10px] text-secondary hover:bg-surface-muted disabled:opacity-40 ${focusRing}`}
              >
                <Minus className="size-4" strokeWidth={1.6} aria-hidden />
              </button>
              <span
                aria-label={labels.quantity}
                className="w-7 text-center text-sm tabular-nums text-foreground"
              >
                {model.quantity}
              </span>
              <button
                type="button"
                aria-label={labels.increaseQuantity}
                disabled={model.quantity >= maxQuantity}
                onClick={() => model.setQuantity(model.quantity + 1)}
                className={`grid size-8 place-items-center rounded-[10px] text-secondary hover:bg-surface-muted disabled:opacity-40 ${focusRing}`}
              >
                <Plus className="size-4" strokeWidth={1.6} aria-hidden />
              </button>
            </div>
            {soldOut ? (
              <button
                type="button"
                onClick={() =>
                  model.props.onNotify?.({
                    finishId: finish.id,
                    sizeId: size.id,
                    quantity: model.quantity,
                  })
                }
                className={`h-[42px] flex-1 rounded-[14px] border border-foreground bg-surface text-sm font-medium text-foreground transition-colors hover:bg-surface-muted ${focusRing}`}
              >
                {labels.notifyMe}
              </button>
            ) : (
              <button
                type="button"
                disabled={adding}
                onClick={addToBag}
                className={`flex h-[42px] flex-1 items-center justify-center gap-2 rounded-[14px] bg-accent text-sm font-medium text-white transition-colors hover:bg-accent-strong disabled:opacity-60 ${focusRing}`}
              >
                <ShoppingBag className="size-4" strokeWidth={1.6} aria-hidden />
                {adding
                  ? labels.adding
                  : addError
                    ? labels.tryAgain
                    : `${labels.addToBag} · ${money(price * model.quantity, model.props.currency, model.props.locale)}`}
              </button>
            )}
          </div>

          <ul className="mt-5 flex flex-col gap-2">
            {product.shipping.map((line, i) => {
              const Icon = SHIPPING_ICONS[i % SHIPPING_ICONS.length]!;
              return (
                <li key={line.title} className="flex items-center gap-2.5 text-sm leading-[19px]">
                  <Icon className="size-4 shrink-0 text-secondary" strokeWidth={1.6} aria-hidden />
                  <span className="text-foreground">
                    <bdi dir="ltr">{line.title}</bdi>
                  </span>
                  <span className="text-muted">
                    <bdi dir="ltr">{line.text}</bdi>
                  </span>
                </li>
              );
            })}
          </ul>

          <StorefrontSections model={model} />
        </div>
      </div>
    </div>
  );
}
