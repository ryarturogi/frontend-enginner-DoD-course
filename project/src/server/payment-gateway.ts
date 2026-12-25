import type { Card } from "@/domain/payment";
import { testCards } from "@/domain/test-cards";

export type ChargeRequest = {
  /** Two requests with the same key are the same charge, however many times they arrive. */
  idempotencyKey: string;
  amountCents: number;
  card: Card;
};

export type ChargeResult = { outcome: "approved"; reference: string } | { outcome: "declined" };

export interface PaymentGateway {
  /** Rejects when `signal` aborts. The caller then does not know if the money moved. */
  charge(request: ChargeRequest, signal: AbortSignal): Promise<ChargeResult>;
}

const digits = (card: string) => card.replaceAll(" ", "");

/**
 * A stand-in for a payment provider. The card number decides what happens:
 * one is approved, one is declined, and one is approved but the answer never arrives.
 */
export function createFakeGateway({
  delayMs = 0,
} = {}): PaymentGateway & { chargeCount(): number } {
  const results = new Map<string, ChargeResult>();

  return {
    async charge({ idempotencyKey, card }, signal) {
      const previous = results.get(idempotencyKey);
      if (previous) return previous;

      const isApproved =
        card.cardNumber === digits(testCards.approved) ||
        card.cardNumber === digits(testCards.unanswered);
      const result: ChargeResult = isApproved
        ? { outcome: "approved", reference: `pay_${crypto.randomUUID()}` }
        : { outcome: "declined" };
      results.set(idempotencyKey, result);

      const neverAnswers = card.cardNumber === digits(testCards.unanswered);
      await wait(neverAnswers ? Number.POSITIVE_INFINITY : delayMs, signal);
      return result;
    },
    chargeCount() {
      return [...results.values()].filter((result) => result.outcome === "approved").length;
    },
  };
}

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = Number.isFinite(ms) ? setTimeout(resolve, ms) : undefined;
    const stop = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    if (signal.aborted) stop();
    else signal.addEventListener("abort", stop, { once: true });
  });
}
