export interface Product { id: string; name: string; detail: string; price: number; imageSrc?: string }
export interface CartLine { id: string; qty: number }

export const PRODUCTS: Product[] = [
  { id: "chair", name: "Oak lounge chair", detail: "Oak and sheepskin", price: 1240 },
  { id: "lamp", name: "Dome table lamp", detail: "Opal glass, 2700K", price: 186 },
  { id: "carafe", name: "Ribbed carafe", detail: "Blown glass, 1 L", price: 64 },
  { id: "cups", name: "Stoneware cups", detail: "Set of two, speckled", price: 48 },
  { id: "bowls", name: "Nesting bowls", detail: "Glazed pair", price: 56 },
  { id: "throw", name: "Linen throw", detail: "Fringed linen", price: 118 },
];

export const FREE_SHIPPING = 250;
export const SHIPPING = 12;
export const PROMO = { code: "STUDIO10", rate: 0.1 } as const;

export const money = (n: number) => `$${n.toLocaleString("en-US")}`;

export interface Labels {
  title: string; cart: string; addToCart: string; added: string;
  yourCart: string; item: string; items: string; closeCart: string;
  freeShippingUnlocked: string; awayFromFreeShipping: (amount: string) => string;
  remove: string; decreaseQty: (name: string) => string; increaseQty: (name: string) => string;
  removeItem: (name: string) => string; addItem: (name: string) => string;
  cartCount: (count: number) => string;
  promoCode: string; apply: string; promoHint: string;
  promoInvalid: (code: string) => string; promoOff: string;
  subtotal: string; discount: string; shipping: string; free: string; total: string;
  demoCheckout: string; empty: string; keepBrowsing: string;
  orderPlaced: string; thanks: string; demoOrder: string;
  itemsFact: string; paid: string; arrives: string; arrivesValue: string;
  continueShopping: string; placing: string;
}

export const DEFAULT_LABELS: Labels = {
  title: "Studio collection", cart: "Cart", addToCart: "Add to cart", added: "Added",
  yourCart: "Your cart", item: "item", items: "items", closeCart: "Close cart",
  freeShippingUnlocked: "Free shipping unlocked",
  awayFromFreeShipping: (amount) => `${amount} away from free shipping`,
  remove: "Remove",
  decreaseQty: (name) => `Decrease ${name} quantity`,
  increaseQty: (name) => `Increase ${name} quantity`,
  removeItem: (name) => `Remove ${name}`,
  addItem: (name) => `Add ${name} to cart`,
  cartCount: (count) => `Cart, ${count} ${count === 1 ? "item" : "items"}`,
  promoCode: "Promo code", apply: "Apply",
  promoHint: `Try ${PROMO.code} for 10% off`,
  promoInvalid: (code) => `${code} isn't a valid code`,
  promoOff: "10% off",
  subtotal: "Subtotal", discount: "Discount", shipping: "Shipping", free: "Free", total: "Total",
  demoCheckout: "Demo checkout", empty: "Your cart is empty", keepBrowsing: "Keep browsing",
  orderPlaced: "Order placed", thanks: "Thanks, Olivia",
  demoOrder: "Demo order A-20417. No payment was taken.",
  itemsFact: "Items", paid: "Paid", arrives: "Arrives", arrivesValue: "Oct 2 to Oct 4",
  continueShopping: "Continue shopping", placing: "Placing order",
};
