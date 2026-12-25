import Link from "next/link";
import styles from "./checkout-steps.module.css";

const steps = [
  { id: "cart", label: "Cart", href: "/cart" },
  { id: "address", label: "Address", href: "/checkout/address" },
  { id: "payment", label: "Payment", href: "/checkout/payment" },
  { id: "confirmation", label: "Done", href: undefined },
] as const;

export function CheckoutSteps({ current }: { current: (typeof steps)[number]["id"] }) {
  const currentIndex = steps.findIndex((step) => step.id === current);
  // Once the order is placed, the earlier steps belong to a purchase that is over.
  const isOver = current === "confirmation";

  return (
    <nav aria-label="Checkout steps">
      <ol className={styles.steps}>
        {steps.map((step, index) => (
          <li key={step.id}>
            {index < currentIndex && step.href && !isOver ? (
              <Link href={step.href}>{step.label}</Link>
            ) : (
              <span aria-current={index === currentIndex ? "step" : undefined}>{step.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
