import { priceCart } from "@/domain/cart";
import type { Card } from "@/domain/payment";
import { type CheckoutSession, type SessionStore, withCart } from "./checkout-session";
import type { Log } from "./log";
import type { Order, OrderStore } from "./order-store";
import type { ChargeResult, PaymentGateway } from "./payment-gateway";

export type PlaceOrderResult =
  | { status: "placed"; orderId: string }
  | { status: "declined" }
  /** The gateway did not answer in time. The money may have moved. */
  | { status: "unanswered" }
  /** The form belongs to a cart that has changed since the page was opened. */
  | { status: "outdated" }
  | { status: "incomplete"; missing: "cart" | "address" };

type Dependencies = {
  sessions: SessionStore;
  orders: OrderStore;
  gateway: PaymentGateway;
  log: Log;
  timeoutMs: number;
};

type Input = { sessionId: string; checkoutId: string; card: Card; requestId?: string };

export function createPlaceOrder({ sessions, orders, gateway, log, timeoutMs }: Dependencies) {
  const inFlight = new Map<string, Promise<PlaceOrderResult>>();

  /**
   * Safe to call more than once for the same checkout: a double click shares the running call, a
   * repeat after success returns the same order, and a retry after silence reuses the same charge.
   * docs/adr/0001-idempotent-payment.md explains why.
   */
  return async function placeOrder(input: Input): Promise<PlaceOrderResult> {
    const { sessionId, checkoutId, requestId = "none" } = input;

    const existing = await orders.findByCheckout(checkoutId);
    if (existing?.sessionId === sessionId) {
      log("info", "payment.repeated", { requestId, checkoutId, orderId: existing.id });
      return { status: "placed", orderId: existing.id };
    }

    const session = await sessions.get(sessionId);
    if (!session || session.cart.length === 0) return { status: "incomplete", missing: "cart" };
    if (session.checkoutId !== checkoutId) return { status: "outdated" };
    if (!session.address) return { status: "incomplete", missing: "address" };

    const running = inFlight.get(checkoutId);
    if (running) return running;

    const call = pay(session, session.address, input.card, requestId).finally(() =>
      inFlight.delete(checkoutId),
    );
    inFlight.set(checkoutId, call);
    return call;
  };

  async function pay(
    session: CheckoutSession,
    address: Order["address"],
    card: Card,
    requestId: string,
  ): Promise<PlaceOrderResult> {
    const { checkoutId, attempt } = session;
    const totals = priceCart(session.cart);
    const context = { requestId, checkoutId, attempt, amountCents: totals.totalCents };
    const startedAt = performance.now();
    const durationMs = () => Math.round(performance.now() - startedAt);

    let result: ChargeResult;
    try {
      result = await gateway.charge(
        { idempotencyKey: `${checkoutId}:${attempt}`, amountCents: totals.totalCents, card },
        AbortSignal.timeout(timeoutMs),
      );
    } catch (error) {
      // The attempt number stays the same on purpose. The next try repeats this charge.
      const errorName = error instanceof Error ? error.name : "Unknown";
      log("warn", "payment.unanswered", { ...context, errorName, durationMs: durationMs() });
      return { status: "unanswered" };
    }

    if (result.outcome === "declined") {
      await updateSession(session, (current) => ({ ...current, attempt: attempt + 1 }));
      log("info", "payment.declined", { ...context, durationMs: durationMs() });
      return { status: "declined" };
    }

    const order = await orders.createOnce({
      id: createOrderId(),
      checkoutId,
      sessionId: session.id,
      address,
      totals,
      paymentReference: result.reference,
      placedAt: new Date(),
    });
    await updateSession(session, (current) => withCart(current, []));
    log("info", "order.placed", {
      ...context,
      orderId: order.id,
      itemCount: totals.itemCount,
      durationMs: durationMs(),
    });
    return { status: "placed", orderId: order.id };
  }

  /** The cart can change in another tab while the gateway thinks. That newer cart wins. */
  async function updateSession(
    paid: CheckoutSession,
    change: (current: CheckoutSession) => CheckoutSession,
  ) {
    const current = await sessions.get(paid.id);
    if (current?.checkoutId === paid.checkoutId) await sessions.save(change(current));
  }
}

/** Short enough to read over the phone, with no letters that look like digits. */
function createOrderId(): string {
  const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return `QF-${Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("")}`;
}
