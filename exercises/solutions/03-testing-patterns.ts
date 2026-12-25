import { expect } from "vitest";
import type { Shipping } from "../03-testing-patterns/start";

export type { Shipping };

export function checkShipping(shipping: Shipping) {
  // Both sides of each border, the empty case, and one value far away.
  const cases: [subtotalCents: number, expected: number][] = [
    [0, 0],
    [1, 600],
    [4999, 600],
    [5000, 0],
    [5001, 0],
    [100_000_000, 0],
  ];
  for (const [subtotal, expected] of cases) {
    expect(shipping(subtotal), `subtotal ${subtotal}`).toBe(expected);
  }
}
