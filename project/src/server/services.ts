import "server-only";
import { createMemorySessionStore } from "./checkout-session";
import { config } from "./config";
import { log } from "./log";
import { createMemoryOrderStore } from "./order-store";
import { createFakeGateway } from "./payment-gateway";
import { createPlaceOrder } from "./place-order";

/** The one place that chooses implementations. A real store or gateway is swapped in here. */
function createServices() {
  const sessions = createMemorySessionStore();
  const orders = createMemoryOrderStore();
  const gateway = createFakeGateway({ delayMs: config.FAKE_GATEWAY_DELAY_MS });
  const timeoutMs = config.PAYMENT_TIMEOUT_MS;
  return {
    sessions,
    orders,
    placeOrder: createPlaceOrder({ sessions, orders, gateway, log, timeoutMs }),
  };
}

// Next.js can load this module more than once: per route bundle, and again on every hot reload.
// Memory stores must be shared, so they hang from globalThis.
const shared = globalThis as typeof globalThis & { services?: ReturnType<typeof createServices> };
shared.services ??= createServices();

export const { sessions, orders, placeOrder } = shared.services;
