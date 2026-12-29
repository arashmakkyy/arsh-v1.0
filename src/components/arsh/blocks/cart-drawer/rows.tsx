import { motion, useReducedMotion } from "motion/react";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { RollingNumber } from "./counter";
import type { CartLine, Labels, Product } from "./data";
import { motionTokens, pickTransition } from "./motion";

export const focusRing = "outline-none focus-visible:ring-2 focus-visible:ring-accent/50";

export function CartRow({ line, product, labels, disabled, onSetQty, onRemove }: {
  line: CartLine; product: Product; labels: Labels; disabled: boolean;
  onSetQty: (id: string, qty: number) => void; onRemove: (id: string) => void;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.li
      layout={!reduced}
      initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
      transition={pickTransition(reduced, motionTokens.spring.smooth)}
      className="overflow-hidden"
    >
      <div className="relative mb-1 overflow-hidden rounded-[8px]">
        <div aria-hidden="true" className="absolute inset-0 flex items-center justify-end gap-1.5 rounded-[8px] bg-[color-mix(in_oklab,var(--danger)_8%,var(--surface))] pe-5 text-[13px] font-medium text-danger"><Trash2 className="size-3.5" />{labels.remove}</div>
        <motion.div
          drag={reduced || disabled ? false : "x"}
          dragDirectionLock
          dragConstraints={{ left: -160, right: 0 }}
          dragElastic={0.08}
          onDragEnd={(_, info) => {
            if (info.offset.x < -110 || info.velocity.x < -500) onRemove(product.id);
          }}
          className="relative flex gap-3 rounded-[8px] bg-surface p-2"
        >
          <span className="block size-16 shrink-0 overflow-hidden rounded-[8px] bg-surface-muted">
            {product.imageSrc ? <img src={product.imageSrc} alt={product.name} className="size-full object-cover" draggable={false} /> : null}
          </span>
          <div className="min-w-0 flex-1 pt-0.5">
            <p className="truncate text-[13px] leading-[19px] font-medium">{product.name}</p>
            <p className="truncate text-xs leading-[17px] text-secondary">{product.detail}</p>
            <div role="group" aria-label={product.name} className="mt-[7px] flex h-[30px] w-20 items-center justify-between rounded-full border border-border px-0.5">
              <button type="button" disabled={disabled} aria-label={line.qty === 1 ? labels.removeItem(product.name) : labels.decreaseQty(product.name)}
                onClick={() => (line.qty === 1 ? onRemove(product.id) : onSetQty(product.id, line.qty - 1))}
                className={`flex size-7 cursor-pointer items-center justify-center rounded-full text-secondary transition-colors hover:bg-surface-muted ${focusRing}`}>
                {line.qty === 1 ? <Trash2 className="size-3.5" /> : <Minus className="size-3.5" />}
              </button>
              <span className="text-[13px] font-medium"><RollingNumber value={line.qty} /></span>
              <button type="button" disabled={disabled} aria-label={labels.increaseQty(product.name)}
                onClick={() => onSetQty(product.id, line.qty + 1)}
                className={`flex size-7 cursor-pointer items-center justify-center rounded-full text-secondary transition-colors hover:bg-surface-muted ${focusRing}`}>
                <Plus className="size-3.5" />
              </button>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1.5 pt-0.5">
            <span className="text-[13px] leading-[19px] font-medium"><RollingNumber value={product.price * line.qty} prefix="$" /></span>
            <button type="button" disabled={disabled} aria-label={labels.removeItem(product.name)} onClick={() => onRemove(product.id)}
              className={`flex size-7 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-foreground ${focusRing}`}>
              <X className="size-3.5" />
            </button>
          </div>
        </motion.div>
      </div>
    </motion.li>
  );
}

