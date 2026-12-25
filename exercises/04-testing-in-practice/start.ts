export type Receipt = {
  /** Two requests with the same key are the same receipt. */
  key: string;
  to: string;
};

export interface ReceiptSender {
  /** Rejects when the service is down or when `signal` aborts. Then nothing was sent. */
  send(receipt: Receipt, signal: AbortSignal): Promise<{ id: string }>;
}

export type FakeReceiptSender = ReceiptSender & {
  /** Makes the next call fail, as a service that is down for a moment. */
  failNext(): void;
  /** What really went out, for a test to look at. */
  sent(): Receipt[];
};

export function createFakeSender(): FakeReceiptSender {
  const receipts: Receipt[] = [];
  return {
    async send(receipt) {
      receipts.push(receipt);
      return { id: "receipt-1" };
    },
    failNext() {},
    sent: () => receipts,
  };
}
