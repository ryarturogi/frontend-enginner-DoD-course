import type { Totals } from "@/domain/cart";
import { formatMoney } from "@/domain/money";
import styles from "./totals-list.module.css";

export function TotalsList({ totals, withLines = false }: { totals: Totals; withLines?: boolean }) {
  return (
    <dl className={styles.list}>
      {withLines &&
        totals.lines.map((line) => (
          <div key={line.productId}>
            <dt>
              {line.name}
              {line.quantity > 1 && ` × ${line.quantity}`}
            </dt>
            <dd>{formatMoney(line.lineCents)}</dd>
          </div>
        ))}
      {!withLines && (
        <div>
          <dt>Items</dt>
          <dd>{formatMoney(totals.subtotalCents)}</dd>
        </div>
      )}
      <div>
        <dt>Shipping</dt>
        <dd>{totals.shippingCents === 0 ? "Free" : formatMoney(totals.shippingCents)}</dd>
      </div>
      <div className={styles.total}>
        <dt>Total</dt>
        <dd>{formatMoney(totals.totalCents)}</dd>
      </div>
    </dl>
  );
}
