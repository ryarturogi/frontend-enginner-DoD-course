import type { Address } from "@/domain/address";
import type { CartLine } from "@/domain/cart";

export type CheckoutSession = {
  id: string;
  /** Names one purchase. It changes when the cart changes and after an order is placed. */
  checkoutId: string;
  /** Goes up after a decline, so that the next card is a new charge and not a replay. */
  attempt: number;
  cart: CartLine[];
  address?: Address;
};

export interface SessionStore {
  get(id: string): Promise<CheckoutSession | undefined>;
  create(): Promise<CheckoutSession>;
  save(session: CheckoutSession): Promise<void>;
}

const LIFETIME_MS = 24 * 60 * 60 * 1000;

export function createMemorySessionStore(now = Date.now): SessionStore {
  const entries = new Map<string, { session: CheckoutSession; expiresAt: number }>();

  const write = (session: CheckoutSession) =>
    entries.set(session.id, {
      session: structuredClone(session),
      expiresAt: now() + LIFETIME_MS,
    });

  return {
    async get(id) {
      const entry = entries.get(id);
      return entry && entry.expiresAt > now() ? structuredClone(entry.session) : undefined;
    },
    async create() {
      for (const [id, entry] of entries) if (entry.expiresAt <= now()) entries.delete(id);
      const session: CheckoutSession = {
        id: crypto.randomUUID(),
        checkoutId: crypto.randomUUID(),
        attempt: 1,
        cart: [],
      };
      write(session);
      return session;
    },
    async save(session) {
      write(session);
    },
  };
}

export function withCart(session: CheckoutSession, cart: CartLine[]): CheckoutSession {
  return { ...session, cart, checkoutId: crypto.randomUUID(), attempt: 1 };
}
