import { type CartLine, priceCart } from "@/domain/cart";
import { formatMoney } from "@/domain/money";
import styles from "./order-summary.module.css";
import { TotalsList } from "./totals-list";

/** Open beside the form on a wide screen, folded above it on a phone. */
export function OrderSummary({ cart }: { cart: CartLine[] }) {
  const totals = priceCart(cart);

  return (
    <section className={styles.summary} aria-label="Your order">
      <details className={styles.folded}>
        <summary>
          <span>Your order</span>
          <strong>{formatMoney(totals.totalCents)}</strong>
        </summary>
        <TotalsList totals={totals} withLines />
      </details>
      <div className={`slip ${styles.open}`}>
        <h2 className={styles.title}>Your order</h2>
        <TotalsList totals={totals} withLines />
      </div>
    </section>
  );
}
