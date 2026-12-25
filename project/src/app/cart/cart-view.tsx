"use client";

import Link from "next/link";
import { type SubmitEvent, useOptimistic, useRef, useState, useTransition } from "react";
import { CheckoutSteps } from "@/components/checkout-steps";
import { ProductDrawing } from "@/components/product-drawing";
import { TotalsList } from "@/components/totals-list";
import { type CartLine, MAX_QUANTITY, priceCart, setQuantity } from "@/domain/cart";
import type { ProductId } from "@/domain/catalog";
import { formatMoney } from "@/domain/money";
import styles from "./cart-view.module.css";

type Props = { cart: CartLine[]; changeQuantity: (form: FormData) => Promise<void> };

export function CartView({ cart, changeQuantity }: Props) {
  const [shownCart, showCart] = useOptimistic(cart);
  const [announcement, setAnnouncement] = useState("");
  const [, startTransition] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const totals = priceCart(shownCart);

  // The form also works as plain HTML. With JavaScript, the new quantity shows before the server
  // answers. If the server refuses it, React goes back to the saved cart.
  function handleSubmit(event: SubmitEvent<HTMLFormElement>, id: ProductId, name: string) {
    event.preventDefault();
    const form = new FormData(event.currentTarget, event.nativeEvent.submitter);
    const next = setQuantity(shownCart, id, Number(form.get("quantity")));
    const isRemoved = next.length < shownCart.length;

    setAnnouncement(
      `${isRemoved ? `${name} removed. ` : ""}Total ${formatMoney(priceCart(next).totalCents)}`,
    );
    // The button that had focus is about to disappear with its line.
    if (isRemoved) heading.current?.focus();

    startTransition(async () => {
      showCart(next);
      await changeQuantity(form);
    });
  }

  const isEmpty = totals.lines.length === 0;

  return (
    <>
      {!isEmpty && <CheckoutSteps current="cart" />}
      <h1 ref={heading} tabIndex={-1}>
        Cart
      </h1>
      <p role="status" className="visually-hidden">
        {announcement}
      </p>

      {isEmpty ? (
        <div className={styles.empty}>
          <p>Your cart is empty. Things you add in the shop wait here for a day.</p>
          <Link className="button" href="/">
            Go to the shop
          </Link>
        </div>
      ) : (
        <div className="split">
          <ul className={styles.lines}>
            {totals.lines.map(({ productId, name, detail, quantity, lineCents }) => (
              <li key={productId} className={styles.line}>
                <ProductDrawing id={productId} className={styles.drawing} />
                <div className={styles.text}>
                  <h2 className={styles.name}>{name}</h2>
                  <p className={styles.detail}>{detail}</p>
                </div>
                <p className={styles.price}>{formatMoney(lineCents)}</p>
                <form
                  className={styles.controls}
                  action={changeQuantity}
                  onSubmit={(event) => handleSubmit(event, productId, name)}
                >
                  <input type="hidden" name="productId" value={productId} />
                  <div className={styles.stepper}>
                    <button
                      type="submit"
                      name="quantity"
                      value={quantity - 1}
                      disabled={quantity === 1}
                      aria-label={`One fewer ${name}`}
                    >
                      <Sign />
                    </button>
                    <span>
                      <span className="visually-hidden">Quantity </span>
                      {quantity}
                    </span>
                    <button
                      type="submit"
                      name="quantity"
                      value={quantity + 1}
                      disabled={quantity === MAX_QUANTITY}
                      aria-label={`One more ${name}`}
                    >
                      <Sign plus />
                    </button>
                  </div>
                  <button type="submit" className="text-button" name="quantity" value={0}>
                    Remove <span className="visually-hidden">{name}</span>
                  </button>
                </form>
              </li>
            ))}
          </ul>
          <section className="slip" aria-label="Totals">
            <TotalsList totals={totals} />
            <Link className="button" href="/checkout/address">
              Continue to address
            </Link>
          </section>
        </div>
      )}
    </>
  );
}

function Sign({ plus = false }: { plus?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path d={plus ? "M8 3v10M3 8h10" : "M3 8h10"} stroke="currentColor" strokeWidth="1.75" />
    </svg>
  );
}
