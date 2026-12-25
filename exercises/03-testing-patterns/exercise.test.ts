import { expect, it } from "vitest";
import { checkShipping, type Shipping } from "#work/03-testing-patterns";

const correct: Shipping = (cents) => (cents === 0 || cents >= 5000 ? 0 : 600);

const wrong: Record<string, Shipping> = {
  "is off by one cent at the limit": (cents) => (cents === 0 || cents > 5000 ? 0 : 600),
  "starts free shipping too early": (cents) => (cents === 0 || cents >= 4999 ? 0 : 600),
  "charges an empty cart": (cents) => (cents >= 5000 ? 0 : 600),
  "never ships free": (cents) => (cents === 0 ? 0 : 600),
  "answers in dollars": (cents) => (cents === 0 || cents >= 5000 ? 0 : 6),
  "forgets very large carts": (cents) =>
    cents === 0 || (cents >= 5000 && cents < 1_000_000) ? 0 : 600,
};

it("accepts the correct function", () => {
  expect(() => checkShipping(correct)).not.toThrow();
});

it.each(Object.entries(wrong))("catches a version that %s", (_name, shipping) => {
  expect(() => checkShipping(shipping)).toThrow();
});
