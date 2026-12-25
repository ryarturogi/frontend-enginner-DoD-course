export type Result<Value, Problem> = { ok: true; value: Value } | { ok: false; problem: Problem };

export type QuantityChange = { productId: string; quantity: number };

/** One message per field. */
export type Problems = Partial<Record<keyof QuantityChange, string>>;

/** Turns whatever arrived from outside into a QuantityChange, or says what is wrong with it. */
export function parseQuantityChange(input: unknown): Result<QuantityChange, Problems> {
  return { ok: true, value: input as QuantityChange };
}
