import { beforeEach, describe, expect, it } from "vitest";
import { setQuantity } from "@/domain/cart";
import { createMemorySessionStore, withCart } from "@/server/checkout-session";
import { createLog } from "@/server/log";
import { createMemoryOrderStore } from "@/server/order-store";
import { createFakeGateway } from "@/server/payment-gateway";
import { createPlaceOrder } from "@/server/place-order";
import { address, card } from "./fixtures";

const declinedCard = { ...card, cardNumber: "9000000000002007" };
const silentCard = { ...card, cardNumber: "9000000000003005" };

function setup() {
  const lines: string[] = [];
  const sessions = createMemorySessionStore();
  const orders = createMemoryOrderStore();
  const gateway = createFakeGateway();
  const log = createLog((line) => lines.push(line));
  const placeOrder = createPlaceOrder({ sessions, orders, gateway, log, timeoutMs: 20 });
  return { lines, sessions, orders, gateway, placeOrder };
}

let shop: ReturnType<typeof setup>;
let input: { sessionId: string; checkoutId: string; card: typeof card };

beforeEach(async () => {
  shop = setup();
  const empty = await shop.sessions.create();
  const session = { ...withCart(empty, setQuantity([], "desk-pad", 1)), address };
  await shop.sessions.save(session);
  input = { sessionId: session.id, checkoutId: session.checkoutId, card };
});

describe("placing an order", () => {
  it("charges the catalog price, saves the order and empties the cart", async () => {
    const result = await shop.placeOrder(input);

    expect(result.status).toBe("placed");
    const order = await shop.orders.findByCheckout(input.checkoutId);
    expect(order).toMatchObject({ address, totals: { totalCents: 2800 } });
    expect((await shop.sessions.get(input.sessionId))?.cart).toEqual([]);
  });

  it("charges once when the button is pressed twice", async () => {
    const [first, second] = await Promise.all([shop.placeOrder(input), shop.placeOrder(input)]);

    expect(second).toEqual(first);
    expect(shop.gateway.chargeCount()).toBe(1);
  });

  it("returns the same order when the form is sent again later", async () => {
    const first = await shop.placeOrder(input);
    const second = await shop.placeOrder(input);

    expect(second).toEqual(first);
    expect(shop.gateway.chargeCount()).toBe(1);
  });

  it("charges once when the gateway charged but its answer was lost", async () => {
    const first = await shop.placeOrder({ ...input, card: silentCard });
    expect(first).toEqual({ status: "unanswered" });

    const second = await shop.placeOrder({ ...input, card: silentCard });
    expect(second.status).toBe("placed");
    expect(shop.gateway.chargeCount()).toBe(1);
  });

  it("lets another card work after a decline", async () => {
    expect(await shop.placeOrder({ ...input, card: declinedCard })).toEqual({ status: "declined" });
    expect((await shop.placeOrder(input)).status).toBe("placed");
  });
});

describe("a cart that changes while the bank is thinking", () => {
  it("places the order that was paid and keeps the newer cart", async () => {
    const payment = shop.placeOrder(input);
    const session = await shop.sessions.get(input.sessionId);
    if (!session) throw new Error("The session is missing");
    await shop.sessions.save(withCart(session, setQuantity(session.cart, "bottled-ink", 1)));

    expect((await payment).status).toBe("placed");
    const order = await shop.orders.findByCheckout(input.checkoutId);
    expect(order?.totals.itemCount).toBe(1);
    expect((await shop.sessions.get(input.sessionId))?.cart).toHaveLength(2);
  });
});

describe("refusing an order", () => {
  it("does not charge for a cart that changed in another tab", async () => {
    const session = await shop.sessions.get(input.sessionId);
    if (!session) throw new Error("The session is missing");
    await shop.sessions.save(withCart(session, setQuantity(session.cart, "bottled-ink", 1)));

    expect(await shop.placeOrder(input)).toEqual({ status: "outdated" });
    expect(shop.gateway.chargeCount()).toBe(0);
  });

  it("does not show an order to another session", async () => {
    await shop.placeOrder(input);
    const stranger = await shop.sessions.create();

    const result = await shop.placeOrder({ ...input, sessionId: stranger.id });
    expect(result).toEqual({ status: "incomplete", missing: "cart" });
  });

  it("asks for the address when it is missing", async () => {
    const session = withCart(await shop.sessions.create(), setQuantity([], "desk-pad", 1));
    await shop.sessions.save(session);

    const result = await shop.placeOrder({
      sessionId: session.id,
      checkoutId: session.checkoutId,
      card,
    });
    expect(result).toEqual({ status: "incomplete", missing: "address" });
  });
});

describe("the log", () => {
  it("tells the story of a payment without personal data", async () => {
    await shop.placeOrder({ ...input, card: declinedCard });
    await shop.placeOrder({ ...input, card: silentCard });
    await shop.placeOrder(input);
    await shop.placeOrder(input);

    const events = shop.lines.map((line) => JSON.parse(line).event);
    expect(events).toEqual([
      "payment.declined",
      "payment.unanswered",
      "order.placed",
      "payment.repeated",
    ]);

    const everything = shop.lines.join("\n");
    const secrets = [
      ...Object.values(address).filter((value) => value.length > 2),
      card.cardNumber,
      declinedCard.cardNumber,
      input.sessionId,
    ];
    for (const secret of secrets) expect(everything).not.toContain(secret);
  });

  it("drops a field that is not on the list, even when the types were bypassed", () => {
    const lines: string[] = [];
    const log = createLog(
      (line) => lines.push(line),
      () => new Date(0),
    );
    log("info", "test", { attempt: 1, email: "ana@example.com" } as object);

    expect(lines).toEqual([
      '{"time":"1970-01-01T00:00:00.000Z","level":"info","event":"test","attempt":1}',
    ]);
  });
});
