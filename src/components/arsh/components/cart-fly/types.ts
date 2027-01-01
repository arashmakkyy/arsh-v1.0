import type {
  ButtonHTMLAttributes,
  CSSProperties,
  ReactNode,
  RefObject,
} from "react";

export interface CartFlyAddOptions {
  name?: string;
  image?: string;
  source?: HTMLElement | null;
  quantity: number;
}

export interface CartFlyProps {
  /** Items in the cart, controlled. Pair with onCountChange. */
  count?: number;
  /** Items in the cart at first render when uncontrolled. */
  defaultCount?: number;
  /** Called with the new total the moment an item is added. */
  onCountChange?: (count: number) => void;
  /** Called once per add, as the copy leaves. */
  onAdd?: (options: CartFlyAddOptions) => void;
  /** Text for the polite live region after an add. */
  announce?: (name: string | undefined, count: number) => string;
  /** Spoken count, used in the cart's accessible name and announcement. */
  countLabel?: (count: number) => string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export interface CartFlyCartProps {
  /** Visible text beside the icon, such as "Bag". Omit for icon only. */
  label?: ReactNode;
  /** Accessible name. Keep the count in it when you override it. */
  ariaLabel?: string;
  /** Icon at 20px. It squashes from near its base. */
  icon?: ReactNode;
  /** Makes the cart a button. Without it, renders with role="img". */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  buttonProps?: ButtonHTMLAttributes<HTMLButtonElement>;
  ref?: RefObject<HTMLButtonElement | null>;
  className?: string;
}

export interface CartFlyButtonProps {
  /** Product name, used in the accessible name and announcement. */
  name?: string;
  /** Image URL for the copy. Defaults to the source image's currentSrc. */
  image?: string;
  /** Element the copy starts from. Defaults to [data-cart-fly-source]
   *  inside the closest [data-cart-fly-item], then the button. */
  sourceRef?: RefObject<HTMLElement | null>;
  /** Items each press adds. */
  quantity?: number;
  label?: string;
  addedLabel?: string;
  /** How long the Added confirmation stays, in ms. */
  confirmFor?: number;
  variant?: "primary" | "secondary";
  onAdd?: () => void;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
}

export interface FlightSpec {
  id: number;
  image: string;
  from: { x: number; y: number; w: number; h: number; radius: number };
  to: { x: number; y: number };
  quantity: number;
  sourceEl: HTMLElement | null;
}

export function defaultCountLabel(count: number): string {
  if (count === 0) return "empty";
  return count === 1 ? "1 item" : `${count} items`;
}
