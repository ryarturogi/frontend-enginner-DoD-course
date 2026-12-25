import type { FakeReceiptSender, Receipt } from "../04-testing-in-practice/start";

export function createFakeSender(): FakeReceiptSender {
  const byKey = new Map<string, { id: string; receipt: Receipt }>();
  let shouldFail = false;

  return {
    async send(receipt, signal) {
      signal.throwIfAborted();
      if (shouldFail) {
        shouldFail = false;
        throw new Error("The receipt service is down");
      }
      const known = byKey.get(receipt.key);
      if (known) return { id: known.id };

      const id = `receipt-${byKey.size + 1}`;
      byKey.set(receipt.key, { id, receipt });
      return { id };
    },
    failNext() {
      shouldFail = true;
    },
    sent: () => [...byKey.values()].map(({ receipt }) => receipt),
  };
}
