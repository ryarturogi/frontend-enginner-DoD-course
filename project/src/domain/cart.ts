import { findProduct, type ProductId } from "./catalog";

export const MAX_QUANTITY = 10;
const SHIPPING_CENTS = 600;
const FREE_SHIPPING_FROM_CENTS = 5000;

export type CartLine = { productId: ProductId; quantity: number };

export type PricedLine = {
  productId: ProductId;
  name: string;
  detail: string;
  quantity: number;
  lineCents: number;
};

export type Totals = {
  lines: PricedLine[];
  itemCount: number;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
};

export function setQuantity(cart: CartLine[], productId: ProductId, quantity: number): CartLine[] {
  const wanted = Math.min(Math.max(Math.trunc(quantity), 0), MAX_QUANTITY);
  if (wanted === 0) return cart.filter((line) => line.productId !== productId);

  const isInCart = cart.some((line) => line.productId === productId);
  if (!isInCart) return [...cart, { productId, quantity: wanted }];

  return cart.map((line) =>
    line.productId === productId ? { productId, quantity: wanted } : line,
  );
}

export function quantityOf(cart: CartLine[], productId: ProductId): number {
  return cart.find((line) => line.productId === productId)?.quantity ?? 0;
}

/** Prices always come from the catalog. The browser sends ids and quantities, never amounts. */
export function priceCart(cart: CartLine[]): Totals {
  const lines = cart.flatMap(({ productId, quantity }) => {
    const product = findProduct(productId);
    if (!product) return [];
    const { name, detail, priceCents } = product;
    return [{ productId, name, detail, quantity, lineCents: priceCents * quantity }];
  });

  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotalCents = lines.reduce((sum, line) => sum + line.lineCents, 0);
  const isFree = itemCount === 0 || subtotalCents >= FREE_SHIPPING_FROM_CENTS;
  const shippingCents = isFree ? 0 : SHIPPING_CENTS;

  return {
    lines,
    itemCount,
    subtotalCents,
    shippingCents,
    totalCents: subtotalCents + shippingCents,
  };
}
