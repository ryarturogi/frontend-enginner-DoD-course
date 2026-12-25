import { expect } from "vitest";

export type Shipping = (subtotalCents: number) => number;

/**
 * The rule: shipping costs 6 dollars. It is free from 50 dollars, and an empty cart ships nothing.
 *
 * Write the checks for that rule here. They must accept the correct function and catch every wrong
 * one in exercise.test.ts. Add checks to this file only.
 */
export function checkShipping(shipping: Shipping) {
  expect(shipping(1000)).toBe(600);
}
