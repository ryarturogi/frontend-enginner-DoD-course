import type { RetryOptions } from "../11-advanced-architecture/start";

export async function retry<Value>(
  task: () => Promise<Value>,
  { attempts, baseDelayMs, isRetryable, wait, random }: RetryOptions,
): Promise<Value> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await task();
    } catch (error) {
      if (attempt >= attempts || !isRetryable(error)) throw error;
      await wait(random() * baseDelayMs * 2 ** (attempt - 1));
    }
  }
}
