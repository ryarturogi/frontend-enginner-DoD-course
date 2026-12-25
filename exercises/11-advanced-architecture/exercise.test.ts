import { expect, it, vi } from "vitest";
import { retry } from "#work/11-advanced-architecture";

function setup() {
  const waits: number[] = [];
  const options = {
    attempts: 4,
    baseDelayMs: 100,
    isRetryable: (error: unknown) => (error as Error).message !== "declined",
    wait: async (ms: number) => void waits.push(ms),
    random: () => 0.5,
  };
  return { waits, options };
}

it("does not wait when the first try works", async () => {
  const { waits, options } = setup();
  await expect(retry(async () => "ok", options)).resolves.toBe("ok");
  expect(waits).toEqual([]);
});

it("tries again until it works", async () => {
  const { options } = setup();
  const task = vi.fn(async () => "ok");
  task.mockRejectedValueOnce(new Error("network")).mockRejectedValueOnce(new Error("network"));

  await expect(retry(task, options)).resolves.toBe("ok");
  expect(task).toHaveBeenCalledTimes(3);
});

it("doubles the limit of each wait, and does not wait after the last try", async () => {
  const { waits, options } = setup();
  const task = vi.fn().mockRejectedValue(new Error("network"));

  await expect(retry(task, options)).rejects.toThrow("network");
  expect(task).toHaveBeenCalledTimes(4);
  expect(waits).toEqual([50, 100, 200]);
});

it("spreads the waits, so that a thousand browsers do not return together", async () => {
  const { waits, options } = setup();
  const values = [0, 0.99, 0.25];
  const task = vi.fn().mockRejectedValue(new Error("network"));

  await expect(retry(task, { ...options, random: () => values.shift() ?? 0 })).rejects.toThrow();
  expect(waits).toEqual([0, 198, 100]);
});

it("gives up at once when trying again cannot help", async () => {
  const { waits, options } = setup();
  const task = vi.fn().mockRejectedValue(new Error("declined"));

  await expect(retry(task, options)).rejects.toThrow("declined");
  expect(task).toHaveBeenCalledTimes(1);
  expect(waits).toEqual([]);
});

it("throws the last error, which is the most recent news", async () => {
  const { options } = setup();
  const task = vi
    .fn()
    .mockRejectedValue(new Error("last"))
    .mockRejectedValueOnce(new Error("first"));
  await expect(retry(task, options)).rejects.toThrow("last");
});
