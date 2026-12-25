import type { Address } from "@/domain/address";
import type { Totals } from "@/domain/cart";

export type Order = {
  id: string;
  checkoutId: string;
  sessionId: string;
  address: Address;
  totals: Totals;
  paymentReference: string;
  placedAt: Date;
};

export interface OrderStore {
  find(id: string): Promise<Order | undefined>;
  findByCheckout(checkoutId: string): Promise<Order | undefined>;
  /** Creates the order, or returns the one that already exists for the same checkout. */
  createOnce(order: Order): Promise<Order>;
}

export function createMemoryOrderStore(): OrderStore {
  const byId = new Map<string, Order>();
  const byCheckout = new Map<string, Order>();

  return {
    async find(id) {
      return byId.get(id);
    },
    async findByCheckout(checkoutId) {
      return byCheckout.get(checkoutId);
    },
    async createOnce(order) {
      const existing = byCheckout.get(order.checkoutId);
      if (existing) return existing;
      byId.set(order.id, order);
      byCheckout.set(order.checkoutId, order);
      return order;
    },
  };
}
