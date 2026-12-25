import { ProductDrawing } from "@/components/product-drawing";
import { SubmitButton } from "@/components/submit-button";
import { quantityOf } from "@/domain/cart";
import { catalog } from "@/domain/catalog";
import { formatMoney } from "@/domain/money";
import { readSession } from "@/server/current-session";
import { addToCart } from "./cart/actions";
import styles from "./page.module.css";

export default async function ShopPage() {
  const cart = (await readSession())?.cart ?? [];

  return (
    <>
      <h1>Paper and ink</h1>
      <ul className={styles.products}>
        {catalog.map((product) => {
          const inCart = quantityOf(cart, product.id);
          return (
            <li key={product.id} className={styles.product}>
              <ProductDrawing id={product.id} className={styles.drawing} />
              <h2 className={styles.name}>{product.name}</h2>
              <p className={styles.detail}>{product.detail}</p>
              <p className={styles.price}>{formatMoney(product.priceCents)}</p>
              <form action={addToCart} className={styles.add}>
                <input type="hidden" name="productId" value={product.id} />
                <SubmitButton kind="quiet" pendingLabel="Adding">
                  Add <span className="visually-hidden">{product.name}</span> to cart
                </SubmitButton>
                <span className={styles.inCart} aria-live="polite">
                  {inCart > 0 && `${inCart} in cart`}
                </span>
              </form>
            </li>
          );
        })}
      </ul>
    </>
  );
}
