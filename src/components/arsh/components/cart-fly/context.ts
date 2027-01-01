import { createContext, useContext } from "react";
import type { CartFlyAddOptions } from "./types";

export interface CartFlyContextValue {
  landed: number;
  countLabel: (count: number) => string;
  registerCart: (el: HTMLElement | null, catchImpulse: (() => void) | null) => void;
  add: (options: CartFlyAddOptions & { buttonEl: HTMLElement | null }) => void;
}

export const CartFlyContext = createContext<CartFlyContextValue | null>(null);

export function useCartFly(): CartFlyContextValue {
  const ctx = useContext(CartFlyContext);
  if (!ctx) throw new Error("CartFly parts must be used inside <CartFly>.");
  return ctx;
}
