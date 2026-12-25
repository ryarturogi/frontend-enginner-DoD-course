import styles from "./cart-view.module.css";

/**
 * Next.js prefetches this file, so it appears the moment someone follows a link to the cart.
 * The checkout routes have none on purpose: they redirect and return 404, and once a loading
 * state has been streamed the 200 status is already sent.
 */
export default function CartLoading() {
  return (
    <>
      <h1>Cart</h1>
      <p role="status">Loading your cart</p>
      <div className={styles.skeleton} aria-hidden="true">
        <span />
        <span />
      </div>
    </>
  );
}
