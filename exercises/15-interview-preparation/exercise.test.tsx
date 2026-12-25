import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { SearchBox } from "#work/15-interview-preparation";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const type = (value: string) =>
  fireEvent.change(screen.getByRole("searchbox"), { target: { value } });
const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const status = () => screen.getByRole("status").textContent;

it("waits until the person stops typing", async () => {
  const search = vi.fn(async () => ["Ink"]);
  render(<SearchBox search={search} />);

  type("i");
  await pass(150);
  type("in");
  await pass(199);
  expect(search).not.toHaveBeenCalled();
  await pass(1);
  expect(search).toHaveBeenCalledExactlyOnceWith("in", expect.any(AbortSignal));
});

it("shows and announces the results", async () => {
  const search = vi.fn(async (query: string) => (query === "ink" ? ["Ink", "Ink pad"] : ["Pen"]));
  render(<SearchBox search={search} />);

  type("ink");
  await pass(200);
  expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
    "Ink",
    "Ink pad",
  ]);
  expect(status()).toBe("2 results");

  type("pen");
  await pass(200);
  expect(status()).toBe("1 result");
});

it("ignores an old answer that arrives late", async () => {
  const answers: Record<string, (results: string[]) => void> = {};
  const signals: AbortSignal[] = [];
  const search = (query: string, signal: AbortSignal) => {
    signals.push(signal);
    return new Promise<string[]>((resolve) => {
      answers[query] = resolve;
    });
  };
  render(<SearchBox search={search} />);

  type("in");
  await pass(200);
  expect(status()).toBe("Searching");
  type("ink");
  await pass(200);
  expect(signals[0]?.aborted).toBe(true);

  await act(async () => answers.ink?.(["Ink"]));
  await act(async () => answers.in?.(["Tin"]));
  expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual(["Ink"]);
});

it("clears everything when the box is emptied, and does not search", async () => {
  const search = vi.fn(async () => ["Ink"]);
  render(<SearchBox search={search} />);
  type("ink");
  await pass(200);
  type("");
  await pass(200);

  expect(search).toHaveBeenCalledOnce();
  expect(screen.queryAllByRole("listitem")).toEqual([]);
  expect(status()).toBe("");
});

it("says when there is nothing, and when it failed", async () => {
  const search = vi.fn(async (): Promise<string[]> => []);
  render(<SearchBox search={search} />);
  type("zzz");
  await pass(200);
  expect(status()).toBe("No results");

  search.mockRejectedValueOnce(new Error("network"));
  type("ink");
  await pass(200);
  expect(status()).toBe("Search is not working. Try again.");
});
