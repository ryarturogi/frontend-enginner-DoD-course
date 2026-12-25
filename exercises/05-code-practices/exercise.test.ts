import { expect, it } from "vitest";
import { parseQuantityChange } from "#work/05-code-practices";

it("accepts a valid change", () => {
  expect(parseQuantityChange({ productId: "desk-pad", quantity: 3 })).toEqual({
    ok: true,
    value: { productId: "desk-pad", quantity: 3 },
  });
});

it("drops fields that nobody asked for", () => {
  const result = parseQuantityChange({ productId: "desk-pad", quantity: 1, priceCents: 1 });
  expect(result).toEqual({ ok: true, value: { productId: "desk-pad", quantity: 1 } });
});

it("reports every problem at once", () => {
  const result = parseQuantityChange({ productId: "", quantity: 11 });
  expect(result).toEqual({
    ok: false,
    problem: { productId: expect.any(String), quantity: expect.any(String) },
  });
});

it.each([1.5, -1, 11, Number.NaN, Number.POSITIVE_INFINITY, "3", null, undefined])(
  "refuses a quantity of %s",
  (quantity) => {
    const result = parseQuantityChange({ productId: "desk-pad", quantity });
    expect(result).toEqual({ ok: false, problem: { quantity: expect.any(String) } });
  },
);

it.each([null, undefined, "text", 7, []])("never throws, not even for %s", (input) => {
  expect(parseQuantityChange(input).ok).toBe(false);
});
