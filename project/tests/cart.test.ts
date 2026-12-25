import { describe, expect, it } from "vitest";
import { type CartLine, MAX_QUANTITY, priceCart, setQuantity } from "@/domain/cart";

describe("setQuantity", () => {
  it("adds a product that is not in the cart", () => {
    expect(setQuantity([], "desk-pad", 2)).toEqual([{ productId: "desk-pad", quantity: 2 }]);
  });

  it("replaces the quantity and leaves other lines alone", () => {
    const cart: CartLine[] = [
      { productId: "desk-pad", quantity: 1 },
      { productId: "linen-tape", quantity: 3 },
    ];
    expect(setQuantity(cart, "desk-pad", 4)).toEqual([
      { productId: "desk-pad", quantity: 4 },
      { productId: "linen-tape", quantity: 3 },
    ]);
  });

  it("removes the line at zero", () => {
    expect(setQuantity([{ productId: "desk-pad", quantity: 1 }], "desk-pad", 0)).toEqual([]);
  });

  it.each([
    [MAX_QUANTITY + 5, MAX_QUANTITY],
    [2.9, 2],
  ])("turns a wanted quantity of %s into %s", (wanted, kept) => {
    expect(setQuantity([], "desk-pad", wanted)).toEqual([
      { productId: "desk-pad", quantity: kept },
    ]);
  });
});

describe("priceCart", () => {
  it("charges nothing for an empty cart", () => {
    expect(priceCart([])).toMatchObject({ itemCount: 0, shippingCents: 0, totalCents: 0 });
  });

  it("adds shipping below 50 dollars", () => {
    const totals = priceCart([{ productId: "desk-pad", quantity: 2 }]);
    expect(totals).toMatchObject({ subtotalCents: 4400, shippingCents: 600, totalCents: 5000 });
  });

  it("ships free from exactly 50 dollars", () => {
    const totals = priceCart([
      { productId: "desk-pad", quantity: 1 }, // 22.00
      { productId: "linen-tape", quantity: 4 }, // 28.00
    ]);
    expect(totals).toMatchObject({ subtotalCents: 5000, shippingCents: 0, totalCents: 5000 });
  });

  it("ignores a product that left the catalog", () => {
    const cart = [{ productId: "gone", quantity: 1 }] as unknown as CartLine[];
    expect(priceCart(cart).lines).toEqual([]);
  });
});
