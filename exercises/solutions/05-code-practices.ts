import type { Problems, QuantityChange, Result } from "../05-code-practices/start";

export function parseQuantityChange(input: unknown): Result<QuantityChange, Problems> {
  const { productId, quantity } = Object(input) as Record<string, unknown>;
  const problem: Problems = {};

  const isName = typeof productId === "string" && productId.trim() !== "";
  if (!isName) problem.productId = "Choose a product";

  const isQuantity = isWhole(quantity) && quantity >= 0 && quantity <= 10;
  if (!isQuantity) problem.quantity = "Use a whole number from 0 to 10";

  return isName && isQuantity
    ? { ok: true, value: { productId, quantity } }
    : { ok: false, problem };
}

/** Number.isInteger checks the same thing, but TypeScript does not learn the type from it. */
function isWhole(value: unknown): value is number {
  return Number.isInteger(value);
}
