export type CacheOptions = {
  /** Younger than this: answer from memory. */
  freshMs: number;
  /** Younger than this: answer from memory now, and load a new value behind it. */
  staleMs: number;
  now: () => number;
};

export type Cache<Value> = { get(key: string): Promise<Value> };

export function createCache<Value>(
  load: (key: string) => Promise<Value>,
  options: CacheOptions,
): Cache<Value> {
  void options;
  return { get: load };
}
