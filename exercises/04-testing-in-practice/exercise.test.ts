import { describe, expect, it } from "vitest";
import { createFakeSender } from "#work/04-testing-in-practice";

const signal = () => new AbortController().signal;
const receipt = { key: "order-1", to: "ana@example.com" };

// This is a contract test. In a real project the same block also runs against the real service.
describe("a receipt sender", () => {
  it("gives each receipt its own id", async () => {
    const sender = createFakeSender();
    const first = await sender.send(receipt, signal());
    const second = await sender.send({ ...receipt, key: "order-2" }, signal());
    expect(first.id).not.toBe(second.id);
  });

  it("sends a repeated key once and returns the first id", async () => {
    const sender = createFakeSender();
    const first = await sender.send(receipt, signal());
    const again = await sender.send(receipt, signal());
    expect(again).toEqual(first);
    expect(sender.sent()).toEqual([receipt]);
  });

  it("fails once when told to, and sends nothing that time", async () => {
    const sender = createFakeSender();
    sender.failNext();
    await expect(sender.send(receipt, signal())).rejects.toThrow();
    expect(sender.sent()).toEqual([]);

    await sender.send(receipt, signal());
    expect(sender.sent()).toEqual([receipt]);
  });

  it("respects a caller that gave up", async () => {
    const sender = createFakeSender();
    await expect(sender.send(receipt, AbortSignal.abort())).rejects.toThrow();
    expect(sender.sent()).toEqual([]);
  });

  it("does not let a test change what was sent", async () => {
    const sender = createFakeSender();
    await sender.send(receipt, signal());
    sender.sent().length = 0;
    expect(sender.sent()).toHaveLength(1);
  });
});
